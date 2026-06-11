'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useLang } from '@/context/LangContext';

export default function Footer() {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('');
    const { t } = useLang();

    const subscribe = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/newsletter/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            if (res.ok) {
                setStatus(t('footer.subscribed'));
                setEmail('');
            }
        } catch (err) {
            setStatus(t('footer.error'));
        }
    };

    return (
        <footer style={{ background: 'var(--color-bg-secondary)', borderTop: '1px solid var(--color-border)', padding: '60px 0', marginTop: 'auto' }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px' }}>

                <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>ALTHEA<span style={{ color: 'var(--color-text-secondary)' }}>.SYSTEMS</span></h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{t('footer.tagline')}</p>
                </div>

                <div>
                    <h4 style={{ marginBottom: '20px', fontSize: '1rem' }}>{t('footer.quick_links')}</h4>
                    <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '10px' }}>
                        <li><Link href="/shop" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>{t('nav.catalogue')}</Link></li>
                        <li><Link href="/contact" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>{t('nav.contact')}</Link></li>
                        <li><Link href="/login" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>{t('footer.client_space')}</Link></li>
                        <li><Link href="/admin" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>{t('footer.administration')}</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 style={{ marginBottom: '20px', fontSize: '1rem' }}>{t('footer.newsletter')}</h4>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '15px' }}>{t('footer.newsletter_sub')}</p>
                    <form onSubmit={subscribe} style={{ display: 'flex', gap: '10px' }}>
                        <input
                            type="email"
                            placeholder="votre@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{
                                background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', padding: '10px',
                                color: 'var(--color-text-primary)', borderRadius: '4px', flex: 1
                            }}
                        />
                        <button className="btn btn-primary" style={{ padding: '10px 15px' }}>{t('footer.subscribe')}</button>
                    </form>
                    {status && <p style={{ color: 'var(--color-primary)', marginTop: '10px', fontSize: '0.9rem' }}>{status}</p>}
                </div>

            </div>
            <div className="container" style={{ borderTop: '1px solid var(--color-border)', marginTop: '40px', paddingTop: '20px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                {t('footer.rights')}
            </div>
        </footer>
    );
}
