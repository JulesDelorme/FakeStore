'use client';
import { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardNumberElement, CardExpiryElement, CardCvcElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Load Stripe outside of components to avoid re-creating on every render
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

// Stripe Elements styling to match the dark theme
const CARD_ELEMENT_STYLE = {
    style: {
        base: {
            color: '#ffffff',
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
            fontSize: '16px',
            '::placeholder': {
                color: '#666',
            },
            iconColor: '#888',
        },
        invalid: {
            color: '#ff4444',
            iconColor: '#ff4444',
        },
    },
};

// ─── Payment Form (uses Stripe hooks, must be inside <Elements>) ───
function PaymentForm({ formData, total, cart, setStep, setFormData }) {
    const stripe = useStripe();
    const elements = useElements();
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentError, setPaymentError] = useState(null);
    const [cardErrors, setCardErrors] = useState({ number: null, expiry: null, cvc: null });

    const handleCardChange = (field) => (event) => {
        setCardErrors(prev => ({ ...prev, [field]: event.error ? event.error.message : null }));
        if (paymentError) setPaymentError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements) return;

        setIsProcessing(true);
        setPaymentError(null);

        try {
            // 1. Create a PaymentIntent on the server
            const response = await fetch('http://localhost:3002/api/payment/create-payment-intent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: total }),
            });

            const responseData = await response.json();

            if (!response.ok) {
                const detail = responseData.hint || responseData.details || responseData.error || 'Erreur serveur';
                throw new Error(detail);
            }

            const { clientSecret } = responseData;

            // 2. Confirm the payment with Stripe
            const cardNumberElement = elements.getElement(CardNumberElement);

            const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: cardNumberElement,
                    billing_details: {
                        name: `${formData.firstName} ${formData.lastName}`,
                        email: formData.email,
                        address: {
                            line1: formData.address,
                            city: formData.city,
                            postal_code: formData.zip,
                            country: 'FR',
                        },
                    },
                },
            });

            if (error) {
                setPaymentError(error.message);
                setIsProcessing(false);
                return;
            }

            if (paymentIntent.status === 'succeeded') {
                // 3. Create the order in our backend
                const orderRes = await fetch('http://localhost:3002/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId: JSON.parse(localStorage.getItem('user'))?.id || null,
                        items: cart,
                        total: total,
                        stripePaymentId: paymentIntent.id,
                        shippingAddress: {
                            email: formData.email,
                            firstName: formData.firstName,
                            lastName: formData.lastName,
                            address: formData.address,
                            city: formData.city,
                            zipCode: formData.zip,
                        },
                    }),
                });

                if (orderRes.ok) {
                    setStep(3);
                } else {
                    setPaymentError('Le paiement a été accepté mais la commande n\'a pas pu être créée. Contactez le support.');
                }
            }
        } catch (err) {
            setPaymentError(err.message || 'Une erreur est survenue lors du paiement');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ animation: 'fadeIn 0.5s ease' }}>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '10px' }}>Paiement Sécurisé</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '30px', color: '#666', fontSize: '0.9rem' }}>
                <span style={{ width: '10px', height: '10px', background: '#4CAF50', borderRadius: '50%' }}></span>
                Connexion chiffrée SSL — Propulsé par Stripe
            </div>

            {/* Stripe Card Elements */}
            <div style={{
                background: '#0a0a0a',
                padding: '24px',
                borderRadius: '12px',
                marginBottom: '20px',
                border: '1px solid #222',
            }}>
                {/* Card Number */}
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: '#888', letterSpacing: '0.03em' }}>
                        Numéro de carte
                    </label>
                    <div style={{
                        background: '#111',
                        border: `1px solid ${cardErrors.number ? '#ff4444' : '#333'}`,
                        borderRadius: '8px',
                        padding: '14px 16px',
                        transition: 'border-color 0.2s',
                    }}>
                        <CardNumberElement
                            options={{ ...CARD_ELEMENT_STYLE, showIcon: true }}
                            onChange={handleCardChange('number')}
                        />
                    </div>
                    {cardErrors.number && (
                        <p style={{ color: '#ff4444', fontSize: '0.8rem', marginTop: '6px', marginLeft: '4px' }}>{cardErrors.number}</p>
                    )}
                </div>

                {/* Expiry + CVC side by side */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: '#888', letterSpacing: '0.03em' }}>
                            Date d&apos;expiration
                        </label>
                        <div style={{
                            background: '#111',
                            border: `1px solid ${cardErrors.expiry ? '#ff4444' : '#333'}`,
                            borderRadius: '8px',
                            padding: '14px 16px',
                            transition: 'border-color 0.2s',
                        }}>
                            <CardExpiryElement
                                options={CARD_ELEMENT_STYLE}
                                onChange={handleCardChange('expiry')}
                            />
                        </div>
                        {cardErrors.expiry && (
                            <p style={{ color: '#ff4444', fontSize: '0.8rem', marginTop: '6px', marginLeft: '4px' }}>{cardErrors.expiry}</p>
                        )}
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: '#888', letterSpacing: '0.03em' }}>
                            CVC
                        </label>
                        <div style={{
                            background: '#111',
                            border: `1px solid ${cardErrors.cvc ? '#ff4444' : '#333'}`,
                            borderRadius: '8px',
                            padding: '14px 16px',
                            transition: 'border-color 0.2s',
                        }}>
                            <CardCvcElement
                                options={CARD_ELEMENT_STYLE}
                                onChange={handleCardChange('cvc')}
                            />
                        </div>
                        {cardErrors.cvc && (
                            <p style={{ color: '#ff4444', fontSize: '0.8rem', marginTop: '6px', marginLeft: '4px' }}>{cardErrors.cvc}</p>
                        )}
                    </div>
                </div>

                {/* Test card hint */}
                <div style={{
                    marginTop: '16px',
                    padding: '10px 14px',
                    background: 'rgba(84, 105, 212, 0.08)',
                    borderRadius: '8px',
                    border: '1px solid rgba(84, 105, 212, 0.2)',
                    fontSize: '0.8rem',
                    color: '#8899dd',
                    lineHeight: '1.5',
                }}>
                    💡 <strong>Mode test</strong> — Utilisez <code style={{ background: 'rgba(84, 105, 212, 0.15)', padding: '2px 6px', borderRadius: '4px' }}>4242 4242 4242 4242</code> avec une date future et un CVC quelconque.
                </div>
            </div>

            {/* Error message */}
            {paymentError && (
                <div style={{
                    padding: '14px 18px',
                    background: 'rgba(255, 68, 68, 0.08)',
                    border: '1px solid rgba(255, 68, 68, 0.3)',
                    borderRadius: '10px',
                    color: '#ff6666',
                    fontSize: '0.9rem',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                }}>
                    <span style={{ fontSize: '1.2rem' }}>⚠️</span>
                    {paymentError}
                </div>
            )}

            <div style={{ display: 'flex', gap: '20px' }}>
                <button type="button" onClick={() => setStep(1)} className="btn btn-outline" style={{ flex: 1, padding: '15px' }} disabled={isProcessing}>&larr; Retour</button>
                <button
                    type="submit"
                    className="btn btn-primary"
                    style={{
                        flex: 2,
                        padding: '15px',
                        fontSize: '1rem',
                        background: isProcessing ? '#3a4a9e' : '#5469d4',
                        borderColor: '#5469d4',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '10px',
                        cursor: isProcessing ? 'not-allowed' : 'pointer',
                    }}
                    disabled={isProcessing || !stripe}
                >
                    {isProcessing ? (
                        <>
                            <span style={{ width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite', display: 'block' }}></span>
                            Traitement en cours...
                        </>
                    ) : (
                        `Payer ${total.toFixed(2)} €`
                    )}
                </button>
            </div>
        </form>
    );
}


// ─── Main Checkout Page ───
export default function CheckoutPage() {
    const { cart, cartTotal } = useCart();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        email: '', firstName: '', lastName: '', address: '', city: '', zip: '', country: 'France',
    });

    const tax = cartTotal * 0.2;
    const total = cartTotal + tax;

    const handleChange = (e) => {
        const { name, value } = e.target;

        // Block non-numeric input for zip code
        if (name === 'zip') {
            const numericOnly = value.replace(/[^0-9]/g, '');
            setFormData({ ...formData, [name]: numericOnly });
            return;
        }

        // Block numbers and special characters for name and city fields
        // Allows letters (including accented: é, è, ê, ë, à, ç, etc.), spaces, hyphens, and apostrophes
        if (name === 'firstName' || name === 'lastName' || name === 'city') {
            const lettersOnly = value.replace(/[^a-zA-ZÀ-ÿ\s'-]/g, '');
            setFormData({ ...formData, [name]: lettersOnly });
            return;
        }

        setFormData({ ...formData, [name]: value });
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
                                    <input
                                        required
                                        name="zip"
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        placeholder="75001"
                                        className="input-field"
                                        maxLength="5"
                                        value={formData.zip}
                                        onChange={handleChange}
                                    />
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
                        <Elements stripe={stripePromise} options={{
                            appearance: {
                                theme: 'night',
                                variables: {
                                    colorPrimary: '#5469d4',
                                    colorBackground: '#111',
                                    colorText: '#ffffff',
                                    colorDanger: '#ff4444',
                                    fontFamily: 'Inter, system-ui, sans-serif',
                                    borderRadius: '8px',
                                },
                            },
                        }}>
                            <PaymentForm
                                formData={formData}
                                total={total}
                                cart={cart}
                                setStep={setStep}
                                setFormData={setFormData}
                            />
                        </Elements>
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
