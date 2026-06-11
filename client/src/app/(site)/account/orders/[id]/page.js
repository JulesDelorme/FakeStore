'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { fetchAPI } from '@/lib/api';
import Link from 'next/link';

export default function OrderPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const params = useParams();
    const [order, setOrder] = useState(null);
    const [cancelling, setCancelling] = useState(false);

    const handleCancel = async () => {
        if (!confirm('Annuler cette commande ? Cette action est irréversible.')) return;
        setCancelling(true);
        try {
            await fetchAPI(`/orders/${params.id}/cancel`, { method: 'POST' });
            setOrder(o => ({ ...o, status: 'Cancelled' }));
        } catch (err) {
            alert(err.message || 'Impossible d\'annuler cette commande.');
        } finally {
            setCancelling(false);
        }
    };

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        } else if (user && params.id) {
            fetchAPI(`/orders/${params.id}`)
                .then(data => {
                    if (data.error) throw new Error(data.error);
                    setOrder(data);
                })
                .catch(err => {
                    console.error(err);
                    router.push('/account');
                });
        }
    }, [user, loading, params.id, router]);

    if (!order) return <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>Chargement...</div>;

    return (
        <div className="container" style={{ padding: '80px 0', maxWidth: '800px' }}>
            <Link href="/account" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>&larr; Retour à mon compte</Link>

            <div className="card" style={{ marginTop: '20px', padding: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px', borderBottom: '1px solid var(--color-border)', paddingBottom: '20px' }}>
                    <div>
                        <h1 style={{ fontSize: '1.8rem', marginBottom: '10px' }}>Commande #{order.id}</h1>
                        <p style={{ color: 'var(--color-text-secondary)' }}>Date : {new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
                        <p style={{ color: 'var(--color-text-secondary)' }}>Statut : <span style={{ color: 'var(--color-primary)' }}>{order.status}</span></p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>ALTHEA.SYSTEMS</div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>12 Avenue de la Médecine</p>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>75015 Paris</p>
                    </div>
                </div>

                {/* Delivery Tracker */}
                <div style={{ marginBottom: '50px', padding: '20px', background: 'var(--color-bg-secondary)', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
                    <h3 style={{ marginBottom: '30px', fontSize: '1.1rem' }}>Suivi de livraison</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                        <div style={{
                            position: 'absolute',
                            top: '15px',
                            left: '10%',
                            right: '10%',
                            height: '2px',
                            background: 'var(--color-border)',
                            zIndex: 0
                        }}>
                            <div style={{
                                height: '100%',
                                width: order.status === 'Processing' ? '33%' : (order.status === 'Shipped' ? '66%' : (order.status === 'Delivered' ? '100%' : '0%')),
                                background: 'var(--color-primary)',
                                transition: 'width 0.5s ease'
                            }}></div>
                        </div>

                        {['Validée', 'En Préparation', 'Expédiée', 'Livrée'].map((step, index) => {
                            const isCompleted = index <= (order.status === 'Processing' ? 1 : (order.status === 'Shipped' ? 2 : (order.status === 'Delivered' ? 3 : 0)));
                            return (
                                <div key={index} style={{ zIndex: 1, textAlign: 'center', flex: 1 }}>
                                    <div style={{
                                        width: '30px',
                                        height: '30px',
                                        borderRadius: '50%',
                                        background: isCompleted ? 'var(--color-primary)' : 'var(--color-bg-tertiary)',
                                        color: isCompleted ? 'var(--color-bg-primary)' : 'var(--color-text-muted)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        margin: '0 auto 10px',
                                        fontWeight: 'bold',
                                        fontSize: '0.8rem',
                                        border: isCompleted ? 'none' : '2px solid var(--color-border)'
                                    }}>
                                        {index + 1}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: isCompleted ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}>{step}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <h3>Articles</h3>
                <div style={{ marginTop: '20px', display: 'grid', gap: '15px' }}>
                    {order.items.map((item, idx) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '10px' }}>
                            <div>
                                <div style={{ fontWeight: 'bold' }}>{item.name}</div>
                                <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Quantité: {item.quantity}</div>
                            </div>
                            <div>{(item.price * item.quantity).toFixed(2)} €</div>
                        </div>
                    ))}
                </div>

                <div style={{ marginTop: '30px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifySelf: 'flex-end', width: '200px', justifyContent: 'space-between', marginLeft: 'auto' }}>
                        <span>Total :</span>
                        <span style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{order.total.toFixed(2)} €</span>
                    </div>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginTop: '10px' }}>TVA incluse</p>
                </div>

                <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid var(--color-border)' }}>
                    <h4>Adresse de Livraison</h4>
                    <p style={{ color: 'var(--color-text-secondary)', marginTop: '10px' }}>
                        {order.shippingAddress.firstName} {order.shippingAddress.lastName}<br />
                        {order.shippingAddress.address}<br />
                        {order.shippingAddress.zipCode} {order.shippingAddress.city}
                    </p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '40px', flexWrap: 'wrap' }}>
                {order.status === 'Processing' && (
                    <button
                        onClick={handleCancel}
                        disabled={cancelling}
                        style={{ padding: '12px 24px', background: 'none', border: '1px solid rgba(244,67,54,0.4)', borderRadius: '8px', color: '#f66', cursor: 'pointer' }}
                    >
                        {cancelling ? 'Annulation...' : 'Annuler la commande'}
                    </button>
                )}
                <button className="btn btn-outline" onClick={() => window.print()}>Imprimer le reçu</button>
                <a
                    href={`/api/orders/${params.id}/invoice`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                    onClick={e => {
                        e.preventDefault();
                        fetch(`/api/orders/${params.id}/invoice`, {
                            credentials: 'include',
                        })
                            .then(r => {
                                if (!r.ok) throw new Error(r.status === 403 ? 'Accès refusé.' : 'Impossible de télécharger la facture.');
                                return r.blob();
                            })
                            .then(blob => {
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `facture-${params.id}.pdf`;
                                a.click();
                                URL.revokeObjectURL(url);
                            })
                            .catch(err => alert(err.message));
                    }}
                >
                    Télécharger la facture PDF
                </a>
            </div>
        </div>
    );
}
