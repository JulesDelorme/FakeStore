'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function Footer() {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('');

    const subscribe = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:3002/api/newsletter/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            if (res.ok) {
                setStatus('Merci de votre inscription !');
                setEmail('');
            }
        } catch (err) {
            setStatus('Erreur de connexion');
        }
    };

    return (
        <footer style={{ background: '#050505', borderTop: '1px solid #222', padding: '60px 0', marginTop: 'auto' }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px' }}>

                <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>ALTHEA<span style={{ color: '#888' }}>.SYSTEMS</span></h3>
                    <p style={{ color: '#666', fontSize: '0.9rem' }}>
                        Leader de l'équipement médical en France. Qualité, Fiabilité, Innovation.
                    </p>
                </div>

                <div>
                    <h4 style={{ marginBottom: '20px', fontSize: '1rem' }}>Liens Rapides</h4>
                    <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '10px' }}>
                        <li><Link href="/shop" style={{ color: '#888', textDecoration: 'none' }}>Catalogue</Link></li>
                        <li><Link href="/contact" style={{ color: '#888', textDecoration: 'none' }}>Contact</Link></li>
                        <li><Link href="/login" style={{ color: '#888', textDecoration: 'none' }}>Espace Client</Link></li>
                        <li><Link href="/admin" style={{ color: '#888', textDecoration: 'none' }}>Administration</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 style={{ marginBottom: '20px', fontSize: '1rem' }}>Newsletter</h4>
                    <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '15px' }}>
                        Restez informé de nos nouveautés et promotions exclusives.
                    </p>
                    <form onSubmit={subscribe} style={{ display: 'flex', gap: '10px' }}>
                        <input
                            type="email"
                            placeholder="votre@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{
                                background: '#111', border: '1px solid #333', padding: '10px',
                                color: 'white', borderRadius: '4px', flex: 1
                            }}
                        />
                        <button className="btn btn-primary" style={{ padding: '10px 15px' }}>OK</button>
                    </form>
                    {status && <p style={{ color: 'var(--color-primary)', marginTop: '10px', fontSize: '0.9rem' }}>{status}</p>}
                </div>

            </div>
            <div className="container" style={{ borderTop: '1px solid #111', marginTop: '40px', paddingTop: '20px', textAlign: 'center', color: '#444', fontSize: '0.8rem' }}>
                © 2024 Althea Systems. Tous droits réservés.
            </div>
        </footer>
    );
}
