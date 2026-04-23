'use client';
import { useEffect, useState } from 'react';
import { fetchAPI } from '@/lib/api';
import AdminGuard from '@/components/AdminGuard';

export default function AdminDashboard() {
    return (
        <AdminGuard>
            <DashboardContent />
        </AdminGuard>
    );
}

function DashboardContent() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [data, setData] = useState({ stats: null, orders: [], messages: [], logs: [], items: [] });
    const [loading, setLoading] = useState(true);

    const refreshData = async () => {
        setLoading(true);
        try {
            const [dashboard, orders, messages, errors, items] = await Promise.all([
                fetchAPI('/admin/dashboard'),
                fetchAPI('/admin/orders'),
                fetchAPI('/admin/messages'),
                fetchAPI('/admin/errors'),
                fetchAPI('/admin/items'),
            ]);
            setData({
                stats: dashboard.stats,
                orders: orders.orders || orders,
                messages,
                logs: errors,
                items
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshData();
        const interval = setInterval(refreshData, 10000); // Live update
        return () => clearInterval(interval);
    }, []);

    const updateOrderStatus = async (id, newStatus) => {
        await fetchAPI(`/admin/orders/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status: newStatus })
        });
        refreshData();
    };

    if (loading && !data.stats) return <div style={{ padding: '40px', textAlign: 'center' }}>Chargement...</div>;

    return (
        <div className="container" style={{ padding: '40px 0', minHeight: '80vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '2rem' }}>Administration</h1>
                <div style={{ color: '#888' }}>Live Updates Active</div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '20px', marginBottom: '40px', borderBottom: '1px solid #333' }}>
                {['dashboard', 'orders', 'messages', 'logs'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: '10px 20px',
                            color: activeTab === tab ? 'var(--color-primary)' : '#888',
                            borderBottom: activeTab === tab ? '2px solid var(--color-primary)' : 'none',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            textTransform: 'capitalize'
                        }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Dashboard View */}
            {activeTab === 'dashboard' && data.stats && (
                <div style={{ animation: 'fadeIn 0.5s' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
                        <div className="card">
                            <h3>Ventes Totales</h3>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{data.stats.sales.toFixed(2)} €</div>
                        </div>
                        <div className="card">
                            <h3>Commandes</h3>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{data.stats.orders}</div>
                        </div>
                        <div className="card">
                            <h3>Produits Vendus</h3>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{data.stats.products}</div>
                        </div>
                    </div>

                    <h3>Ventes par Produit</h3>
                    <div className="card" style={{ marginTop: '20px', overflowX: 'auto' }}>
                        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid #333' }}>
                                    <th style={{ padding: '10px' }}>Produit</th>
                                    <th style={{ padding: '10px' }}>Quantité</th>
                                    <th style={{ padding: '10px' }}>CA</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.items.slice(0, 5).map((item, idx) => (
                                    <tr key={idx} style={{ borderBottom: '1px solid #222' }}>
                                        <td style={{ padding: '10px' }}>{item.name}</td>
                                        <td style={{ padding: '10px' }}>{item.quantity}</td>
                                        <td style={{ padding: '10px' }}>{item.revenue.toFixed(2)} €</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Orders View */}
            {activeTab === 'orders' && (
                <div style={{ animation: 'fadeIn 0.5s' }}>
                    <div className="card" style={{ padding: '0' }}>
                        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                            <thead style={{ background: '#222' }}>
                                <tr>
                                    <th style={{ padding: '15px' }}>ID</th>
                                    <th style={{ padding: '15px' }}>Client</th>
                                    <th style={{ padding: '15px' }}>Date</th>
                                    <th style={{ padding: '15px' }}>Total</th>
                                    <th style={{ padding: '15px' }}>Statut</th>
                                    <th style={{ padding: '15px' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.orders.map(order => (
                                    <tr key={order.id} style={{ borderBottom: '1px solid #222' }}>
                                        <td style={{ padding: '15px' }}>#{order.id}</td>
                                        <td style={{ padding: '15px' }}>{order.shippingAddress?.firstName} {order.shippingAddress?.lastName}</td>
                                        <td style={{ padding: '15px' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                                        <td style={{ padding: '15px' }}>{order.total.toFixed(2)} €</td>
                                        <td style={{ padding: '15px' }}>
                                            <span style={{
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                background: order.status === 'Delivered' ? '#4CAF50' : '#FF9800',
                                                color: 'white',
                                                fontSize: '0.8rem'
                                            }}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '15px' }}>
                                            <select
                                                value={order.status}
                                                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                                                style={{ background: '#111', color: 'white', border: '1px solid #333', padding: '5px' }}
                                            >
                                                <option value="Processing">Processing</option>
                                                <option value="Preparation">Preparation</option>
                                                <option value="Shipped">Shipped</option>
                                                <option value="Delivered">Delivered</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Messages View */}
            {activeTab === 'messages' && (
                <div style={{ display: 'grid', gap: '20px', animation: 'fadeIn 0.5s' }}>
                    {data.messages.map(msg => (
                        <div key={msg.id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                <strong>{msg.subject}</strong>
                                <span style={{ color: '#888', fontSize: '0.8rem' }}>{new Date(msg.timestamp).toLocaleString()}</span>
                            </div>
                            <div style={{ color: '#ccc', marginBottom: '10px' }}>De: {msg.email}</div>
                            <p style={{ background: '#222', padding: '15px', borderRadius: '8px' }}>{msg.message}</p>
                        </div>
                    ))}
                    {data.messages.length === 0 && <p>Aucun message.</p>}
                </div>
            )}

            {/* Logs View */}
            {activeTab === 'logs' && (
                <div style={{ animation: 'fadeIn 0.5s' }}>
                    {data.logs.map(log => (
                        <div key={log.id} style={{
                            background: '#2a0a0a',
                            border: '1px solid #ff4444',
                            padding: '15px',
                            borderRadius: '8px',
                            marginBottom: '10px',
                            fontFamily: 'monospace'
                        }}>
                            <div style={{ color: '#ff4444', fontWeight: 'bold' }}>{log.message}</div>
                            <div style={{ color: '#888', fontSize: '0.8rem', marginTop: '5px' }}>{new Date(log.timestamp).toLocaleString()}</div>
                            {log.stack && <pre style={{ marginTop: '10px', fontSize: '0.8rem', overflowX: 'auto', color: '#ccc' }}>{log.stack}</pre>}
                        </div>
                    ))}
                    {data.logs.length === 0 && <p>Aucune erreur système.</p>}
                </div>
            )}

            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
