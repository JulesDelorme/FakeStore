'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [status, setStatus] = useState(null); // null | 'success' | 'error'
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!token) setStatus('error'), setErrorMsg('Lien invalide. Veuillez refaire une demande.');
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirm) return setErrorMsg('Les mots de passe ne correspondent pas.');
        if (password.length < 6) return setErrorMsg('Le mot de passe doit faire au moins 6 caractères.');

        setLoading(true);
        setErrorMsg('');
        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, password }),
            });
            const data = await res.json();
            if (!res.ok) { setErrorMsg(data.error); return; }
            setStatus('success');
            setTimeout(() => router.push('/login'), 2500);
        } catch {
            setErrorMsg('Une erreur est survenue. Veuillez réessayer.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: '420px' }}>
                <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Nouveau mot de passe</h1>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '32px' }}>Choisissez un mot de passe d'au moins 6 caractères.</p>

                {status === 'success' ? (
                    <div style={{ padding: '24px', background: 'rgba(76,175,80,0.08)', border: '1px solid rgba(76,175,80,0.3)', borderRadius: '12px', textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '12px' }}>✅</div>
                        <p style={{ color: '#4CAF50', fontWeight: '600' }}>Mot de passe mis à jour !</p>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginTop: '8px' }}>Redirection vers la connexion...</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="card" style={{ padding: '32px' }}>
                        {errorMsg && (
                            <div style={{ padding: '12px 16px', background: 'rgba(244,67,54,0.08)', border: '1px solid rgba(244,67,54,0.3)', borderRadius: '8px', color: '#f66', fontSize: '0.9rem', marginBottom: '20px' }}>
                                {errorMsg}
                            </div>
                        )}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Nouveau mot de passe</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                                style={{ width: '100%', padding: '12px 16px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-primary)', fontSize: '1rem', boxSizing: 'border-box' }}
                            />
                        </div>
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Confirmer le mot de passe</label>
                            <input
                                type="password"
                                value={confirm}
                                onChange={e => setConfirm(e.target.value)}
                                required
                                placeholder="••••••••"
                                style={{ width: '100%', padding: '12px 16px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-primary)', fontSize: '1rem', boxSizing: 'border-box' }}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading || !token}
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                        >
                            {loading ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
                        </button>
                        <p style={{ textAlign: 'center', marginTop: '20px', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                            <Link href="/login" style={{ color: 'var(--color-text-secondary)' }}>← Retour à la connexion</Link>
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense>
            <ResetPasswordForm />
        </Suspense>
    );
}
