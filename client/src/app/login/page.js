'use client';
import { useState, Suspense } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLang } from '@/context/LangContext';

function LoginForm() {
    const { login, completeTwoFactorLogin } = useAuth();
    const { t } = useLang();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // 2FA step
    const [needs2FA, setNeeds2FA] = useState(false);
    const [tempToken, setTempToken] = useState('');
    const [otp, setOtp] = useState('');

    const sessionExpired = searchParams.get('session') === 'expired';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const result = await login(email, password, rememberMe);
        setLoading(false);
        if (!result.success) {
            setError(result.error);
        } else if (result.requires2FA) {
            setTempToken(result.tempToken);
            setNeeds2FA(true);
        } else {
            router.push('/account');
        }
    };

    const handle2FA = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const result = await completeTwoFactorLogin(tempToken, otp, rememberMe);
        setLoading(false);
        if (result.success) {
            router.push('/account');
        } else {
            setError(result.error);
        }
    };

    if (needs2FA) {
        return (
            <div className="container" style={{ padding: '80px 0', maxWidth: '400px' }}>
                <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>Vérification 2FA</h1>
                <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', marginBottom: '30px', fontSize: '0.9rem' }}>
                    Entrez le code de votre application d'authentification.
                </p>
                <form onSubmit={handle2FA} className="card" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {error && (
                        <div role="alert" style={{ color: 'red', textAlign: 'center', background: 'rgba(255,0,0,0.1)', padding: '10px', borderRadius: '4px' }}>
                            {error}
                        </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Code à 6 chiffres</label>
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={otp}
                            onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            required
                            autoFocus
                            placeholder="000000"
                            style={{ padding: '16px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)', borderRadius: '4px', fontSize: '1.5rem', textAlign: 'center', letterSpacing: '0.3em' }}
                        />
                    </div>
                    <button className="btn btn-primary" style={{ padding: '12px' }} disabled={loading || otp.length < 6}>
                        {loading ? 'Vérification...' : 'Confirmer'}
                    </button>
                    <button type="button" onClick={() => { setNeeds2FA(false); setOtp(''); setError(''); }} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: '0.85rem' }}>
                        ← Retour à la connexion
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '80px 0', maxWidth: '400px' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>{t('auth.login_title')}</h1>
            {sessionExpired && (
                <div role="alert" style={{ background: 'rgba(255,165,0,0.15)', border: '1px solid orange', color: 'orange', padding: '12px', borderRadius: '6px', marginBottom: '16px', textAlign: 'center', fontSize: '0.9rem' }}>
                    Votre session a expiré. Veuillez vous reconnecter.
                </div>
            )}
            <form onSubmit={handleSubmit} className="card" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {error && (
                    <div id="login-error" role="alert" style={{ color: 'red', textAlign: 'center', background: 'rgba(255,0,0,0.1)', padding: '10px', borderRadius: '4px' }}>
                        {error}
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="login-email" style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{t('auth.email')}</label>
                    <input
                        id="login-email"
                        type="email"
                        placeholder={t('auth.email')}
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        aria-describedby={error ? 'login-error' : undefined}
                        style={{ padding: '12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)', borderRadius: '4px' }}
                    />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="login-password" style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{t('auth.password')}</label>
                    <input
                        id="login-password"
                        type="password"
                        placeholder={t('auth.password')}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        aria-describedby={error ? 'login-error' : undefined}
                        style={{ padding: '12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)', borderRadius: '4px' }}
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '-8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                        <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={e => setRememberMe(e.target.checked)}
                            style={{ accentColor: 'var(--color-primary)' }}
                        />
                        {t('auth.remember_me')}
                    </label>
                    <Link href="/forgot-password" style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{t('auth.forgot')}</Link>
                </div>

                <button className="btn btn-primary" style={{ padding: '12px' }} disabled={loading}>
                    {loading ? '...' : t('auth.login_btn')}
                </button>

                <div style={{ textAlign: 'center', color: 'var(--color-text-secondary)', marginTop: '10px' }}>
                    {t('auth.no_account')} <Link href="/register" style={{ color: 'var(--color-primary)' }}>{t('nav.register')}</Link>
                </div>
            </form>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense>
            <LoginForm />
        </Suspense>
    );
}
