'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLang } from '@/context/LangContext';

const INPUT_STYLE = { padding: '12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)', borderRadius: '4px' };

export default function RegisterPage() {
    const { register } = useAuth();
    const { t } = useLang();
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const strength = !password ? null : password.length < 6 ? 'weak' : password.length < 10 ? 'medium' : 'strong';
    const strengthColor = { weak: '#F44336', medium: '#FF9800', strong: '#4CAF50' }[strength] || 'transparent';
    const strengthLabel = { weak: 'Trop court', medium: 'Moyen', strong: 'Fort' }[strength] || '';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            return setError('Les mots de passe ne correspondent pas.');
        }
        if (password.length < 6) {
            return setError('Le mot de passe doit comporter au moins 6 caractères.');
        }

        setLoading(true);
        const result = await register(name, email, password);
        setLoading(false);

        if (result.success) {
            router.push('/account');
        } else {
            setError(result.error || 'Erreur lors de l\'inscription. Cet email est peut-être déjà utilisé.');
        }
    };

    return (
        <div className="container" style={{ padding: '80px 0', maxWidth: '400px' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>{t('auth.register_title')}</h1>
            <form onSubmit={handleSubmit} className="card" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {error && (
                    <div id="register-error" role="alert" style={{ color: 'red', textAlign: 'center', background: 'rgba(255,0,0,0.1)', padding: '10px', borderRadius: '4px' }}>
                        {error}
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="register-name" style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{t('auth.name')}</label>
                    <input
                        id="register-name"
                        type="text"
                        placeholder={t('auth.name')}
                        value={name}
                        onChange={e => setName(e.target.value.replace(/[^a-zA-ZÀ-ÿ\s'-]/g, ''))}
                        required
                        aria-required="true"
                        aria-describedby={error ? 'register-error' : undefined}
                        style={INPUT_STYLE}
                    />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="register-email" style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{t('auth.email')}</label>
                    <input
                        id="register-email"
                        type="email"
                        placeholder={t('auth.email')}
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        aria-required="true"
                        style={INPUT_STYLE}
                    />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="register-password" style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{t('auth.password')}</label>
                    <input
                        id="register-password"
                        type="password"
                        placeholder={t('auth.password')}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        aria-required="true"
                        style={INPUT_STYLE}
                    />
                    {strength && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                            <div style={{ flex: 1, height: '4px', background: 'var(--color-border)', borderRadius: '2px', overflow: 'hidden' }}>
                                <div style={{
                                    height: '100%',
                                    borderRadius: '2px',
                                    background: strengthColor,
                                    width: strength === 'weak' ? '33%' : strength === 'medium' ? '66%' : '100%',
                                    transition: 'width 0.3s',
                                }} />
                            </div>
                            <span style={{ fontSize: '0.75rem', color: strengthColor, minWidth: '60px' }}>{strengthLabel}</span>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="register-confirm" style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{t('auth.confirm_password')}</label>
                    <input
                        id="register-confirm"
                        type="password"
                        placeholder={t('auth.confirm_password')}
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        required
                        aria-required="true"
                        style={{
                            ...INPUT_STYLE,
                            borderColor: confirmPassword && confirmPassword !== password ? '#F44336'
                                : confirmPassword && confirmPassword === password ? '#4CAF50'
                                    : 'var(--color-border)',
                        }}
                    />
                    {confirmPassword && confirmPassword !== password && (
                        <span style={{ fontSize: '0.75rem', color: '#F44336' }}>Les mots de passe ne correspondent pas</span>
                    )}
                    {confirmPassword && confirmPassword === password && (
                        <span style={{ fontSize: '0.75rem', color: '#4CAF50' }}>✓ Les mots de passe correspondent</span>
                    )}
                </div>

                <button
                    className="btn btn-primary"
                    style={{ padding: '12px', opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
                    disabled={loading}
                >
                    {loading ? t('common.loading') : t('auth.register_btn')}
                </button>

                <div style={{ textAlign: 'center', color: 'var(--color-text-secondary)', marginTop: '10px' }}>
                    {t('auth.already_account')} <Link href="/login" style={{ color: 'var(--color-primary)' }}>{t('nav.login')}</Link>
                </div>
            </form>
        </div>
    );
}
