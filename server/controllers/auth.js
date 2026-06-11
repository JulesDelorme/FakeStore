const prisma = require('../prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { isValidEmail, isValidString, sanitize } = require('../middleware/validate');
const crypto = require('crypto');
const { sendWelcome, sendPasswordReset, sendEmailVerification } = require('../services/email');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('JWT_SECRET environment variable is required');
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || JWT_SECRET;

// Access token cookie — short-lived (15 min); invalidated quickly if stolen
function cookieOptions() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000, // 15 minutes
    };
}

// Refresh token cookie — long-lived (7 days); only sent to /api/auth/refresh
function refreshCookieOptions() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/api/auth/refresh',
    };
}

async function issueTokens(res, userId, role, rememberMe = false) {
    // jti (JWT ID) makes each token unique even when issued in the same second
    const jti = crypto.randomBytes(16).toString('hex');
    const token = jwt.sign({ userId, role, jti }, JWT_SECRET, { expiresIn: '15m' });
    const refreshExpiry = rememberMe ? '30d' : '7d';
    const refreshMaxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
    const refreshToken = jwt.sign({ userId, role, jti }, REFRESH_SECRET, { expiresIn: refreshExpiry });

    // Store refresh token in DB for revocation support
    await prisma.refreshToken.create({
        data: {
            token: refreshToken,
            userId,
            expiresAt: new Date(Date.now() + refreshMaxAge),
        },
    });

    res.cookie('token', token, cookieOptions());
    res.cookie('refreshToken', refreshToken, { ...refreshCookieOptions(), maxAge: refreshMaxAge });
}

exports.logout = async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;
    if (refreshToken) {
        await prisma.refreshToken.deleteMany({ where: { token: refreshToken } }).catch(() => {});
    }
    res.clearCookie('token', cookieOptions());
    res.clearCookie('refreshToken', { ...refreshCookieOptions() });
    res.json({ success: true });
};

// ─── Silent token refresh ─────────────────────────────────────────────────────
exports.refresh = async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) {
        return res.status(401).json({ error: 'No refresh token.' });
    }
    try {
        const decoded = jwt.verify(refreshToken, REFRESH_SECRET);

        // Verify the token exists in DB (revocation check)
        const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
        if (!stored || stored.expiresAt < new Date()) {
            res.clearCookie('refreshToken', refreshCookieOptions());
            return res.status(401).json({ error: 'Refresh token invalid or expired.' });
        }

        // Rotate: delete old token, issue new one
        await prisma.refreshToken.delete({ where: { token: refreshToken } });
        await issueTokens(res, decoded.userId, decoded.role);
        res.json({ success: true });
    } catch {
        res.clearCookie('refreshToken', refreshCookieOptions());
        res.status(401).json({ error: 'Refresh token invalid or expired.' });
    }
};

exports.register = async (req, res) => {
    try {
        const { email, name, password } = req.body;

        // Input validation
        if (!isValidEmail(email)) {
            return res.status(400).json({ error: 'Invalid email address.' });
        }
        if (!isValidString(name, { min: 2, max: 50 })) {
            return res.status(400).json({ error: 'Name must be between 2 and 50 characters.' });
        }
        if (!isValidString(password, { min: 6, max: 128 })) {
            return res.status(400).json({ error: 'Password must be at least 6 characters.' });
        }

        const sanitizedName = sanitize(name);
        const sanitizedEmail = email.trim().toLowerCase();

        const existingUser = await prisma.user.findUnique({ where: { email: sanitizedEmail } });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                email: sanitizedEmail,
                name: sanitizedName,
                password: hashedPassword,
                role: 'USER'
            }
        });

        await issueTokens(res, newUser.id, newUser.role);
        res.json({ user: { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role, emailVerified: false } });

        // Send welcome + verification emails (non-blocking)
        sendWelcome({ name: newUser.name, email: newUser.email });
        const verificationToken = crypto.randomBytes(32).toString('hex');
        await prisma.emailVerificationToken.create({
            data: { token: verificationToken, userId: newUser.id, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
        });
        const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
        sendEmailVerification({ email: newUser.email, name: newUser.name, verificationUrl });
    } catch (err) {
        console.error('Register error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { name, email, password, currentPassword } = req.body;
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const updates = {};
        if (name && isValidString(name, { min: 2, max: 50 })) updates.name = sanitize(name);
        if (email && isValidEmail(email)) {
            const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
            if (existing && existing.id !== userId) return res.status(400).json({ error: 'Email already in use' });
            updates.email = email.toLowerCase();
        }
        if (password) {
            if (!currentPassword) return res.status(400).json({ error: 'Current password required' });
            const ok = await bcrypt.compare(currentPassword, user.password);
            if (!ok) return res.status(401).json({ error: 'Incorrect current password' });
            if (!isValidString(password, { min: 6 })) return res.status(400).json({ error: 'New password too short' });
            updates.password = await bcrypt.hash(password, 10);
        }
        if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'Nothing to update' });

        const updated = await prisma.user.update({ where: { id: userId }, data: updates });
        res.json({ id: updated.id, email: updated.email, name: updated.name, role: updated.role });
    } catch (err) {
        console.error('Update profile error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.getAddresses = async (req, res) => {
    const addresses = await prisma.address.findMany({ where: { userId: req.user.userId }, orderBy: { createdAt: 'desc' } });
    res.json(addresses);
};

exports.addAddress = async (req, res) => {
    try {
        const { firstName, lastName, street, address2, city, region, zip, country, phone } = req.body;
        if (!street || !city || !zip) return res.status(400).json({ error: 'Street, city and zip are required' });
        const addr = await prisma.address.create({
            data: { userId: req.user.userId, firstName: firstName || '', lastName: lastName || '', street, address2: address2 || '', city, region: region || '', zip, country: country || 'France', phone: phone || '' },
        });
        res.status(201).json(addr);
    } catch (err) {
        res.status(500).json({ error: 'Failed to add address' });
    }
};

exports.deleteAddress = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const addr = await prisma.address.findUnique({ where: { id } });
        if (!addr || addr.userId !== req.user.userId) return res.status(404).json({ error: 'Address not found' });
        await prisma.address.delete({ where: { id } });
        res.json({ success: true });
    } catch {
        res.status(500).json({ error: 'Failed to delete address' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password, rememberMe } = req.body;

        if (!isValidEmail(email)) {
            return res.status(400).json({ error: 'Invalid email address.' });
        }
        if (!isValidString(password, { min: 1 })) {
            return res.status(400).json({ error: 'Password is required.' });
        }

        const sanitizedEmail = email.trim().toLowerCase();
        const user = await prisma.user.findUnique({ where: { email: sanitizedEmail } });

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // If 2FA is enabled, set a short-lived httpOnly cookie instead of exposing the token in the body
        if (user.twoFactorEnabled) {
            const tempToken = jwt.sign({ userId: user.id, role: user.role, purpose: '2fa' }, JWT_SECRET, { expiresIn: '5m' });
            res.cookie('tempToken', tempToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 5 * 60 * 1000,
            });
            return res.json({ requires2FA: true });
        }

        await issueTokens(res, user.id, user.role, !!rememberMe);
        res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role, emailVerified: user.emailVerified } });
    } catch (err) {
        console.error('Login error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── 2FA: Complete login after OTP verification ───────────────────────────────
exports.completeTwoFactorLogin = async (req, res) => {
    try {
        const { otp, rememberMe } = req.body;
        const tempToken = req.cookies?.tempToken;
        if (!tempToken || !otp) return res.status(400).json({ error: 'Token and OTP are required.' });

        let decoded;
        try {
            decoded = jwt.verify(tempToken, JWT_SECRET);
        } catch {
            return res.status(401).json({ error: 'Token expiré. Veuillez vous reconnecter.' });
        }
        if (decoded.purpose !== '2fa') return res.status(401).json({ error: 'Token invalide.' });

        const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
        if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
            return res.status(401).json({ error: 'Configuration 2FA invalide.' });
        }

        const verified = speakeasy.totp.verify({
            secret: user.twoFactorSecret,
            encoding: 'base32',
            token: String(otp).trim(),
            window: 1,
        });

        if (!verified) return res.status(401).json({ error: 'Code 2FA incorrect.' });

        res.clearCookie('tempToken', { httpOnly: true, sameSite: 'lax' });
        await issueTokens(res, user.id, user.role, !!rememberMe);
        res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role, emailVerified: user.emailVerified } });
    } catch (err) {
        console.error('2FA login error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── 2FA: Status ─────────────────────────────────────────────────────────────
exports.get2FAStatus = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({ where: { id: req.user.userId }, select: { twoFactorEnabled: true } });
        res.json({ enabled: user?.twoFactorEnabled || false });
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── 2FA: Setup ──────────────────────────────────────────────────────────────
exports.setup2FA = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const secret = speakeasy.generateSecret({ name: `Althea Systems (${user.email})`, length: 20 });

        // Store secret temporarily (not yet enabled)
        await prisma.user.update({ where: { id: userId }, data: { twoFactorSecret: secret.base32 } });

        const qrCodeDataUrl = await QRCode.toDataURL(secret.otpauth_url);
        res.json({ secret: secret.base32, qrCode: qrCodeDataUrl });
    } catch (err) {
        console.error('2FA setup error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── 2FA: Enable (verify OTP and activate) ───────────────────────────────────
exports.enable2FA = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { otp } = req.body;
        if (!otp) return res.status(400).json({ error: 'OTP is required.' });

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user || !user.twoFactorSecret) return res.status(400).json({ error: 'Run setup first.' });

        const verified = speakeasy.totp.verify({
            secret: user.twoFactorSecret,
            encoding: 'base32',
            token: String(otp).trim(),
            window: 1,
        });

        if (!verified) return res.status(401).json({ error: 'Code incorrect.' });

        await prisma.user.update({ where: { id: userId }, data: { twoFactorEnabled: true } });
        res.json({ success: true });
    } catch (err) {
        console.error('2FA enable error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── 2FA: Disable ────────────────────────────────────────────────────────────
exports.disable2FA = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { otp } = req.body;
        if (!otp) return res.status(400).json({ error: 'OTP is required.' });

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
            return res.status(400).json({ error: '2FA not enabled.' });
        }

        const verified = speakeasy.totp.verify({
            secret: user.twoFactorSecret,
            encoding: 'base32',
            token: String(otp).trim(),
            window: 1,
        });

        if (!verified) return res.status(401).json({ error: 'Code incorrect.' });

        await prisma.user.update({ where: { id: userId }, data: { twoFactorEnabled: false, twoFactorSecret: null } });
        res.json({ success: true });
    } catch (err) {
        console.error('2FA disable error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── Forgot password ──────────────────────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
    // Always respond 200 to avoid leaking whether an email exists
    res.json({ message: 'Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.' });

    try {
        const email = req.body.email?.trim().toLowerCase();
        if (!email || !isValidEmail(email)) return;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return;

        // Delete any existing reset tokens for this user
        await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });

        const resetToken = crypto.randomBytes(32).toString('hex');
        await prisma.passwordResetToken.create({
            data: { token: resetToken, userId: user.id, expiresAt: new Date(Date.now() + 60 * 60 * 1000) }, // 1h
        });

        const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
        await sendPasswordReset({ email: user.email, name: user.name, resetUrl });
    } catch (err) {
        console.error('Forgot password error:', err.message);
    }
};

// ─── Reset password ───────────────────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        if (!token || !isValidString(password, { min: 6 })) {
            return res.status(400).json({ error: 'Token et mot de passe (min. 6 caractères) requis.' });
        }

        const record = await prisma.passwordResetToken.findUnique({ where: { token } });
        if (!record || record.expiresAt < new Date()) {
            return res.status(400).json({ error: 'Lien invalide ou expiré. Veuillez refaire une demande.' });
        }

        const hashed = await bcrypt.hash(password, 10);
        await prisma.user.update({ where: { id: record.userId }, data: { password: hashed } });
        await prisma.passwordResetToken.delete({ where: { token } });

        res.json({ message: 'Mot de passe mis à jour avec succès.' });
    } catch (err) {
        console.error('Reset password error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── Verify email ─────────────────────────────────────────────────────────────
exports.verifyEmail = async (req, res) => {
    try {
        const { token } = req.query;
        if (!token) return res.status(400).json({ error: 'Token manquant.' });

        const record = await prisma.emailVerificationToken.findUnique({ where: { token } });
        if (!record || record.expiresAt < new Date()) {
            return res.status(400).json({ error: 'Lien invalide ou expiré.' });
        }

        await prisma.user.update({ where: { id: record.userId }, data: { emailVerified: true } });
        await prisma.emailVerificationToken.delete({ where: { token } });

        res.json({ message: 'Email vérifié avec succès.' });
    } catch (err) {
        console.error('Verify email error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── Resend verification email ────────────────────────────────────────────────
exports.resendVerification = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ error: 'Utilisateur introuvable.' });
        if (user.emailVerified) return res.status(400).json({ error: 'Email déjà vérifié.' });

        await prisma.emailVerificationToken.deleteMany({ where: { userId } });

        const verificationToken = crypto.randomBytes(32).toString('hex');
        await prisma.emailVerificationToken.create({
            data: { token: verificationToken, userId, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
        });
        const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
        sendEmailVerification({ email: user.email, name: user.name, verificationUrl });

        res.json({ message: 'Email de vérification renvoyé.' });
    } catch (err) {
        console.error('Resend verification error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};
