const { Resend } = require('resend');
const PDFDocument = require('pdfkit');

const _resend = new Resend(process.env.RESEND_API_KEY);
const DEV_TO = process.env.EMAIL_DEV_OVERRIDE || null;

const resend = {
    emails: {
        send: (payload) => {
            if (DEV_TO) {
                console.log(`📧  [DEV] redirection ${payload.to} → ${DEV_TO}`);
                payload = { ...payload, to: DEV_TO };
            }
            return _resend.emails.send(payload);
        }
    }
};

// ─── Retry helper ────────────────────────────────────────────────────────────
// Retries an async fn up to maxAttempts times with exponential backoff.
// Only retries on transient errors (network / 429 / 5xx); bails immediately on
// 4xx client errors (bad request, invalid address, etc.).
async function sendWithRetry(fn, { maxAttempts = 3, label = 'email' } = {}) {
    let lastErr;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const { data, error } = await fn();
            if (error) {
                const status = error.statusCode ?? error.status ?? 0;
                const isTransient = status === 429 || status >= 500 || status === 0;
                if (!isTransient || attempt === maxAttempts) {
                    console.error(`📧  ${label} — erreur Resend (${status}):`, JSON.stringify(error));
                    return;
                }
                lastErr = new Error(JSON.stringify(error));
            } else {
                console.log(`📧  ${label} envoyé (id: ${data?.id})`);
                return;
            }
        } catch (err) {
            lastErr = err;
        }
        const delay = 1000 * Math.pow(2, attempt - 1); // 1s, 2s, 4s
        console.warn(`📧  ${label} — tentative ${attempt}/${maxAttempts} échouée, retry dans ${delay}ms`);
        await new Promise(r => setTimeout(r, delay));
    }
    console.error(`📧  ${label} — toutes les tentatives ont échoué:`, lastErr?.message);
}

// ─── PDF builder ─────────────────────────────────────────────────────────────
function buildInvoicePDF(order, addr) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        const doc = new PDFDocument({ margin: 50, size: 'A4' });

        doc.on('data', c => chunks.push(c));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        const tax = order.total * 0.2;
        const ht = order.total - tax;
        const id = order.id;

        doc.fontSize(22).font('Helvetica-Bold').text('ALTHEA SYSTEMS', 50, 50);
        doc.fontSize(10).font('Helvetica').fillColor('#666')
            .text('12 Avenue de la Médecine, 75015 Paris', 50, 80)
            .text('contact@althea-systems.com', 50, 95);

        doc.fontSize(22).font('Helvetica-Bold').fillColor('#000')
            .text('FACTURE', 400, 50, { align: 'right' });
        doc.fontSize(10).font('Helvetica').fillColor('#444')
            .text(`N° ${String(id).padStart(6, '0')}`, 400, 80, { align: 'right' })
            .text(`Date : ${new Date(order.createdAt).toLocaleDateString('fr-FR')}`, 400, 95, { align: 'right' });

        doc.moveTo(50, 120).lineTo(545, 120).strokeColor('#ddd').stroke();

        doc.fontSize(10).font('Helvetica-Bold').fillColor('#000').text('Facturé à :', 50, 135);
        doc.font('Helvetica').fillColor('#444')
            .text(`${addr.firstName || ''} ${addr.lastName || ''}`, 50, 150)
            .text(addr.address || '', 50, 165)
            .text(`${addr.zipCode || ''} ${addr.city || ''}`, 50, 180)
            .text(addr.email || '', 50, 195);

        const tableTop = 230;
        doc.rect(50, tableTop, 495, 22).fill('#f0f0f0');
        doc.fontSize(9).font('Helvetica-Bold').fillColor('#000')
            .text('Désignation', 55, tableTop + 7)
            .text('Qté', 350, tableTop + 7, { width: 50, align: 'right' })
            .text('Prix unitaire', 400, tableTop + 7, { width: 80, align: 'right' })
            .text('Total HT', 480, tableTop + 7, { width: 65, align: 'right' });

        let y = tableTop + 30;
        doc.font('Helvetica').fillColor('#222').fontSize(9);
        order.items.forEach((item, i) => {
            if (i % 2 === 0) doc.rect(50, y - 4, 495, 20).fill('#fafafa');
            doc.fillColor('#222')
                .text(item.name, 55, y)
                .text(String(item.quantity), 350, y, { width: 50, align: 'right' })
                .text(`${item.price.toFixed(2)} €`, 400, y, { width: 80, align: 'right' })
                .text(`${(item.price * item.quantity).toFixed(2)} €`, 480, y, { width: 65, align: 'right' });
            y += 22;
        });

        y += 10;
        doc.moveTo(50, y).lineTo(545, y).strokeColor('#ddd').stroke();
        y += 15;
        doc.fontSize(10).font('Helvetica').fillColor('#444')
            .text('Sous-total HT', 380, y)
            .text(`${ht.toFixed(2)} €`, 480, y, { width: 65, align: 'right' });
        y += 18;
        doc.text('TVA (20%)', 380, y)
            .text(`${tax.toFixed(2)} €`, 480, y, { width: 65, align: 'right' });
        y += 18;
        doc.font('Helvetica-Bold').fillColor('#000').fontSize(12)
            .text('Total TTC', 380, y)
            .text(`${order.total.toFixed(2)} €`, 480, y, { width: 65, align: 'right' });

        doc.fontSize(8).font('Helvetica').fillColor('#aaa')
            .text('Althea Systems SAS — SIRET 000 000 000 00000 — TVA FR00000000000', 50, 760, { align: 'center', width: 495 });

        doc.end();
    });
}

// ─── Order status update email ────────────────────────────────────────────────
const STATUS_INFO = {
    Preparation: {
        subject: 'Votre commande est en préparation',
        icon: '🔧',
        color: '#2196F3',
        msg: 'Votre commande est en cours de préparation dans notre entrepôt. Nous vous tiendrons informé dès qu\'elle sera expédiée.',
    },
    Shipped: {
        subject: 'Votre commande a été expédiée',
        icon: '🚚',
        color: '#FF9800',
        msg: 'Bonne nouvelle ! Votre commande a quitté notre entrepôt. Vous devriez la recevoir dans les prochains jours.',
    },
    Delivered: {
        subject: 'Votre commande a été livrée',
        icon: '✅',
        color: '#4CAF50',
        msg: 'Votre commande a été livrée. Nous espérons qu\'elle vous donne entière satisfaction.',
    },
    Cancelled: {
        subject: 'Votre commande a été annulée',
        icon: '❌',
        color: '#F44336',
        msg: 'Votre commande a été annulée. Si vous avez des questions, n\'hésitez pas à contacter notre support.',
    },
};

exports.sendOrderStatusUpdate = async ({ order, userEmail, userName, newStatus }) => {
    if (!userEmail || !userEmail.includes('@')) {
        console.warn(`📧  Statut commande #${order.id} non envoyé : email destinataire manquant.`);
        return;
    }
    const info = STATUS_INFO[newStatus];
    if (!info) return; // 'Processing' is handled at order creation — no second email

    const html = `
<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <tr><td style="background:#0a0a0a;padding:32px 40px;">
          <h1 style="margin:0;color:#fff;font-size:22px;letter-spacing:2px;">ALTHEA<span style="color:#4CAF50;">.SYSTEMS</span></h1>
        </td></tr>
        <tr><td style="padding:40px;">
          <div style="text-align:center;font-size:48px;margin-bottom:16px;">${info.icon}</div>
          <h2 style="margin:0 0 16px;color:#111;font-size:22px;text-align:center;">${info.subject}</h2>
          <p style="color:#555;font-size:15px;line-height:1.6;">Bonjour ${userName},</p>
          <p style="color:#555;font-size:15px;line-height:1.6;">${info.msg}</p>
          <div style="background:#f9f9f9;border-radius:8px;padding:16px 20px;margin:24px 0;border-left:4px solid ${info.color};">
            <p style="margin:0;font-size:14px;color:#333;">
              Commande <strong>#${order.id}</strong> &nbsp;·&nbsp;
              Statut : <strong style="color:${info.color};">${newStatus}</strong>
            </p>
          </div>
          <p style="margin:0;font-size:13px;color:#888;">
            Vous pouvez suivre et télécharger votre facture depuis votre
            <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/account" style="color:#4CAF50;">espace client</a>.
          </p>
        </td></tr>
        <tr><td style="background:#f0f0f0;padding:20px 40px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#999;">Althea Systems SAS · 12 Avenue de la Médecine, 75015 Paris</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

    await sendWithRetry(
        () => resend.emails.send({
            from: 'Althea Systems <onboarding@resend.dev>',
            to: userEmail,
            subject: `${info.subject} — Commande #${order.id} · Althea Systems`,
            html,
        }),
        { label: `statut-${newStatus} #${order.id} → ${userEmail}` }
    );
};

// ─── Password reset email ─────────────────────────────────────────────────────
exports.sendPasswordReset = async ({ email, name, resetUrl }) => {
    const html = `
<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <tr><td style="background:#0a0a0a;padding:32px 40px;">
          <h1 style="margin:0;color:#fff;font-size:22px;letter-spacing:2px;">ALTHEA<span style="color:#4CAF50;">.SYSTEMS</span></h1>
        </td></tr>
        <tr><td style="padding:40px;">
          <h2 style="margin:0 0 16px;color:#111;font-size:22px;">Réinitialisation de mot de passe</h2>
          <p style="color:#555;font-size:15px;line-height:1.6;">Bonjour ${name},</p>
          <p style="color:#555;font-size:15px;line-height:1.6;">Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le bouton ci-dessous. Ce lien est valable <strong>1 heure</strong>.</p>
          <div style="text-align:center;margin:32px 0;">
            <a href="${resetUrl}" style="background:#4CAF50;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:15px;">Réinitialiser mon mot de passe</a>
          </div>
          <p style="color:#999;font-size:13px;">Si vous n'avez pas fait cette demande, ignorez cet email. Votre mot de passe restera inchangé.</p>
        </td></tr>
        <tr><td style="background:#f0f0f0;padding:20px 40px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#999;">Althea Systems SAS · 12 Avenue de la Médecine, 75015 Paris</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

    await sendWithRetry(
        () => resend.emails.send({
            from: 'Althea Systems <onboarding@resend.dev>',
            to: email,
            subject: 'Réinitialisation de votre mot de passe — Althea Systems',
            html,
        }),
        { label: `reset-password → ${email}` }
    );
};

// ─── Email verification ───────────────────────────────────────────────────────
exports.sendEmailVerification = async ({ email, name, verificationUrl }) => {
    const html = `
<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <tr><td style="background:#0a0a0a;padding:32px 40px;">
          <h1 style="margin:0;color:#fff;font-size:22px;letter-spacing:2px;">ALTHEA<span style="color:#4CAF50;">.SYSTEMS</span></h1>
        </td></tr>
        <tr><td style="padding:40px;">
          <h2 style="margin:0 0 16px;color:#111;font-size:22px;">Vérifiez votre adresse email</h2>
          <p style="color:#555;font-size:15px;line-height:1.6;">Bonjour ${name},</p>
          <p style="color:#555;font-size:15px;line-height:1.6;">Merci de confirmer votre adresse email pour activer votre compte. Ce lien est valable <strong>24 heures</strong>.</p>
          <div style="text-align:center;margin:32px 0;">
            <a href="${verificationUrl}" style="background:#4CAF50;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:15px;">Vérifier mon email</a>
          </div>
          <p style="color:#999;font-size:13px;">Si vous n'avez pas créé de compte, ignorez cet email.</p>
        </td></tr>
        <tr><td style="background:#f0f0f0;padding:20px 40px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#999;">Althea Systems SAS · 12 Avenue de la Médecine, 75015 Paris</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

    await sendWithRetry(
        () => resend.emails.send({
            from: 'Althea Systems <onboarding@resend.dev>',
            to: email,
            subject: 'Vérifiez votre adresse email — Althea Systems',
            html,
        }),
        { label: `verify-email → ${email}` }
    );
};

// ─── Welcome email ────────────────────────────────────────────────────────────
exports.sendWelcome = async ({ name, email }) => {
    const html = `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">

        <tr><td style="background:#0a0a0a;padding:32px 40px;">
          <h1 style="margin:0;color:#fff;font-size:22px;letter-spacing:2px;">ALTHEA<span style="color:#4CAF50;">.SYSTEMS</span></h1>
        </td></tr>

        <tr><td style="padding:40px;">
          <h2 style="margin:0 0 16px;color:#111;font-size:24px;">Bienvenue, ${name} 👋</h2>
          <p style="margin:0 0 16px;color:#555;font-size:15px;line-height:1.6;">
            Votre compte Althea Systems a bien été créé. Vous avez maintenant accès à notre catalogue de dispositifs médicaux certifiés.
          </p>

          <div style="background:#f9f9f9;border-radius:8px;padding:20px 24px;margin:28px 0;border-left:4px solid #4CAF50;">
            <p style="margin:0 0 8px;font-size:14px;color:#333;font-weight:600;">Votre espace client vous permet de :</p>
            <ul style="margin:0;padding-left:18px;color:#555;font-size:14px;line-height:2;">
              <li>Suivre vos commandes en temps réel</li>
              <li>Télécharger vos factures PDF</li>
              <li>Gérer vos adresses de livraison</li>
            </ul>
          </div>

          <p style="margin:0;font-size:13px;color:#888;">Pour toute question, contactez-nous à <a href="mailto:contact@althea-systems.com" style="color:#4CAF50;">contact@althea-systems.com</a>.</p>
        </td></tr>

        <tr><td style="background:#f0f0f0;padding:20px 40px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#999;">Althea Systems SAS · 12 Avenue de la Médecine, 75015 Paris</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await sendWithRetry(
        () => resend.emails.send({
            from: 'Althea Systems <onboarding@resend.dev>',
            to: email,
            subject: 'Bienvenue sur Althea Systems',
            html,
        }),
        { label: `bienvenue → ${email}` }
    );
};

// ─── Order confirmation email ─────────────────────────────────────────────────
exports.sendOrderConfirmation = async (order, addr) => {
    const to = addr.email;
    if (!to || !to.includes('@')) {
        console.warn('📧  Confirmation non envoyée : email destinataire manquant ou invalide.');
        return;
    }

    // Build PDF — if it fails, send the email without attachment rather than dropping it entirely
    let attachments = [];
    try {
        const pdfBuffer = await buildInvoicePDF(order, addr);
        attachments = [{ filename: `facture-${order.id}.pdf`, content: pdfBuffer }];
    } catch (pdfErr) {
        console.error(`📧  Génération PDF commande #${order.id} échouée (email envoyé sans pièce jointe):`, pdfErr.message);
    }

    const tax = order.total * 0.2;
    const ht = order.total - tax;

    const itemsHtml = order.items.map(item => `
            <tr>
                <td style="padding:10px 8px;border-bottom:1px solid #eee;">${item.name}</td>
                <td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
                <td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:right;">${(item.price * item.quantity).toFixed(2)} €</td>
            </tr>`).join('');

    const html = `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">

        <tr><td style="background:#0a0a0a;padding:32px 40px;">
          <h1 style="margin:0;color:#fff;font-size:22px;letter-spacing:2px;">ALTHEA<span style="color:#4CAF50;">.SYSTEMS</span></h1>
        </td></tr>

        <tr><td style="padding:40px;">
          <h2 style="margin:0 0 8px;color:#111;font-size:24px;">Commande confirmée ✓</h2>
          <p style="margin:0 0 24px;color:#666;">Merci ${addr.firstName || ''}, votre commande <strong>#${order.id}</strong> a bien été reçue.</p>

          <div style="background:#f9f9f9;border-radius:8px;padding:16px 20px;margin-bottom:28px;border-left:4px solid #4CAF50;">
            <p style="margin:0;font-size:14px;color:#444;">
              📦 Livraison prévue à <strong>${addr.city || ''}</strong><br>
              ${addr.address || ''}, ${addr.zipCode || ''} ${addr.city || ''}
            </p>
          </div>

          <h3 style="margin:0 0 12px;font-size:16px;color:#111;">Récapitulatif</h3>
          <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;">
            <thead>
              <tr style="background:#f0f0f0;">
                <th style="padding:10px 8px;text-align:left;color:#555;font-weight:600;">Article</th>
                <th style="padding:10px 8px;text-align:center;color:#555;font-weight:600;">Qté</th>
                <th style="padding:10px 8px;text-align:right;color:#555;font-weight:600;">Montant</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;font-size:14px;">
            <tr><td style="padding:4px 8px;color:#777;">Sous-total HT</td><td style="padding:4px 8px;text-align:right;color:#777;">${ht.toFixed(2)} €</td></tr>
            <tr><td style="padding:4px 8px;color:#777;">TVA (20%)</td><td style="padding:4px 8px;text-align:right;color:#777;">${tax.toFixed(2)} €</td></tr>
            <tr style="border-top:2px solid #111;">
              <td style="padding:10px 8px;font-weight:700;font-size:16px;">Total TTC</td>
              <td style="padding:10px 8px;text-align:right;font-weight:700;font-size:16px;color:#4CAF50;">${order.total.toFixed(2)} €</td>
            </tr>
          </table>

          <p style="margin:32px 0 0;font-size:13px;color:#888;">${attachments.length ? 'La facture est jointe à cet email. Vous pouvez également la télécharger depuis votre espace client.' : 'Vous pouvez télécharger votre facture depuis votre espace client.'}</p>
        </td></tr>

        <tr><td style="background:#f0f0f0;padding:20px 40px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#999;">Althea Systems SAS · 12 Avenue de la Médecine, 75015 Paris<br>contact@althea-systems.com</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await sendWithRetry(
        () => resend.emails.send({
            from: 'Althea Systems <onboarding@resend.dev>',
            to,
            subject: `Confirmation de commande #${order.id} — Althea Systems`,
            html,
            attachments,
        }),
        { label: `commande #${order.id} → ${to}` }
    );
};
