'use client';
import { useEffect, useState, useRef } from 'react';
import { fetchAPI } from '@/lib/api';
import AdminGuard from '@/components/AdminGuard';

export default function AdminDashboard() {
    return (
        <AdminGuard>
            <DashboardContent />
        </AdminGuard>
    );
}

// ── Simple SVG Bar Chart ────────────────────────────────────────────────────
function BarChart({ data, xKey, yKey, color = '#4CAF50', label = '' }) {
    if (!data || data.length === 0) return <div style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '20px' }}>Aucune donnée</div>;
    const max = Math.max(...data.map(d => d[yKey] || 0)) || 1;
    const width = 540;
    const height = 180;
    const barW = Math.floor((width - 40) / data.length) - 4;

    return (
        <svg viewBox={`0 0 ${width} ${height + 40}`} style={{ width: '100%', overflow: 'visible' }}>
            {data.map((d, i) => {
                const barH = Math.max(2, ((d[yKey] || 0) / max) * height);
                const x = 20 + i * (barW + 4);
                const y = height - barH;
                return (
                    <g key={i}>
                        <rect x={x} y={y} width={barW} height={barH} fill={color} rx={3} opacity={0.85} />
                        <text x={x + barW / 2} y={height + 14} textAnchor="middle" fontSize="9" fill="#888">
                            {String(d[xKey]).slice(5)}
                        </text>
                        {barH > 20 && (
                            <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize="8" fill="#ccc">
                                {d[yKey] > 999 ? `${(d[yKey] / 1000).toFixed(1)}k` : Math.round(d[yKey])}
                            </text>
                        )}
                    </g>
                );
            })}
        </svg>
    );
}

// ── Simple SVG Pie Chart ────────────────────────────────────────────────────
function PieChart({ data, labelKey, valueKey }) {
    const COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#F44336', '#00BCD4'];
    if (!data || data.length === 0) return <div style={{ color: 'var(--color-text-muted)', textAlign: 'center' }}>Aucune donnée</div>;

    const total = data.reduce((s, d) => s + (d[valueKey] || 0), 0) || 1;
    let cumAngle = -Math.PI / 2;
    const cx = 100, cy = 100, r = 80;

    const slices = data.map((d, i) => {
        const angle = (d[valueKey] / total) * 2 * Math.PI;
        const x1 = cx + r * Math.cos(cumAngle);
        const y1 = cy + r * Math.sin(cumAngle);
        cumAngle += angle;
        const x2 = cx + r * Math.cos(cumAngle);
        const y2 = cy + r * Math.sin(cumAngle);
        const large = angle > Math.PI ? 1 : 0;
        return { d: `M${cx},${cy} L${x1},${y1} A${r},${r},0,${large},1,${x2},${y2}Z`, color: COLORS[i % COLORS.length], label: d[labelKey], pct: Math.round((d[valueKey] / total) * 100) };
    });

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <svg viewBox="0 0 200 200" style={{ width: '160px', flexShrink: 0 }}>
                {slices.map((s, i) => <path key={i} d={s.d} fill={s.color} stroke="#111" strokeWidth={1.5} />)}
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {slices.map((s, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: s.color, flexShrink: 0 }} />
                        <span style={{ color: 'var(--color-text-secondary)' }}>{s.label}</span>
                        <span style={{ color: 'var(--color-text-secondary)' }}>{s.pct}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── Product Modal ───────────────────────────────────────────────────────────
function ProductModal({ product, onClose, onSave }) {
    const [form, setForm] = useState(product || { name: '', description: '', price: '', stock: '', category: 'Mobilier', image: '', priority: 0 });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const CATEGORIES = ['Mobilier', 'Diagnostic', 'Hygiène', 'Urgence', 'Autre'];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            const method = product ? 'PUT' : 'POST';
            const url = product ? `/admin/products/${product.id}` : '/admin/products';
            const saved = await fetchAPI(url, { method, body: JSON.stringify(form) });
            onSave(saved);
        } catch (err) {
            setError(err.message || 'Erreur lors de la sauvegarde');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={onClose}>
            <div style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '32px', width: '100%', maxWidth: '540px', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                <h2 style={{ marginBottom: '24px' }}>{product ? 'Modifier le produit' : 'Nouveau produit'}</h2>
                {error && <div style={{ background: 'rgba(255,68,68,0.1)', border: '1px solid #f44', color: '#f66', padding: '10px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}>{error}</div>}
                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
                    {[['Nom', 'name', 'text', true], ['Description', 'description', 'text', true], ['Image URL', 'image', 'text', false]].map(([lbl, field, type, req]) => (
                        <div key={field}>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{lbl}</label>
                            <input required={req} type={type} value={form[field] || ''} onChange={e => setForm({ ...form, [field]: e.target.value })}
                                style={{ width: '100%', padding: '10px 12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', borderRadius: '6px', color: 'white', fontSize: '0.95rem', boxSizing: 'border-box' }} />
                        </div>
                    ))}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Prix (€)</label>
                            <input required type="number" step="0.01" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                                style={{ width: '100%', padding: '10px 12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', borderRadius: '6px', color: 'white', fontSize: '0.95rem', boxSizing: 'border-box' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Stock</label>
                            <input required type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })}
                                style={{ width: '100%', padding: '10px 12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', borderRadius: '6px', color: 'white', fontSize: '0.95rem', boxSizing: 'border-box' }} />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Catégorie</label>
                            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                                style={{ width: '100%', padding: '10px 12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', borderRadius: '6px', color: 'white', fontSize: '0.95rem' }}>
                                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Priorité</label>
                            <input type="number" min="0" max="10" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}
                                style={{ width: '100%', padding: '10px 12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', borderRadius: '6px', color: 'white', fontSize: '0.95rem', boxSizing: 'border-box' }} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                        <button type="button" onClick={onClose} style={{ flex: 1, padding: '12px', background: 'none', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>Annuler</button>
                        <button type="submit" disabled={saving} style={{ flex: 2, padding: '12px', background: saving ? '#333' : '#4CAF50', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>
                            {saving ? 'Sauvegarde...' : 'Sauvegarder'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ── Carousel Modal ─────────────────────────────────────────────────────────
function CarouselModal({ slide, onClose, onSave }) {
    const [form, setForm] = useState(slide || { title: '', subtitle: '', image: '', link: '/shop', active: true, position: 0 });
    const [saving, setSaving] = useState(false);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        await onSave(slide, form);
        setSaving(false);
    };
    const inputStyle = { width: '100%', padding: '10px 12px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', borderRadius: '6px', color: 'white', fontSize: '0.95rem', boxSizing: 'border-box' };
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={onClose}>
            <div style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '32px', width: '100%', maxWidth: '480px' }} onClick={e => e.stopPropagation()}>
                <h2 style={{ marginBottom: '24px' }}>{slide ? 'Modifier la slide' : 'Nouvelle slide'}</h2>
                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '14px' }}>
                    {[['Titre *', 'title', true], ['Sous-titre', 'subtitle', false], ['Image URL', 'image', false], ['Lien (ex: /shop)', 'link', false]].map(([lbl, field, req]) => (
                        <div key={field}>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{lbl}</label>
                            <input required={req} value={form[field] || ''} onChange={e => setForm({ ...form, [field]: e.target.value })} style={inputStyle} />
                        </div>
                    ))}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Position</label>
                            <input type="number" min="0" value={form.position} onChange={e => setForm({ ...form, position: parseInt(e.target.value) || 0 })} style={inputStyle} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '24px' }}>
                            <input type="checkbox" id="slide-active" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} style={{ accentColor: '#4CAF50' }} />
                            <label htmlFor="slide-active" style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', cursor: 'pointer' }}>Active</label>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                        <button type="button" onClick={onClose} style={{ flex: 1, padding: '12px', background: 'none', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>Annuler</button>
                        <button type="submit" disabled={saving} style={{ flex: 2, padding: '12px', background: saving ? '#333' : '#4CAF50', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>
                            {saving ? 'Sauvegarde...' : 'Sauvegarder'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ── Main Dashboard ──────────────────────────────────────────────────────────
function DashboardContent() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [dashData, setDashData] = useState(null);
    const [orders, setOrders] = useState([]);
    const [messages, setMessages] = useState([]);
    const [products, setProducts] = useState([]);
    const [productPagination, setProductPagination] = useState({ page: 1, total: 0, totalPages: 1 });
    const [loading, setLoading] = useState(true);
    const [productModal, setProductModal] = useState(null);
    const [productSearch, setProductSearch] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    // Bulk select
    const [selectedOrders, setSelectedOrders] = useState(new Set());
    const [selectedProducts, setSelectedProducts] = useState(new Set());
    // Carousel
    const [carouselSlides, setCarouselSlides] = useState([]);
    const [carouselModal, setCarouselModal] = useState(null); // null | 'new' | slide object

    const loadDashboard = async () => {
        try {
            const data = await fetchAPI('/admin/dashboard');
            setDashData(data);
        } catch (err) { console.error('Dashboard load error:', err.message); }
    };

    const loadOrders = async () => {
        try {
            const data = await fetchAPI('/admin/orders');
            setOrders(data.orders || []);
        } catch (err) { console.error('Orders load error:', err.message); }
    };

    const loadMessages = async () => {
        try {
            const data = await fetchAPI('/admin/messages');
            setMessages(Array.isArray(data) ? data : []);
        } catch (err) { console.error('Messages load error:', err.message); }
    };

    const loadProducts = async (page = 1, q = productSearch) => {
        try {
            const params = new URLSearchParams({ page, limit: 15, ...(q && { q }) });
            const data = await fetchAPI(`/admin/products?${params}`);
            setProducts(data.products || []);
            setProductPagination(data.pagination || {});
        } catch (err) { console.error('Products load error:', err.message); }
    };

    const loadCarousel = async () => {
        try {
            const data = await fetchAPI('/carousel/all');
            setCarouselSlides(Array.isArray(data) ? data : []);
        } catch { /* carousel not seeded yet */ }
    };

    useEffect(() => {
        Promise.all([loadDashboard(), loadOrders(), loadMessages(), loadCarousel()])
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (activeTab === 'products') loadProducts(1, productSearch);
    }, [activeTab]);

    const handleOrderStatus = async (id, status) => {
        try {
            await fetchAPI(`/admin/orders/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
            loadOrders();
        } catch (err) {
            alert(err.message || 'Impossible de mettre à jour le statut.');
        }
    };

    const handleDeleteProduct = async (id) => {
        try {
            await fetchAPI(`/admin/products/${id}`, { method: 'DELETE' });
            setDeleteConfirm(null);
            loadProducts(productPagination.page);
        } catch (err) {
            alert(err.message || 'Impossible de supprimer ce produit.');
        }
    };

    const handleProductSaved = () => {
        setProductModal(null);
        loadProducts(1);
    };

    const handleMarkRead = async (id) => {
        try {
            await fetchAPI(`/admin/messages/${id}/read`, { method: 'PUT' });
            loadMessages();
        } catch (err) {
            console.error('Mark read error:', err.message);
        }
    };

    const handleBulkDeleteOrders = async () => {
        if (!confirm(`Supprimer ${selectedOrders.size} commande(s) ?`)) return;
        try {
            await Promise.all([...selectedOrders].map(id => fetchAPI(`/admin/orders/${id}`, { method: 'DELETE' })));
            setSelectedOrders(new Set());
            loadOrders();
        } catch (err) { alert(err.message); }
    };

    const handleBulkDeleteProducts = async () => {
        if (!confirm(`Supprimer ${selectedProducts.size} produit(s) ?`)) return;
        try {
            await Promise.all([...selectedProducts].map(id => fetchAPI(`/admin/products/${id}`, { method: 'DELETE' })));
            setSelectedProducts(new Set());
            loadProducts(1);
        } catch (err) { alert(err.message); }
    };

    const handleCarouselDelete = async (id) => {
        if (!confirm('Supprimer cette slide ?')) return;
        try {
            await fetchAPI(`/carousel/${id}`, { method: 'DELETE' });
            loadCarousel();
        } catch (err) { alert(err.message); }
    };

    const handleCarouselSave = async (slide, form) => {
        try {
            if (slide) {
                await fetchAPI(`/carousel/${slide.id}`, { method: 'PUT', body: JSON.stringify(form) });
            } else {
                await fetchAPI('/carousel', { method: 'POST', body: JSON.stringify(form) });
            }
            setCarouselModal(null);
            loadCarousel();
        } catch (err) { alert(err.message); }
    };

    const toggleOrder = (id) => setSelectedOrders(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
    const toggleProduct = (id) => setSelectedProducts(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });

    const TABS = [
        { key: 'dashboard', label: 'Dashboard' },
        { key: 'orders', label: 'Commandes' },
        { key: 'products', label: 'Produits' },
        { key: 'messages', label: 'Messages' },
        { key: 'carousel', label: 'Carousel' },
    ];

    if (loading) return <div style={{ padding: '60px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>Chargement...</div>;

    return (
        <div className="container" style={{ padding: '40px 0', minHeight: '80vh' }}>
            {productModal !== null && (
                <ProductModal
                    product={productModal === 'new' ? null : productModal}
                    onClose={() => setProductModal(null)}
                    onSave={handleProductSaved}
                />
            )}
            {deleteConfirm !== null && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '32px', maxWidth: '400px', textAlign: 'center' }}>
                        <h3 style={{ marginBottom: '12px' }}>Supprimer le produit ?</h3>
                        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>Cette action est irréversible.</p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button onClick={() => setDeleteConfirm(null)} style={{ padding: '10px 24px', background: 'none', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>Annuler</button>
                            <button onClick={() => handleDeleteProduct(deleteConfirm)} style={{ padding: '10px 24px', background: '#f44', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>Supprimer</button>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <h1 style={{ fontSize: '2rem' }}>Administration</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4CAF50', fontSize: '0.85rem' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4CAF50' }} />
                    Base de données en direct
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '32px', borderBottom: '1px solid var(--color-border)' }}>
                {TABS.map(tab => (
                    <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                        style={{ background: 'none', border: 'none', padding: '10px 20px', color: activeTab === tab.key ? 'white' : '#666', borderBottom: activeTab === tab.key ? '2px solid #4CAF50' : '2px solid transparent', cursor: 'pointer', fontSize: '0.95rem', transition: 'color 0.2s' }}>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ── DASHBOARD TAB ── */}
            {activeTab === 'dashboard' && dashData && (
                <div>
                    {/* KPI Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
                        {[
                            { label: 'Chiffre d\'affaires', value: `${(dashData.stats.sales || 0).toFixed(2)} €`, color: '#4CAF50' },
                            { label: 'Commandes totales', value: dashData.stats.orders, color: '#2196F3' },
                            { label: 'Produits en catalogue', value: dashData.stats.products, color: '#FF9800' },
                        ].map(card => (
                            <div key={card.label} style={{ background: 'var(--color-bg-tertiary)', borderRadius: '12px', padding: '24px', border: '1px solid var(--color-border)' }}>
                                <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: '8px' }}>{card.label}</div>
                                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: card.color }}>{card.value}</div>
                            </div>
                        ))}
                    </div>

                    {/* Charts row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                        <div style={{ background: 'var(--color-bg-tertiary)', borderRadius: '12px', padding: '24px', border: '1px solid var(--color-border)' }}>
                            <h3 style={{ marginBottom: '20px', fontSize: '1rem' }}>Ventes 7 derniers jours (€)</h3>
                            <BarChart data={dashData.dailySales} xKey="date" yKey="revenue" color="#4CAF50" />
                        </div>
                        <div style={{ background: 'var(--color-bg-tertiary)', borderRadius: '12px', padding: '24px', border: '1px solid var(--color-border)' }}>
                            <h3 style={{ marginBottom: '20px', fontSize: '1rem' }}>Répartition par catégorie</h3>
                            <PieChart data={dashData.categorySales} labelKey="category" valueKey="revenue" />
                        </div>
                    </div>

                    {/* Top products table */}
                    {dashData.topProducts?.length > 0 && (
                        <div style={{ background: 'var(--color-bg-tertiary)', borderRadius: '12px', padding: '24px', border: '1px solid var(--color-border)' }}>
                            <h3 style={{ marginBottom: '16px', fontSize: '1rem' }}>Top produits vendus</h3>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                                        <th style={{ padding: '10px 0', textAlign: 'left' }}>Produit</th>
                                        <th style={{ padding: '10px 0', textAlign: 'right' }}>Quantité</th>
                                        <th style={{ padding: '10px 0', textAlign: 'right' }}>CA</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {dashData.topProducts.map((p, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                            <td style={{ padding: '10px 0', color: 'var(--color-text-secondary)' }}>{p.name}</td>
                                            <td style={{ padding: '10px 0', textAlign: 'right', color: 'var(--color-text-secondary)' }}>{p.quantity}</td>
                                            <td style={{ padding: '10px 0', textAlign: 'right', color: '#4CAF50' }}>{(p.revenue || 0).toFixed(2)} €</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* ── ORDERS TAB ── */}
            {activeTab === 'orders' && (
                <div>
                    {selectedOrders.size > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', background: 'rgba(244,67,54,0.08)', border: '1px solid rgba(244,67,54,0.2)', borderRadius: '8px', marginBottom: '12px' }}>
                            <span style={{ color: '#f66', fontSize: '0.9rem' }}>{selectedOrders.size} sélectionné(s)</span>
                            <button onClick={handleBulkDeleteOrders} style={{ padding: '6px 16px', background: '#f44', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer', fontSize: '0.85rem' }}>
                                Supprimer la sélection
                            </button>
                            <button onClick={() => setSelectedOrders(new Set())} style={{ padding: '6px 12px', background: 'none', border: '1px solid var(--color-border)', borderRadius: '6px', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '0.85rem' }}>
                                Désélectionner
                            </button>
                        </div>
                    )}
                <div style={{ background: 'var(--color-bg-tertiary)', borderRadius: '12px', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                        <thead style={{ background: 'var(--color-bg-secondary)' }}>
                            <tr>
                                <th style={{ padding: '14px 16px', width: '40px' }}>
                                    <input type="checkbox" onChange={e => setSelectedOrders(e.target.checked ? new Set(orders.map(o => o.id)) : new Set())}
                                        checked={selectedOrders.size === orders.length && orders.length > 0} style={{ accentColor: '#4CAF50' }} />
                                </th>
                                {['ID', 'Client', 'Date', 'Total', 'Statut', 'Action'].map(h => (
                                    <th key={h} style={{ padding: '14px 16px', textAlign: 'left', color: 'var(--color-text-secondary)', fontWeight: '500' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {orders.length === 0 && (
                                <tr><td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Aucune commande</td></tr>
                            )}
                            {orders.map(order => (
                                <tr key={order.id} style={{ borderBottom: '1px solid var(--color-border)', background: selectedOrders.has(order.id) ? 'rgba(76,175,80,0.04)' : 'transparent' }}>
                                    <td style={{ padding: '14px 16px' }}>
                                        <input type="checkbox" checked={selectedOrders.has(order.id)} onChange={() => toggleOrder(order.id)} style={{ accentColor: '#4CAF50' }} />
                                    </td>
                                    <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)' }}>#{order.id}</td>
                                    <td style={{ padding: '14px 16px' }}>
                                        {order.user?.name || order.shippingAddress?.firstName || 'Invité'}
                                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{order.user?.email || order.shippingAddress?.email || ''}</div>
                                    </td>
                                    <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)' }}>{new Date(order.createdAt).toLocaleDateString('fr-FR')}</td>
                                    <td style={{ padding: '14px 16px', fontWeight: 'bold' }}>{order.total.toFixed(2)} €</td>
                                    <td style={{ padding: '14px 16px' }}>
                                        <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', background: order.status === 'Delivered' ? 'rgba(76,175,80,0.15)' : 'rgba(255,152,0,0.15)', color: order.status === 'Delivered' ? '#4CAF50' : '#FF9800' }}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '14px 16px' }}>
                                        <select value={order.status} onChange={e => handleOrderStatus(order.id, e.target.value)}
                                            style={{ background: 'var(--color-bg-secondary)', color: 'white', border: '1px solid var(--color-border)', padding: '6px 10px', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer' }}>
                                            {['Processing', 'Preparation', 'Shipped', 'Delivered', 'Cancelled'].map(s => <option key={s}>{s}</option>)}
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                </div>
            )}

            {/* ── PRODUCTS TAB ── */}
            {activeTab === 'products' && (
                <div>
                    <div style={{ display: 'flex', gap: '12px', marginBottom: selectedProducts.size > 0 ? '10px' : '20px' }}>
                        <input
                            placeholder="Rechercher un produit..."
                            value={productSearch}
                            onChange={e => { setProductSearch(e.target.value); loadProducts(1, e.target.value); }}
                            style={{ flex: 1, padding: '10px 14px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'white', fontSize: '0.95rem' }}
                        />
                        <button onClick={() => setProductModal('new')}
                            style={{ padding: '10px 20px', background: '#4CAF50', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                            + Nouveau produit
                        </button>
                    </div>
                    {selectedProducts.size > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', background: 'rgba(244,67,54,0.08)', border: '1px solid rgba(244,67,54,0.2)', borderRadius: '8px', marginBottom: '12px' }}>
                            <span style={{ color: '#f66', fontSize: '0.9rem' }}>{selectedProducts.size} sélectionné(s)</span>
                            <button onClick={handleBulkDeleteProducts} style={{ padding: '6px 16px', background: '#f44', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer', fontSize: '0.85rem' }}>Supprimer</button>
                            <button onClick={() => setSelectedProducts(new Set())} style={{ padding: '6px 12px', background: 'none', border: '1px solid var(--color-border)', borderRadius: '6px', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '0.85rem' }}>Désélectionner</button>
                        </div>
                    )}

                    <div style={{ background: 'var(--color-bg-tertiary)', borderRadius: '12px', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                            <thead style={{ background: 'var(--color-bg-secondary)' }}>
                                <tr>
                                    <th style={{ padding: '14px 16px', width: '40px' }}>
                                        <input type="checkbox" onChange={e => setSelectedProducts(e.target.checked ? new Set(products.map(p => p.id)) : new Set())}
                                            checked={selectedProducts.size === products.length && products.length > 0} style={{ accentColor: '#4CAF50' }} />
                                    </th>
                                    {['Nom', 'Catégorie', 'Prix', 'Stock', 'Priorité', 'Actions'].map(h => (
                                        <th key={h} style={{ padding: '14px 16px', textAlign: 'left', color: 'var(--color-text-secondary)', fontWeight: '500' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {products.length === 0 && (
                                    <tr><td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Aucun produit</td></tr>
                                )}
                                {products.map(p => (
                                    <tr key={p.id} style={{ borderBottom: '1px solid var(--color-border)', background: selectedProducts.has(p.id) ? 'rgba(76,175,80,0.04)' : 'transparent' }}>
                                        <td style={{ padding: '12px 16px' }}>
                                            <input type="checkbox" checked={selectedProducts.has(p.id)} onChange={() => toggleProduct(p.id)} style={{ accentColor: '#4CAF50' }} />
                                        </td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                {p.image && <img src={p.image} alt="" style={{ width: '36px', height: '36px', borderRadius: '6px', objectFit: 'cover', background: '#333' }} />}
                                                <div>
                                                    <div style={{ fontWeight: '500' }}>{p.name}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.description}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px 16px', color: 'var(--color-text-secondary)' }}>{p.category}</td>
                                        <td style={{ padding: '12px 16px', fontWeight: 'bold' }}>{p.price.toFixed(2)} €</td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <span style={{ color: p.stock === 0 ? '#f44' : p.stock < 10 ? '#FF9800' : '#4CAF50' }}>{p.stock}</span>
                                        </td>
                                        <td style={{ padding: '12px 16px', color: 'var(--color-text-secondary)' }}>{p.priority}</td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button onClick={() => setProductModal(p)}
                                                    style={{ padding: '6px 14px', background: 'rgba(33,150,243,0.15)', border: '1px solid rgba(33,150,243,0.3)', borderRadius: '6px', color: '#2196F3', cursor: 'pointer', fontSize: '0.85rem' }}>
                                                    Modifier
                                                </button>
                                                <button onClick={() => setDeleteConfirm(p.id)}
                                                    style={{ padding: '6px 14px', background: 'rgba(244,67,54,0.1)', border: '1px solid rgba(244,67,54,0.3)', borderRadius: '6px', color: '#f44', cursor: 'pointer', fontSize: '0.85rem' }}>
                                                    Supprimer
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {productPagination.totalPages > 1 && (
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '20px' }}>
                            {Array.from({ length: productPagination.totalPages }, (_, i) => i + 1).map(p => (
                                <button key={p} onClick={() => loadProducts(p)}
                                    style={{ width: '36px', height: '36px', borderRadius: '6px', border: '1px solid', borderColor: p === productPagination.page ? '#4CAF50' : 'var(--color-border)', background: p === productPagination.page ? 'rgba(76,175,80,0.15)' : 'none', color: p === productPagination.page ? '#4CAF50' : '#888', cursor: 'pointer' }}>
                                    {p}
                                </button>
                            ))}
                        </div>
                    )}
                    <div style={{ textAlign: 'center', marginTop: '12px', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                        {productPagination.total} produit{productPagination.total !== 1 ? 's' : ''} au total
                    </div>
                </div>
            )}

            {/* ── CAROUSEL TAB ── */}
            {activeTab === 'carousel' && (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h2 style={{ fontSize: '1.1rem', color: 'var(--color-text-secondary)' }}>{carouselSlides.length} slide{carouselSlides.length !== 1 ? 's' : ''}</h2>
                        <button onClick={() => setCarouselModal('new')} style={{ padding: '10px 20px', background: '#4CAF50', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>
                            + Nouvelle slide
                        </button>
                    </div>
                    <div style={{ display: 'grid', gap: '12px' }}>
                        {carouselSlides.length === 0 && <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '40px' }}>Aucune slide. Créez-en une pour personnaliser la page d'accueil.</p>}
                        {carouselSlides.map(slide => (
                            <div key={slide.id} style={{ background: 'var(--color-bg-tertiary)', border: `1px solid ${slide.active ? '#2a4a2a' : '#222'}`, borderRadius: '10px', padding: '20px', display: 'flex', gap: '20px', alignItems: 'center' }}>
                                {slide.image && <img src={slide.image} alt="" style={{ width: '80px', height: '50px', objectFit: 'cover', borderRadius: '6px', background: 'var(--color-bg-secondary)', flexShrink: 0 }} />}
                                {!slide.image && <div style={{ width: '80px', height: '50px', background: 'var(--color-bg-secondary)', borderRadius: '6px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#444', fontSize: '1.5rem' }}>▶</div>}
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: '600', color: 'var(--color-text-primary)', marginBottom: '2px' }}>{slide.title}</div>
                                    {slide.subtitle && <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{slide.subtitle}</div>}
                                    <div style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginTop: '4px' }}>→ {slide.link} · pos. {slide.position}</div>
                                </div>
                                <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '0.8rem', background: slide.active ? 'rgba(76,175,80,0.15)' : 'rgba(100,100,100,0.15)', color: slide.active ? '#4CAF50' : '#666' }}>
                                    {slide.active ? 'Actif' : 'Inactif'}
                                </span>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button onClick={() => setCarouselModal(slide)} style={{ padding: '6px 14px', background: 'rgba(33,150,243,0.15)', border: '1px solid rgba(33,150,243,0.3)', borderRadius: '6px', color: '#2196F3', cursor: 'pointer', fontSize: '0.85rem' }}>Modifier</button>
                                    <button onClick={() => handleCarouselDelete(slide.id)} style={{ padding: '6px 14px', background: 'rgba(244,67,54,0.1)', border: '1px solid rgba(244,67,54,0.3)', borderRadius: '6px', color: '#f44', cursor: 'pointer', fontSize: '0.85rem' }}>Supprimer</button>
                                </div>
                            </div>
                        ))}
                    </div>
                    {carouselModal !== null && (
                        <CarouselModal
                            slide={carouselModal === 'new' ? null : carouselModal}
                            onClose={() => setCarouselModal(null)}
                            onSave={handleCarouselSave}
                        />
                    )}
                </div>
            )}

            {/* ── MESSAGES TAB ── */}
            {activeTab === 'messages' && (
                <div style={{ display: 'grid', gap: '16px' }}>
                    {messages.length === 0 && <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '40px' }}>Aucun message</p>}
                    {messages.map(msg => (
                        <div key={msg.id} style={{ background: msg.read ? '#111' : '#151a15', border: `1px solid ${msg.read ? '#222' : '#2a4a2a'}`, borderRadius: '10px', padding: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                <div>
                                    <strong style={{ color: msg.read ? 'var(--color-text-secondary)' : 'var(--color-text-primary)' }}>{msg.subject || '(Sans sujet)'}</strong>
                                    {!msg.read && <span style={{ marginLeft: '10px', padding: '2px 8px', background: '#4CAF50', borderRadius: '10px', fontSize: '0.75rem', color: 'black' }}>Nouveau</span>}
                                </div>
                                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>{new Date(msg.createdAt).toLocaleString('fr-FR')}</span>
                            </div>
                            <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '10px' }}>De : {msg.email}</div>
                            <p style={{ background: 'var(--color-bg-primary)', padding: '14px', borderRadius: '8px', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>{msg.message}</p>
                            {!msg.read && (
                                <button onClick={() => handleMarkRead(msg.id)}
                                    style={{ marginTop: '12px', padding: '6px 16px', background: 'none', border: '1px solid var(--color-border)', borderRadius: '6px', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '0.85rem' }}>
                                    Marquer comme lu
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
