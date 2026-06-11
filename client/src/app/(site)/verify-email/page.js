'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function VerifyEmailContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token');
    const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!token) {
            setStatus('error');
            setMessage('Lien invalide.');
            return;
        }
        fetch(`/api/auth/verify-email?token=${token}`)
            .then(async res => {
                const data = await res.json();
                if (res.ok) { setStatus('success'); setMessage(data.message); }
                else { setStatus('error'); setMessage(data.error); }
            })
            .catch(() => { setStatus('error'); setMessage('Erreur réseau. Veuillez réessayer.'); });
    }, [token]);

    return (
        <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center', maxWidth: '420px' }}>
                {status === 'loading' && (
                    <>
                        <div style={{ width: '40px', height: '40px', border: '3px solid var(--color-border)', borderTopColor: '#4CAF50', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 20px' }} />
                        <p style={{ color: 'var(--color-text-secondary)' }}>Vérification en cours...</p>
                    </>
                )}
                {status === 'success' && (
                    <div style={{ padding: '32px', background: 'rgba(76,175,80,0.08)', border: '1px solid rgba(76,175,80,0.3)', borderRadius: '12px' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✅</div>
                        <h2 style={{ color: '#4CAF50', marginBottom: '12px' }}>Email vérifié !</h2>
                        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>{message}</p>
                        <Link href="/account" className="btn btn-primary">Accéder à mon compte</Link>
                    </div>
                )}
                {status === 'error' && (
                    <div style={{ padding: '32px', background: 'rgba(244,67,54,0.08)', border: '1px solid rgba(244,67,54,0.3)', borderRadius: '12px' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>❌</div>
                        <h2 style={{ color: '#f66', marginBottom: '12px' }}>Lien invalide</h2>
                        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>{message}</p>
                        <Link href="/account" style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>← Retour au compte pour renvoyer un lien</Link>
                    </div>
                )}
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense>
            <VerifyEmailContent />
        </Suspense>
    );
}
