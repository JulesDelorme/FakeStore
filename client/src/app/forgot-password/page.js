'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
        } finally {
            setLoading(false);
            setSubmitted(true); // always show success to avoid leaking email existence
        }
    };

    return (
        <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: '420px' }}>
                <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Mot de passe oublié</h1>
                <p style={{ color: '#888', marginBottom: '32px' }}>Entrez votre email et nous vous enverrons un lien de réinitialisation.</p>

                {submitted ? (
                    <div style={{ padding: '24px', background: 'rgba(76,175,80,0.08)', border: '1px solid rgba(76,175,80,0.3)', borderRadius: '12px', textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '12px' }}>📧</div>
                        <p style={{ color: '#4CAF50', fontWeight: '600', marginBottom: '8px' }}>Email envoyé !</p>
                        <p style={{ color: '#888', fontSize: '0.9rem' }}>Si un compte existe avec cette adresse, vous recevrez un lien valable 1 heure.</p>
                        <Link href="/login" style={{ display: 'inline-block', marginTop: '20px', color: '#4CAF50', fontSize: '0.9rem' }}>
                            ← Retour à la connexion
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="card" style={{ padding: '32px' }}>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: '#888' }}>
                                Adresse email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                                placeholder="votre@email.com"
                                style={{ width: '100%', padding: '12px 16px', background: '#111', border: '1px solid #333', borderRadius: '8px', color: 'white', fontSize: '1rem', boxSizing: 'border-box' }}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                        >
                            {loading ? 'Envoi...' : 'Envoyer le lien'}
                        </button>
                        <p style={{ textAlign: 'center', marginTop: '20px', color: '#666', fontSize: '0.9rem' }}>
                            <Link href="/login" style={{ color: '#888' }}>← Retour à la connexion</Link>
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
}
