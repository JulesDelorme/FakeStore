'use client';
import { useState, useEffect, useRef } from 'react';

const QUESTIONS = [
    { id: 1, text: "Où est ma commande ?", answer: "Vous pouvez suivre votre commande dans la section 'Mon Compte'. Un email avec le lien de suivi vous a été envoyé lors de l'expédition." },
    { id: 2, text: "Quels sont les délais de livraison ?", answer: "Nos délais sont généralement de 24 à 48h ouvrées pour la France métropolitaine." },
    { id: 3, text: "Puis-je retourner un article ?", answer: "Oui, vous disposez de 14 jours pour nous retourner un produit non utilisé dans son emballage d'origine." },
    { id: 4, text: "Comment contacter le SAV ?", answer: "Vous pouvez nous appeler au 01.23.45.67.89 ou utiliser le formulaire sur la page Contact." }
];

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Bonjour ! Je suis l'assistant Althea. Comment puis-je vous aider ?", sender: 'bot' }
    ]);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

    const handleQuestion = (q) => {
        setMessages(prev => [...prev, { text: q.text, sender: 'user' }]);

        // Simulate typing delay
        setTimeout(() => {
            setMessages(prev => [...prev, { text: q.answer, sender: 'bot' }]);
        }, 600);
    };

    return (
        <>
            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    position: 'fixed',
                    bottom: '20px',
                    right: '20px',
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'var(--color-primary, #4CAF50)',
                    color: 'white',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    cursor: 'pointer',
                    zIndex: 9999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '30px',
                    transition: 'transform 0.2s'
                }}
                onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
                onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
            >
                {isOpen ? '✕' : '💬'}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div style={{
                    position: 'fixed',
                    bottom: '90px',
                    right: '20px',
                    width: '350px',
                    height: '500px',
                    background: 'var(--color-bg-secondary)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '12px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                    display: 'flex',
                    flexDirection: 'column',
                    zIndex: 9999,
                    overflow: 'hidden',
                    animation: 'fadeInUp 0.3s ease'
                }}>
                    {/* Header */}
                    <div style={{ padding: '15px', background: 'var(--color-bg-tertiary)', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#4CAF50' }}></div>
                        <strong style={{ color: 'var(--color-text-primary)' }}>Assistant Althea</strong>
                    </div>

                    {/* Messages Area */}
                    <div ref={scrollRef} style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {messages.map((msg, idx) => (
                            <div key={idx} style={{
                                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                background: msg.sender === 'user' ? '#4CAF50' : '#333',
                                color: 'white',
                                padding: '10px 14px',
                                borderRadius: msg.sender === 'user' ? '12px 12px 0 12px' : '12px 12px 12px 0',
                                maxWidth: '85%',
                                fontSize: '0.9rem',
                                lineHeight: '1.4'
                            }}>
                                {msg.text}
                            </div>
                        ))}
                    </div>

                    {/* FAQ Buttons */}
                    <div style={{ padding: '15px', background: 'var(--color-bg-tertiary)', borderTop: '1px solid var(--color-border)' }}>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '10px' }}>Questions fréquentes :</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {QUESTIONS.map(q => (
                                <button
                                    key={q.id}
                                    onClick={() => handleQuestion(q)}
                                    style={{
                                        background: 'none',
                                        border: '1px solid var(--color-border)',
                                        color: 'var(--color-text-secondary)',
                                        padding: '6px 12px',
                                        borderRadius: '15px',
                                        fontSize: '0.8rem',
                                        cursor: 'pointer',
                                        transition: 'background 0.2s'
                                    }}
                                    onMouseOver={e => e.currentTarget.style.background = 'var(--color-bg-tertiary)'}
                                    onMouseOut={e => e.currentTarget.style.background = 'none'}
                                >
                                    {q.text}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            <style jsx global>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </>
    );
}
