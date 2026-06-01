'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const INPUT_STYLE = { padding: '12px', background: '#222', border: '1px solid #333', color: 'white', borderRadius: '4px' };

export default function RegisterPage() {
    const { register } = useAuth();
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Live password strength (simple: <6 weak, <10 medium, >=10 strong)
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
            <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>Inscription</h1>
            <form onSubmit={handleSubmit} className="card" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {error && (
                    <div id="register-error" role="alert" style={{ color: 'red', textAlign: 'center', background: 'rgba(255,0,0,0.1)', padding: '10px', borderRadius: '4px' }}>
                        {error}
                    </div>
                )}

                {/* Name */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="register-name" style={{ fontSize: '0.85rem', color: '#aaa' }}>Nom complet</label>
                    <input
                        id="register-name"
                        type="text"
                        placeholder="Nom complet"
                        value={name}
                        onChange={e => setName(e.target.value.replace(/[^a-zA-ZÀ-ÿ\s'-]/g, ''))}
                        required
                        aria-required="true"
                        aria-describedby={error ? 'register-error' : undefined}
                        style={INPUT_STYLE}
                    />
                </div>

                {/* Email */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="register-email" style={{ fontSize: '0.85rem', color: '#aaa' }}>Adresse email</label>
                    <input
                        id="register-email"
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        aria-required="true"
                        style={INPUT_STYLE}
                    />
                </div>

                {/* Password */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="register-password" style={{ fontSize: '0.85rem', color: '#aaa' }}>Mot de passe</label>
                    <input
                        id="register-password"
                        type="password"
                        placeholder="Mot de passe (min. 6 caractères)"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        aria-required="true"
                        style={INPUT_STYLE}
                    />
                    {/* Strength bar */}
                    {strength && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                            <div style={{ flex: 1, height: '4px', background: '#333', borderRadius: '2px', overflow: 'hidden' }}>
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

                {/* Confirm password */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="register-confirm" style={{ fontSize: '0.85rem', color: '#aaa' }}>Confirmer le mot de passe</label>
                    <input
                        id="register-confirm"
                        type="password"
                        placeholder="Répétez votre mot de passe"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        required
                        aria-required="true"
                        style={{
                            ...INPUT_STYLE,
                            borderColor: confirmPassword && confirmPassword !== password ? '#F44336'
                                : confirmPassword && confirmPassword === password ? '#4CAF50'
                                    : '#333',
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
                    {loading ? 'Création en cours…' : 'Créer un compte'}
                </button>

                <div style={{ textAlign: 'center', color: '#888', marginTop: '10px' }}>
                    Déjà un compte ? <Link href="/login" style={{ color: 'var(--color-primary)' }}>Se connecter</Link>
                </div>
            </form>
        </div>
    );
}
