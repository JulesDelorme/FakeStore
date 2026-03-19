'use client';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import Image from 'next/image';

export default function CheckoutPage() {
    const { cart, cartTotal } = useCart();
    const [step, setStep] = useState(1);
    const [isProcessing, setIsProcessing] = useState(false);
    const [formData, setFormData] = useState({
        email: '', firstName: '', lastName: '', address: '', city: '', zip: '', country: 'France',
        cardNumber: '', expiry: '', cvc: '', nameOnCard: ''
    });

    const tax = cartTotal * 0.2;
    const total = cartTotal + tax;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const nextStep = (e) => {
        e.preventDefault();
        setStep(step + 1);
    };

    return (
        <div className="container" style={{ padding: '60px 0', display: 'flex', flexDirection: 'column', minHeight: '80vh' }}>

            {/* Progress Stepper */}
            <div style={{ display: 'flex', gap: '40px', marginBottom: '60px', justifyContent: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: step >= 1 ? 1 : 0.4 }}>
                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: step >= 1 ? 'white' : '#333', color: step >= 1 ? 'black' : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>1</div>
                    <span>Informations</span>
                </div>
                <div style={{ width: '50px', height: '1px', background: '#333', alignSelf: 'center' }}></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: step >= 2 ? 1 : 0.4 }}>
                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: step >= 2 ? 'white' : '#333', color: step >= 2 ? 'black' : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>2</div>
                    <span>Paiement</span>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '60px' }}>

                {/* Left Column: Forms */}
                <div>
                    {step === 1 && (
                        <form onSubmit={nextStep} style={{ animation: 'fadeIn 0.5s ease' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '30px' }}>Vos Coordonnées</h2>

                            <div style={{ marginBottom: '20px' }}>
                                <label className="label">Adresse Email</label>
                                <input required name="email" type="email" placeholder="pierre.dupont@exemple.com" className="input-field" value={formData.email} onChange={handleChange} />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                <div>
                                    <label className="label">Prénom</label>
                                    <input required name="firstName" type="text" placeholder="Pierre" className="input-field" value={formData.firstName} onChange={handleChange} />
                                </div>
                                <div>
                                    <label className="label">Nom</label>
                                    <input required name="lastName" type="text" placeholder="Dupont" className="input-field" value={formData.lastName} onChange={handleChange} />
                                </div>
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label className="label">Adresse</label>
                                <input required name="address" type="text" placeholder="123 Rue de la République" className="input-field" value={formData.address} onChange={handleChange} />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '40px' }}>
                                <div>
                                    <label className="label">Code Postal</label>
                                    <input required name="zip" type="text" placeholder="75001" className="input-field" value={formData.zip} onChange={handleChange} />
                                </div>
                                <div style={{ gridColumn: 'span 2' }}>
                                    <label className="label">Ville</label>
                                    <input required name="city" type="text" placeholder="Paris" className="input-field" value={formData.city} onChange={handleChange} />
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <button type="submit" className="btn btn-primary" style={{ padding: '15px 40px', fontSize: '1rem' }}>
                                    Vers le paiement &rarr;
                                </button>
                            </div>
                        </form>
                    )}

                    {step === 2 && (
                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            setIsProcessing(true);

                            // Simulate Stripe processing delay
                            await new Promise(r => setTimeout(r, 2000));

                            // Create Order
                            try {
                                const response = await fetch('http://localhost:3002/api/orders', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                        userId: JSON.parse(localStorage.getItem('user'))?.id || null,
                                        items: cart,
                                        total: total,
                                        shippingAddress: {
                                            email: formData.email,
                                            firstName: formData.firstName,
                                            lastName: formData.lastName,
                                            address: formData.address,
                                            city: formData.city,
                                            zipCode: formData.zip
                                        }
                                    })
                                });

                                if (response.ok) {
                                    setStep(3);
                                }
                            } catch (err) {
                                alert("Failed to process order");
                            } finally {
                                setIsProcessing(false);
                            }
                        }} style={{ animation: 'fadeIn 0.5s ease' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '10px' }}>Paiement Sécurisé</h2>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '30px', color: '#666', fontSize: '0.9rem' }}>
                                <span style={{ width: '10px', height: '10px', background: '#4CAF50', borderRadius: '50%' }}></span>
                                Connexion chiffrée SSL
                            </div>

                            {/* Stripe Element Simulation */}
                            <div style={{
                                background: 'white', // Stripe elements are usually light or distinct
                                padding: '20px',
                                borderRadius: '6px',
                                marginBottom: '20px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                            }}>
                                <div style={{ fontSize: '0.9rem', fontWeight: '500', color: '#333', marginBottom: '12px' }}>Informations de carte</div>

                                <div style={{
                                    border: '1px solid #e6e6e6',
                                    borderRadius: '5px',
                                    padding: '12px',
                                    display: 'flex',
                                    gap: '10px',
                                    color: '#333',
                                    background: '#fff'
                                }}>
                                    <span style={{ color: '#888' }}>💳</span>
                                    <input
                                        type="text"
                                        placeholder="4242 4242 4242 4242"
                                        style={{ border: 'none', outline: 'none', flex: 1, fontSize: '1rem' }}
                                        value={formData.cardNumber}
                                        onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                                    />
                                    <input
                                        type="text"
                                        placeholder="MM / AA"
                                        style={{ border: 'none', outline: 'none', width: '70px', borderLeft: '1px solid #eee', paddingLeft: '10px' }}
                                        maxLength="5"
                                        value={formData.expiry}
                                        onChange={(e) => setFormData({ ...formData, expiry: e.target.value })}
                                    />
                                    <input
                                        type="text"
                                        placeholder="CVC"
                                        style={{ border: 'none', outline: 'none', width: '50px', borderLeft: '1px solid #eee', paddingLeft: '10px' }}
                                        maxLength="3"
                                        value={formData.cvc}
                                        onChange={(e) => setFormData({ ...formData, cvc: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '20px' }}>
                                <button type="button" onClick={() => setStep(1)} className="btn btn-outline" style={{ flex: 1, padding: '15px' }} disabled={isProcessing}>&larr; Retour</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 2, padding: '15px', fontSize: '1rem', background: '#5469d4', borderColor: '#5469d4', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }} disabled={isProcessing}>
                                    {isProcessing ? (
                                        <>
                                            <span style={{ width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite', display: 'block' }}></span>
                                            Traitement...
                                        </>
                                    ) : (
                                        `Payer ${total.toFixed(2)} €`
                                    )}
                                </button>
                            </div>

                        </form>
                    )}

                    {step === 3 && (
                        <div style={{ textAlign: 'center', padding: '60px 0', animation: 'fadeIn 0.5s ease' }}>
                            <div style={{ width: '80px', height: '80px', background: 'rgba(76, 175, 80, 0.1)', borderRadius: '50%', color: '#4CAF50', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', margin: '0 auto 30px', border: '1px solid #4CAF50' }}>
                                ✓
                            </div>
                            <h2 style={{ fontSize: '2.5rem', marginBottom: '20px' }}>Merci, {formData.firstName} !</h2>
                            <p style={{ color: '#888', fontSize: '1.2rem', maxWidth: '400px', margin: '0 auto 40px' }}>
                                Votre commande a été confirmée et sera expédiée prochainement à <strong>{formData.city}</strong>.
                            </p>
                            <button onClick={() => window.location.href = '/account'} className="btn btn-primary" style={{ padding: '15px 40px' }}>Voir ma commande</button>
                        </div>
                    )}
                </div>

                {/* Right Column: Order Summary */}
                <div style={{ position: 'sticky', top: '100px', height: 'fit-content' }}>
                    <div style={{ background: '#111', borderRadius: '16px', padding: '30px', border: '1px solid #222' }}>
                        <h3 style={{ borderBottom: '1px solid #333', paddingBottom: '20px', marginBottom: '20px' }}>Récapitulatif</h3>

                        <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '20px', paddingRight: '10px' }} className="custom-scrollbar">
                            {cart.map(item => (
                                <div key={item.id} style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                                    <div style={{ width: '50px', height: '50px', background: '#222', borderRadius: '8px', flexShrink: 0 }}></div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '0.9rem', marginBottom: '4px' }}>{item.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: '#888' }}>x{item.quantity} · {item.price.toFixed(2)} €</div>
                                    </div>
                                    <div style={{ fontWeight: 'bold' }}>{(item.price * item.quantity).toFixed(2)} €</div>
                                </div>
                            ))}
                        </div>

                        <div style={{ borderTop: '1px solid #333', paddingTop: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#888' }}>
                                <span>Sous-total</span>
                                <span>{cartTotal.toFixed(2)} €</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#888' }}>
                                <span>TVA (20%)</span>
                                <span>{tax.toFixed(2)} €</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#888' }}>
                                <span>Livraison</span>
                                <span>Gratuite</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', fontSize: '1.4rem', fontWeight: 'bold', color: 'white' }}>
                                <span>Total</span>
                                <span>{total.toFixed(2)} €</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <style jsx global>{`
                .label {
                    display: block;
                    margin-bottom: 8px;
                    font-size: 0.9rem;
                    color: #aaa;
                    margin-left: 4px;
                }
                .input-field {
                    width: 100%;
                    padding: 14px 16px;
                    background: #111;
                    border: 1px solid #333;
                    border-radius: 8px;
                    color: white;
                    font-size: 1rem;
                    transition: border-color 0.2s, box-shadow 0.2s;
                }
                .input-field:focus {
                    outline: none;
                    border-color: var(--color-accent);
                    box-shadow: 0 0 0 3px rgba(255,255,255,0.1);
                    background: #151515;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes spin { 
                    to { transform: rotate(360deg); } 
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #111; 
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #333; 
                    border-radius: 3px;
                }
            `}</style>
        </div>
    );
}
