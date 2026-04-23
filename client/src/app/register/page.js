'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
    const { register } = useAuth();
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const success = await register(name, email, password);
        if (success) {
            router.push('/account');
        } else {
            setError('Erreur lors de l\'inscription');
        }
    };

    return (
        <div className="container" style={{ padding: '80px 0', maxWidth: '400px' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>Inscription</h1>
            <form onSubmit={handleSubmit} className="card" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {error && <div style={{ color: 'red', textAlign: 'center', background: 'rgba(255,0,0,0.1)', padding: '10px' }}>{error}</div>}

                <input
                    type="text"
                    placeholder="Nom complet"
                    value={name}
                    onChange={e => setName(e.target.value.replace(/[^a-zA-ZÀ-ÿ\s'-]/g, ''))}
                    required
                    style={{ padding: '12px', background: '#222', border: '1px solid #333', color: 'white', borderRadius: '4px' }}
                />
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    style={{ padding: '12px', background: '#222', border: '1px solid #333', color: 'white', borderRadius: '4px' }}
                />
                <input
                    type="password"
                    placeholder="Mot de passe"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    style={{ padding: '12px', background: '#222', border: '1px solid #333', color: 'white', borderRadius: '4px' }}
                />

                <button className="btn btn-primary" style={{ padding: '12px' }}>Créer un compte</button>

                <div style={{ textAlign: 'center', color: '#888', marginTop: '10px' }}>
                    Déjà un compte ? <Link href="/login" style={{ color: 'var(--color-primary)' }}>Se connecter</Link>
                </div>
            </form>
        </div>
    );
}
