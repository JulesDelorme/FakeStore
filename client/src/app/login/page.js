'use client';
import { useState, useEffect, Suspense } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function LoginForm() {
    const { login } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const sessionExpired = searchParams.get('session') === 'expired';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const success = await login(email, password);
        if (success) {
            router.push('/account'); // Redirect to dashboard
        } else {
            setError('Identifiants invalides');
        }
    };

    return (
        <div className="container" style={{ padding: '80px 0', maxWidth: '400px' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>Connexion</h1>
            {sessionExpired && (
                <div role="alert" style={{ background: 'rgba(255,165,0,0.15)', border: '1px solid orange', color: 'orange', padding: '12px', borderRadius: '6px', marginBottom: '16px', textAlign: 'center', fontSize: '0.9rem' }}>
                    Votre session a expiré. Veuillez vous reconnecter.
                </div>
            )}
            <form onSubmit={handleSubmit} className="card" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {error && (
                    <div id="login-error" role="alert" style={{ color: 'red', textAlign: 'center', background: 'rgba(255,0,0,0.1)', padding: '10px' }}>
                        {error}
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="login-email" style={{ fontSize: '0.85rem', color: '#aaa' }}>Adresse email</label>
                    <input
                        id="login-email"
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        aria-required="true"
                        aria-describedby={error ? 'login-error' : undefined}
                        style={{ padding: '12px', background: '#222', border: '1px solid #333', color: 'white', borderRadius: '4px' }}
                    />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="login-password" style={{ fontSize: '0.85rem', color: '#aaa' }}>Mot de passe</label>
                    <input
                        id="login-password"
                        type="password"
                        placeholder="Mot de passe"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        aria-required="true"
                        aria-describedby={error ? 'login-error' : undefined}
                        style={{ padding: '12px', background: '#222', border: '1px solid #333', color: 'white', borderRadius: '4px' }}
                    />
                </div>

                <div style={{ textAlign: 'right', marginTop: '-12px' }}>
                    <Link href="/forgot-password" style={{ color: '#666', fontSize: '0.85rem' }}>Mot de passe oublié ?</Link>
                </div>

                <button className="btn btn-primary" style={{ padding: '12px' }}>Se connecter</button>

                <div style={{ textAlign: 'center', color: '#888', marginTop: '10px' }}>
                    Pas encore de compte ? <Link href="/register" style={{ color: 'var(--color-primary)' }}>S'inscrire</Link>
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
