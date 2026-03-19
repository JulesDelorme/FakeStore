'use client';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useState } from 'react';
import UpsellModal from '@/components/UpsellModal';

export default function CartPage() {
    const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
    const [showUpsell, setShowUpsell] = useState(false);
    const tax = cartTotal * 0.2;
    const total = cartTotal + tax;

    if (cart.length === 0) {
        return (
            <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
                <h2>Votre panier est vide</h2>
                <Link href="/shop" className="btn btn-primary" style={{ marginTop: '20px' }}>Voir le catalogue</Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '40px 0' }}>
            <h2>Votre Panier</h2>

            <div style={{ display: 'flex', gap: '40px', marginTop: '20px', flexDirection: 'column' }}> {/* Mobile friendly column start, usually row */}
                <div style={{ flex: 1 }}>
                    {cart.map(item => (
                        <div key={item.id} className="card" style={{ marginBottom: '20px', display: 'flex', gap: '20px', alignItems: 'center' }}>
                            <div style={{ width: '80px', height: '80px', background: '#222', flexShrink: 0 }}></div>
                            <div style={{ flex: 1 }}>
                                <h3>{item.name}</h3>
                                <p style={{ color: 'var(--color-text-secondary)' }}>{item.price.toFixed(2)} €</p>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <input
                                    type="number"
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                                    style={{ width: '60px', padding: '8px', background: '#333', border: 'none', color: 'white' }}
                                />
                                <button onClick={() => removeFromCart(item.id)} className="btn btn-outline btn-remove" style={{ padding: '8px' }}>&times;</button>
                            </div>
                        </div>
                    ))}
                </div>

                <aside style={{ width: '100%', maxWidth: '400px', alignSelf: 'flex-end' }}>
                    <div className="card">
                        <h3>Récapitulatif</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', margin: '10px 0' }}>
                            <span>Sous-total</span>
                            <span>{cartTotal.toFixed(2)} €</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', margin: '10px 0' }}>
                            <span>TVA (20%)</span>
                            <span>{tax.toFixed(2)} €</span>
                        </div>
                        <hr style={{ borderColor: 'var(--color-border)', margin: '10px 0' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem' }}>
                            <span>Total</span>
                            <span>{total.toFixed(2)} €</span>
                        </div>

                        <button
                            onClick={() => setShowUpsell(true)}
                            className="btn btn-primary"
                            style={{ width: '100%', marginTop: '20px', textAlign: 'center' }}
                        >
                            Passer la commande
                        </button>
                    </div>
                </aside>
            </div>

            {showUpsell && (
                <UpsellModal
                    onClose={() => setShowUpsell(false)}
                    onProceed={() => window.location.href = '/checkout'}
                />
            )}
            <style jsx>{`
                .btn-remove:hover {
                    background-color: #ff4444 !important;
                    border-color: #ff4444 !important;
                    color: white !important;
                }
            `}</style>
        </div>
    );
}
