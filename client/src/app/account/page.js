'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { fetchAPI } from '@/lib/api';
import Link from 'next/link';

export default function AccountPage() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        } else if (user) {
            // Fetch orders
            fetchAPI(`/orders/user/${user.id}`)
                .then(setOrders)
                .catch(console.error);
        }
    }, [user, loading, router]);

    if (loading || !user) return <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>Chargement...</div>;

    return (
        <div className="container" style={{ padding: '80px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <h1>Mon Compte</h1>
                <button onClick={logout} className="btn btn-outline" style={{ borderColor: 'red', color: 'red' }}>Déconnexion</button>
            </div>

            <div style={{ display: 'grid', gap: '40px' }}>
                {/* Profile Card */}
                <div className="card">
                    <h3>Mes Informations</h3>
                    <p style={{ color: '#aaa', marginTop: '10px' }}>Nom: <span style={{ color: 'white' }}>{user.name}</span></p>
                    <p style={{ color: '#aaa' }}>Email: <span style={{ color: 'white' }}>{user.email}</span></p>
                </div>

                {/* Orders List */}
                <div>
                    <h3>Mes Commandes ({orders.length})</h3>
                    {orders.length === 0 ? (
                        <p style={{ color: '#888', marginTop: '20px' }}>Aucune commande pour le moment.</p>
                    ) : (
                        <div style={{ display: 'grid', gap: '15px', marginTop: '20px' }}>
                            {orders.map(order => (
                                <Link href={`/account/orders/${order.id}`} key={order.id} style={{ textDecoration: 'none' }}>
                                    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'transform 0.2s' }}>
                                        <div>
                                            <div style={{ fontWeight: 'bold' }}>Commande #{order.id}</div>
                                            <div style={{ color: '#888', fontSize: '0.9rem' }}>{new Date(order.createdAt).toLocaleDateString()}</div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>{order.total.toFixed(2)} €</div>
                                            <div style={{ fontSize: '0.8rem', color: '#aaa' }}>{order.status}</div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
