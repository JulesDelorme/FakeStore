'use client';
import { useState } from 'react';
import { useLang } from '@/context/LangContext';

export default function ContactPage() {
    const { t } = useLang();
    const [showChat, setShowChat] = useState(false);
    const [step, setStep] = useState('form');

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            email: formData.get('email'),
            subject: formData.get('subject'),
            message: formData.get('message')
        };

        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) setStep('sent');
        } catch (err) {
            alert('Erreur lors de l\'envoi');
        }
    };

    return (
        <div>
            {/* Hero Section */}
            <section style={{
                background: 'linear-gradient(to bottom, var(--color-bg-tertiary), var(--color-bg-primary))',
                padding: '80px 20px',
                textAlign: 'center',
                borderBottom: '1px solid var(--color-border)'
            }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '20px' }}>Contact & Support</h1>
                <p style={{ color: 'var(--color-text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
                    Une question sur nos équipements ? Besoin d'un devis personnalisé ?
                    Notre équipe d'experts est à votre disposition.
                </p>
            </section>

            <div className="container" style={{ padding: '60px 0', display: 'flex', gap: '60px', flexWrap: 'wrap' }}>

                {/* Info Side */}
                <div style={{ flex: 1, minWidth: '300px' }}>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '30px' }}>Nos Coordonnées</h2>

                    <div style={{ marginBottom: '30px' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--color-text-primary)', marginBottom: '10px' }}>Siège Social</h3>
                        <p style={{ color: 'var(--color-text-secondary)' }}>12 Avenue de la Médecine<br />75015 Paris, France</p>
                    </div>

                    <div style={{ marginBottom: '30px' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--color-text-primary)', marginBottom: '10px' }}>Service Client</h3>
                        <p style={{ color: 'var(--color-text-secondary)' }}>
                            Lun - Ven : 9h00 - 18h00<br />
                            Tel: +33 1 23 45 67 89
                        </p>
                    </div>
                </div>

                {/* Form Side */}
                <div style={{ flex: 1.5, minWidth: '300px' }}>
                    {step === 'sent' ? (
                        <div className="card" style={{ padding: '60px', textAlign: 'center', border: '1px solid #4CAF50' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '20px' }}>✅</div>
                            <h3 style={{ color: 'var(--color-text-primary)' }}>Message envoyé avec succès !</h3>
                            <p style={{ color: 'var(--color-text-secondary)', marginTop: '10px' }}>Nous traiterons votre demande dans les plus brefs délais.</p>
                            <button className="btn btn-outline" style={{ marginTop: '30px' }} onClick={() => setStep('form')}>Nouvelle demande</button>
                        </div>
                    ) : (
                        <form className="card" style={{ padding: '40px' }} onSubmit={handleSubmit}>
                            <h3 style={{ marginBottom: '30px' }}>Envoyez-nous un message</h3>
                            <div style={{ display: 'grid', gap: '20px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Email Professionnel</label>
                                    <input required name="email" type="email" style={{ width: '100%', padding: '12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)', borderRadius: '4px' }} placeholder="nom@entreprise.com" />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Sujet</label>
                                    <input required name="subject" type="text" style={{ width: '100%', padding: '12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)', borderRadius: '4px' }} placeholder="Demande de devis..." />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Votre Message</label>
                                    <textarea required name="message" rows="6" style={{ width: '100%', padding: '12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)', borderRadius: '4px' }} placeholder="Détaillez votre besoin..."></textarea>
                                </div>

                                <button className="btn btn-primary" style={{ padding: '14px', fontSize: '1rem' }}>Envoyer le message</button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

        </div>
    );
}
