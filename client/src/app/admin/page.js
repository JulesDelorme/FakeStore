'use client';
import { useEffect, useState } from 'react';
import { fetchAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function AdminDashboard() {
    return <DashboardContent />;
}

// ── Simple SVG Bar Chart ────────────────────────────────────────────────────
function BarChart({ data, xKey, yKey, color = '#4CAF50' }) {
    if (!data || data.length === 0) return <div style={{ color: '#555', textAlign: 'center', padding: '20px' }}>Aucune donnée</div>;
    const max = Math.max(...data.map(d => d[yKey] || 0)) || 1;
    const width = 540, height = 180;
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
                        <text x={x + barW / 2} y={height + 14} textAnchor="middle" fontSize="9" fill="#555">
                            {String(d[xKey]).slice(5)}
                        </text>
                        {barH > 20 && (
                            <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize="8" fill="#888">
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
    if (!data || data.length === 0) return <div style={{ color: '#555', textAlign: 'center' }}>Aucune donnée</div>;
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
                {slices.map((s, i) => <path key={i} d={s.d} fill={s.color} stroke="#0f0f0f" strokeWidth={2} />)}
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {slices.map((s, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: s.color, flexShrink: 0 }} />
                        <span style={{ color: '#888' }}>{s.label}</span>
                        <span style={{ color: '#666' }}>{s.pct}%</span>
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
    const inp = { width: '100%', padding: '10px 12px', background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '6px', color: '#e0e0e0', fontSize: '0.95rem', boxSizing: 'border-box' };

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
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={onClose}>
            <div style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '32px', width: '100%', maxWidth: '540px', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                <h2 style={{ marginBottom: '24px', color: '#e0e0e0' }}>{product ? 'Modifier le produit' : 'Nouveau produit'}</h2>
                {error && <div style={{ background: 'rgba(255,68,68,0.1)', border: '1px solid #f44', color: '#f66', padding: '10px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}>{error}</div>}
                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
                    {[['Nom', 'name', true], ['Description', 'description', true], ['Image URL', 'image', false]].map(([lbl, field, req]) => (
                        <div key={field}>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#666' }}>{lbl}</label>
                            <input required={req} type="text" value={form[field] || ''} onChange={e => setForm({ ...form, [field]: e.target.value })} style={inp} />
                        </div>
                    ))}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#666' }}>Prix (€)</label>
                            <input required type="number" step="0.01" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} style={inp} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#666' }}>Stock</label>
                            <input required type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} style={inp} />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#666' }}>Catégorie</label>
                            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={{ ...inp, cursor: 'pointer' }}>
                                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#666' }}>Priorité</label>
                            <input type="number" min="0" max="10" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} style={inp} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                        <button type="button" onClick={onClose} style={{ flex: 1, padding: '12px', background: 'none', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#666', cursor: 'pointer' }}>Annuler</button>
                        <button type="submit" disabled={saving} style={{ flex: 2, padding: '12px', background: saving ? '#1a1a1a' : '#4CAF50', border: 'none', borderRadius: '8px', color: saving ? '#555' : 'white', cursor: 'pointer', fontWeight: 'bold' }}>
                            {saving ? 'Sauvegarde...' : 'Sauvegarder'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ── Carousel Modal ──────────────────────────────────────────────────────────
function CarouselModal({ slide, onClose, onSave }) {
    const [form, setForm] = useState(slide || { title: '', subtitle: '', image: '', link: '/shop', active: true, position: 0 });
    const [saving, setSaving] = useState(false);
    const inp = { width: '100%', padding: '10px 12px', background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '6px', color: '#e0e0e0', fontSize: '0.95rem', boxSizing: 'border-box' };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        await onSave(slide, form);
        setSaving(false);
    };

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={onClose}>
            <div style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '32px', width: '100%', maxWidth: '480px' }} onClick={e => e.stopPropagation()}>
                <h2 style={{ marginBottom: '24px', color: '#e0e0e0' }}>{slide ? 'Modifier la slide' : 'Nouvelle slide'}</h2>
                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '14px' }}>
                    {[['Titre *', 'title', true], ['Sous-titre', 'subtitle', false], ['Image URL', 'image', false], ['Lien (ex: /shop)', 'link', false]].map(([lbl, field, req]) => (
                        <div key={field}>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#666' }}>{lbl}</label>
                            <input required={req} value={form[field] || ''} onChange={e => setForm({ ...form, [field]: e.target.value })} style={inp} />
                        </div>
                    ))}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#666' }}>Position</label>
                            <input type="number" min="0" value={form.position} onChange={e => setForm({ ...form, position: parseInt(e.target.value) || 0 })} style={inp} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '24px' }}>
                            <input type="checkbox" id="slide-active" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} style={{ accentColor: '#4CAF50', width: '16px', height: '16px' }} />
                            <label htmlFor="slide-active" style={{ color: '#888', fontSize: '0.9rem', cursor: 'pointer' }}>Active</label>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                        <button type="button" onClick={onClose} style={{ flex: 1, padding: '12px', background: 'none', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#666', cursor: 'pointer' }}>Annuler</button>
                        <button type="submit" disabled={saving} style={{ flex: 2, padding: '12px', background: saving ? '#1a1a1a' : '#4CAF50', border: 'none', borderRadius: '8px', color: saving ? '#555' : 'white', cursor: 'pointer', fontWeight: 'bold' }}>
                            {saving ? 'Sauvegarde...' : 'Sauvegarder'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ── Nav Item ────────────────────────────────────────────────────────────────
function NavItem({ icon, label, active, onClick }) {
    return (
        <button onClick={onClick} style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            width: '100%', padding: '10px 16px', background: active ? 'rgba(76,175,80,0.1)' : 'none',
            border: 'none', borderLeft: `3px solid ${active ? '#4CAF50' : 'transparent'}`,
            color: active ? '#4CAF50' : '#555', cursor: 'pointer', fontSize: '0.9rem',
            textAlign: 'left', transition: 'all 0.15s', borderRadius: '0 6px 6px 0',
        }}>
            <span style={{ fontSize: '1rem', width: '20px', textAlign: 'center' }}>{icon}</span>
            {label}
        </button>
    );
}

// ── Main Dashboard ──────────────────────────────────────────────────────────
function DashboardContent() {
    const { user, logout } = useAuth();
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
    const [selectedOrders, setSelectedOrders] = useState(new Set());
    const [selectedProducts, setSelectedProducts] = useState(new Set());
    const [carouselSlides, setCarouselSlides] = useState([]);
    const [carouselModal, setCarouselModal] = useState(null);

    const loadDashboard = async () => {
        try { setDashData(await fetchAPI('/admin/dashboard')); }
        catch (err) { console.error('Dashboard load error:', err.message); }
    };
    const loadOrders = async () => {
        try { const d = await fetchAPI('/admin/orders'); setOrders(d.orders || []); }
        catch (err) { console.error(err.message); }
    };
    const loadMessages = async () => {
        try { const d = await fetchAPI('/admin/messages'); setMessages(Array.isArray(d) ? d : []); }
        catch (err) { console.error(err.message); }
    };
    const loadProducts = async (page = 1, q = productSearch) => {
        try {
            const params = new URLSearchParams({ page, limit: 15, ...(q && { q }) });
            const d = await fetchAPI(`/admin/products?${params}`);
            setProducts(d.products || []);
            setProductPagination(d.pagination || {});
        } catch (err) { console.error(err.message); }
    };
    const loadCarousel = async () => {
        try { const d = await fetchAPI('/carousel/all'); setCarouselSlides(Array.isArray(d) ? d : []); }
        catch { /* carousel not seeded yet */ }
    };

    useEffect(() => {
        Promise.all([loadDashboard(), loadOrders(), loadMessages(), loadCarousel()]).finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (activeTab === 'products') loadProducts(1, productSearch);
    }, [activeTab]);

    const handleOrderStatus = async (id, status) => {
        try { await fetchAPI(`/admin/orders/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }); loadOrders(); }
        catch (err) { alert(err.message || 'Impossible de mettre à jour le statut.'); }
    };
    const handleDeleteProduct = async (id) => {
        try { await fetchAPI(`/admin/products/${id}`, { method: 'DELETE' }); setDeleteConfirm(null); loadProducts(productPagination.page); }
        catch (err) { alert(err.message || 'Impossible de supprimer ce produit.'); }
    };
    const handleProductSaved = () => { setProductModal(null); loadProducts(1); };
    const handleMarkRead = async (id) => {
        try { await fetchAPI(`/admin/messages/${id}/read`, { method: 'PUT' }); loadMessages(); }
        catch (err) { console.error(err.message); }
    };
    const handleBulkDeleteOrders = async () => {
        if (!confirm(`Supprimer ${selectedOrders.size} commande(s) ?`)) return;
        try { await Promise.all([...selectedOrders].map(id => fetchAPI(`/admin/orders/${id}`, { method: 'DELETE' }))); setSelectedOrders(new Set()); loadOrders(); }
        catch (err) { alert(err.message); }
    };
    const handleBulkDeleteProducts = async () => {
        if (!confirm(`Supprimer ${selectedProducts.size} produit(s) ?`)) return;
        try { await Promise.all([...selectedProducts].map(id => fetchAPI(`/admin/products/${id}`, { method: 'DELETE' }))); setSelectedProducts(new Set()); loadProducts(1); }
        catch (err) { alert(err.message); }
    };
    const handleCarouselDelete = async (id) => {
        if (!confirm('Supprimer cette slide ?')) return;
        try { await fetchAPI(`/carousel/${id}`, { method: 'DELETE' }); loadCarousel(); }
        catch (err) { alert(err.message); }
    };
    const handleCarouselSave = async (slide, form) => {
        try {
            if (slide) { await fetchAPI(`/carousel/${slide.id}`, { method: 'PUT', body: JSON.stringify(form) }); }
            else { await fetchAPI('/carousel', { method: 'POST', body: JSON.stringify(form) }); }
            setCarouselModal(null);
            loadCarousel();
        } catch (err) { alert(err.message); }
    };

    const toggleOrder = (id) => setSelectedOrders(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
    const toggleProduct = (id) => setSelectedProducts(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });

    const NAV = [
        { key: 'dashboard', label: 'Dashboard', icon: '▦' },
        { key: 'orders', label: 'Commandes', icon: '≡' },
        { key: 'products', label: 'Produits', icon: '▣' },
        { key: 'messages', label: 'Messages', icon: '✉' },
        { key: 'carousel', label: 'Carousel', icon: '◫' },
    ];

    const unread = messages.filter(m => !m.read).length;

    // ── Shell ──────────────────────────────────────────────────────────────
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#0f0f0f', color: '#e0e0e0', fontFamily: 'system-ui, -apple-system, sans-serif' }}>

            {/* Modals */}
            {productModal !== null && (
                <ProductModal product={productModal === 'new' ? null : productModal} onClose={() => setProductModal(null)} onSave={handleProductSaved} />
            )}
            {deleteConfirm !== null && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '32px', maxWidth: '400px', textAlign: 'center' }}>
                        <h3 style={{ marginBottom: '12px', color: '#e0e0e0' }}>Supprimer le produit ?</h3>
                        <p style={{ color: '#666', marginBottom: '24px' }}>Cette action est irréversible.</p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button onClick={() => setDeleteConfirm(null)} style={{ padding: '10px 24px', background: 'none', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#666', cursor: 'pointer' }}>Annuler</button>
                            <button onClick={() => handleDeleteProduct(deleteConfirm)} style={{ padding: '10px 24px', background: '#f44', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>Supprimer</button>
                        </div>
                    </div>
                </div>
            )}
            {carouselModal !== null && (
                <CarouselModal slide={carouselModal === 'new' ? null : carouselModal} onClose={() => setCarouselModal(null)} onSave={handleCarouselSave} />
            )}

            {/* ── Sidebar ─────────────────────────────────────────────────── */}
            <aside style={{
                width: '220px', flexShrink: 0,
                background: '#0a0a0a', borderRight: '1px solid #1a1a1a',
                display: 'flex', flexDirection: 'column',
                position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 100,
            }}>
                {/* Brand */}
                <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid #1a1a1a' }}>
                    <div style={{ fontWeight: '800', fontSize: '1rem', color: '#4CAF50', letterSpacing: '0.08em' }}>ALTHEA</div>
                    <div style={{ fontSize: '0.68rem', color: '#333', letterSpacing: '0.15em', textTransform: 'uppercase', marginTop: '3px' }}>Administration</div>
                </div>

                {/* Nav */}
                <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
                    {NAV.map(item => (
                        <div key={item.key} style={{ position: 'relative' }}>
                            <NavItem
                                icon={item.icon}
                                label={item.label}
                                active={activeTab === item.key}
                                onClick={() => setActiveTab(item.key)}
                            />
                            {item.key === 'messages' && unread > 0 && (
                                <span style={{ position: 'absolute', top: '8px', right: '14px', background: '#4CAF50', color: 'black', fontSize: '0.7rem', fontWeight: '700', borderRadius: '10px', padding: '1px 7px', lineHeight: '1.6' }}>
                                    {unread}
                                </span>
                            )}
                        </div>
                    ))}
                </nav>

                {/* Footer */}
                <div style={{ borderTop: '1px solid #1a1a1a', padding: '16px' }}>
                    {/* User info */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#1a2a1a', border: '1px solid #2a4a2a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', color: '#4CAF50', fontWeight: '700', flexShrink: 0 }}>
                            {user?.name?.[0]?.toUpperCase() || 'A'}
                        </div>
                        <div style={{ overflow: 'hidden' }}>
                            <div style={{ fontSize: '0.82rem', color: '#ccc', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'Admin'}</div>
                            <div style={{ fontSize: '0.68rem', color: '#4CAF50', letterSpacing: '0.05em' }}>ADMIN</div>
                        </div>
                    </div>
                    <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', color: '#444', fontSize: '0.82rem', textDecoration: 'none', borderRadius: '6px', transition: 'color 0.15s', marginBottom: '6px' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#888'}
                        onMouseLeave={e => e.currentTarget.style.color = '#444'}>
                        ← Voir le site
                    </a>
                    <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '8px 10px', background: 'none', border: 'none', color: '#444', fontSize: '0.82rem', cursor: 'pointer', borderRadius: '6px', textAlign: 'left', transition: 'color 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#f66'}
                        onMouseLeave={e => e.currentTarget.style.color = '#444'}>
                        ⏻ Déconnexion
                    </button>
                </div>
            </aside>

            {/* ── Main ────────────────────────────────────────────────────── */}
            <div style={{ marginLeft: '220px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

                {/* Topbar */}
                <div style={{ padding: '16px 32px', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0a0a0a', position: 'sticky', top: 0, zIndex: 10 }}>
                    <h1 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#e0e0e0', margin: 0 }}>
                        {NAV.find(n => n.key === activeTab)?.label}
                    </h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#4CAF50', fontSize: '0.78rem' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4CAF50' }} />
                        En direct
                    </div>
                </div>

                {/* Content */}
                {loading ? (
                    <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#444' }}>Chargement...</div>
                ) : (
                    <div style={{ padding: '32px', flex: 1 }}>

                        {/* ── DASHBOARD ── */}
                        {activeTab === 'dashboard' && dashData && (
                            <div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' }}>
                                    {[
                                        { label: 'Chiffre d\'affaires', value: `${(dashData.stats.sales || 0).toFixed(2)} €`, color: '#4CAF50' },
                                        { label: 'Commandes totales', value: dashData.stats.orders, color: '#2196F3' },
                                        { label: 'Produits en catalogue', value: dashData.stats.products, color: '#FF9800' },
                                    ].map(card => (
                                        <div key={card.label} style={{ background: '#141414', borderRadius: '10px', padding: '22px', border: '1px solid #1e1e1e' }}>
                                            <div style={{ color: '#555', fontSize: '0.82rem', marginBottom: '8px' }}>{card.label}</div>
                                            <div style={{ fontSize: '1.9rem', fontWeight: '700', color: card.color }}>{card.value}</div>
                                        </div>
                                    ))}
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
                                    <div style={{ background: '#141414', borderRadius: '10px', padding: '22px', border: '1px solid #1e1e1e' }}>
                                        <h3 style={{ marginBottom: '18px', fontSize: '0.9rem', color: '#888', fontWeight: '500' }}>Ventes 7 derniers jours (€)</h3>
                                        <BarChart data={dashData.dailySales} xKey="date" yKey="revenue" color="#4CAF50" />
                                    </div>
                                    <div style={{ background: '#141414', borderRadius: '10px', padding: '22px', border: '1px solid #1e1e1e' }}>
                                        <h3 style={{ marginBottom: '18px', fontSize: '0.9rem', color: '#888', fontWeight: '500' }}>Répartition par catégorie</h3>
                                        <PieChart data={dashData.categorySales} labelKey="category" valueKey="revenue" />
                                    </div>
                                </div>
                                {dashData.topProducts?.length > 0 && (
                                    <div style={{ background: '#141414', borderRadius: '10px', padding: '22px', border: '1px solid #1e1e1e' }}>
                                        <h3 style={{ marginBottom: '16px', fontSize: '0.9rem', color: '#888', fontWeight: '500' }}>Top produits vendus</h3>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '1px solid #1e1e1e', color: '#444' }}>
                                                    <th style={{ padding: '10px 0', textAlign: 'left', fontWeight: '500' }}>Produit</th>
                                                    <th style={{ padding: '10px 0', textAlign: 'right', fontWeight: '500' }}>Quantité</th>
                                                    <th style={{ padding: '10px 0', textAlign: 'right', fontWeight: '500' }}>CA</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {dashData.topProducts.map((p, i) => (
                                                    <tr key={i} style={{ borderBottom: '1px solid #1a1a1a' }}>
                                                        <td style={{ padding: '10px 0', color: '#aaa' }}>{p.name}</td>
                                                        <td style={{ padding: '10px 0', textAlign: 'right', color: '#666' }}>{p.quantity}</td>
                                                        <td style={{ padding: '10px 0', textAlign: 'right', color: '#4CAF50' }}>{(p.revenue || 0).toFixed(2)} €</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── ORDERS ── */}
                        {activeTab === 'orders' && (
                            <div>
                                {selectedOrders.size > 0 && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', background: 'rgba(244,67,54,0.06)', border: '1px solid rgba(244,67,54,0.15)', borderRadius: '8px', marginBottom: '12px' }}>
                                        <span style={{ color: '#f66', fontSize: '0.88rem' }}>{selectedOrders.size} sélectionné(s)</span>
                                        <button onClick={handleBulkDeleteOrders} style={{ padding: '6px 14px', background: '#f44', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer', fontSize: '0.82rem' }}>Supprimer</button>
                                        <button onClick={() => setSelectedOrders(new Set())} style={{ padding: '6px 12px', background: 'none', border: '1px solid #2a2a2a', borderRadius: '6px', color: '#555', cursor: 'pointer', fontSize: '0.82rem' }}>Désélectionner</button>
                                    </div>
                                )}
                                <div style={{ background: '#141414', borderRadius: '10px', border: '1px solid #1e1e1e', overflow: 'hidden' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                        <thead style={{ background: '#111' }}>
                                            <tr>
                                                <th style={{ padding: '12px 16px', width: '40px' }}>
                                                    <input type="checkbox" onChange={e => setSelectedOrders(e.target.checked ? new Set(orders.map(o => o.id)) : new Set())} checked={selectedOrders.size === orders.length && orders.length > 0} style={{ accentColor: '#4CAF50' }} />
                                                </th>
                                                {['ID', 'Client', 'Date', 'Total', 'Statut', 'Action'].map(h => (
                                                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: '#444', fontWeight: '500' }}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.length === 0 && <tr><td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: '#333' }}>Aucune commande</td></tr>}
                                            {orders.map(order => (
                                                <tr key={order.id} style={{ borderBottom: '1px solid #1a1a1a', background: selectedOrders.has(order.id) ? 'rgba(76,175,80,0.04)' : 'transparent' }}>
                                                    <td style={{ padding: '12px 16px' }}>
                                                        <input type="checkbox" checked={selectedOrders.has(order.id)} onChange={() => toggleOrder(order.id)} style={{ accentColor: '#4CAF50' }} />
                                                    </td>
                                                    <td style={{ padding: '12px 16px', color: '#555' }}>#{order.id}</td>
                                                    <td style={{ padding: '12px 16px' }}>
                                                        <div style={{ color: '#ccc' }}>{order.user?.name || order.shippingAddress?.firstName || 'Invité'}</div>
                                                        <div style={{ fontSize: '0.78rem', color: '#444' }}>{order.user?.email || order.shippingAddress?.email || ''}</div>
                                                    </td>
                                                    <td style={{ padding: '12px 16px', color: '#666' }}>{new Date(order.createdAt).toLocaleDateString('fr-FR')}</td>
                                                    <td style={{ padding: '12px 16px', fontWeight: '600', color: '#ccc' }}>{order.total.toFixed(2)} €</td>
                                                    <td style={{ padding: '12px 16px' }}>
                                                        <span style={{ padding: '3px 9px', borderRadius: '20px', fontSize: '0.78rem', background: order.status === 'Delivered' ? 'rgba(76,175,80,0.12)' : 'rgba(255,152,0,0.12)', color: order.status === 'Delivered' ? '#4CAF50' : '#FF9800' }}>
                                                            {order.status}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '12px 16px' }}>
                                                        <select value={order.status} onChange={e => handleOrderStatus(order.id, e.target.value)}
                                                            style={{ background: '#1a1a1a', color: '#ccc', border: '1px solid #2a2a2a', padding: '5px 8px', borderRadius: '6px', fontSize: '0.82rem', cursor: 'pointer' }}>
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

                        {/* ── PRODUCTS ── */}
                        {activeTab === 'products' && (
                            <div>
                                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                                    <input
                                        placeholder="Rechercher un produit..."
                                        value={productSearch}
                                        onChange={e => { setProductSearch(e.target.value); loadProducts(1, e.target.value); }}
                                        style={{ flex: 1, padding: '10px 14px', background: '#141414', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#e0e0e0', fontSize: '0.92rem' }}
                                    />
                                    <button onClick={() => setProductModal('new')}
                                        style={{ padding: '10px 20px', background: '#4CAF50', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: '600', whiteSpace: 'nowrap' }}>
                                        + Nouveau
                                    </button>
                                </div>
                                {selectedProducts.size > 0 && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', background: 'rgba(244,67,54,0.06)', border: '1px solid rgba(244,67,54,0.15)', borderRadius: '8px', marginBottom: '12px' }}>
                                        <span style={{ color: '#f66', fontSize: '0.88rem' }}>{selectedProducts.size} sélectionné(s)</span>
                                        <button onClick={handleBulkDeleteProducts} style={{ padding: '6px 14px', background: '#f44', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer', fontSize: '0.82rem' }}>Supprimer</button>
                                        <button onClick={() => setSelectedProducts(new Set())} style={{ padding: '6px 12px', background: 'none', border: '1px solid #2a2a2a', borderRadius: '6px', color: '#555', cursor: 'pointer', fontSize: '0.82rem' }}>Désélectionner</button>
                                    </div>
                                )}
                                <div style={{ background: '#141414', borderRadius: '10px', border: '1px solid #1e1e1e', overflow: 'hidden' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                        <thead style={{ background: '#111' }}>
                                            <tr>
                                                <th style={{ padding: '12px 16px', width: '40px' }}>
                                                    <input type="checkbox" onChange={e => setSelectedProducts(e.target.checked ? new Set(products.map(p => p.id)) : new Set())} checked={selectedProducts.size === products.length && products.length > 0} style={{ accentColor: '#4CAF50' }} />
                                                </th>
                                                {['Nom', 'Catégorie', 'Prix', 'Stock', 'Priorité', 'Actions'].map(h => (
                                                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: '#444', fontWeight: '500' }}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {products.length === 0 && <tr><td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: '#333' }}>Aucun produit</td></tr>}
                                            {products.map(p => (
                                                <tr key={p.id} style={{ borderBottom: '1px solid #1a1a1a', background: selectedProducts.has(p.id) ? 'rgba(76,175,80,0.04)' : 'transparent' }}>
                                                    <td style={{ padding: '10px 16px' }}>
                                                        <input type="checkbox" checked={selectedProducts.has(p.id)} onChange={() => toggleProduct(p.id)} style={{ accentColor: '#4CAF50' }} />
                                                    </td>
                                                    <td style={{ padding: '10px 16px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                            {p.image && <img src={p.image} alt="" style={{ width: '32px', height: '32px', borderRadius: '4px', objectFit: 'cover', background: '#1a1a1a' }} />}
                                                            <div>
                                                                <div style={{ fontWeight: '500', color: '#ccc' }}>{p.name}</div>
                                                                <div style={{ fontSize: '0.76rem', color: '#444', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.description}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '10px 16px', color: '#555' }}>{p.category}</td>
                                                    <td style={{ padding: '10px 16px', fontWeight: '600', color: '#ccc' }}>{p.price.toFixed(2)} €</td>
                                                    <td style={{ padding: '10px 16px' }}>
                                                        <span style={{ color: p.stock === 0 ? '#f44' : p.stock < 10 ? '#FF9800' : '#4CAF50' }}>{p.stock}</span>
                                                    </td>
                                                    <td style={{ padding: '10px 16px', color: '#555' }}>{p.priority}</td>
                                                    <td style={{ padding: '10px 16px' }}>
                                                        <div style={{ display: 'flex', gap: '6px' }}>
                                                            <button onClick={() => setProductModal(p)} style={{ padding: '5px 12px', background: 'rgba(33,150,243,0.1)', border: '1px solid rgba(33,150,243,0.2)', borderRadius: '5px', color: '#2196F3', cursor: 'pointer', fontSize: '0.82rem' }}>Modifier</button>
                                                            <button onClick={() => setDeleteConfirm(p.id)} style={{ padding: '5px 12px', background: 'rgba(244,67,54,0.08)', border: '1px solid rgba(244,67,54,0.2)', borderRadius: '5px', color: '#f55', cursor: 'pointer', fontSize: '0.82rem' }}>Supprimer</button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {productPagination.totalPages > 1 && (
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '20px' }}>
                                        {Array.from({ length: productPagination.totalPages }, (_, i) => i + 1).map(p => (
                                            <button key={p} onClick={() => loadProducts(p)}
                                                style={{ width: '34px', height: '34px', borderRadius: '6px', border: '1px solid', borderColor: p === productPagination.page ? '#4CAF50' : '#2a2a2a', background: p === productPagination.page ? 'rgba(76,175,80,0.12)' : 'none', color: p === productPagination.page ? '#4CAF50' : '#555', cursor: 'pointer' }}>
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                )}
                                <div style={{ textAlign: 'center', marginTop: '10px', color: '#333', fontSize: '0.82rem' }}>
                                    {productPagination.total} produit{productPagination.total !== 1 ? 's' : ''} au total
                                </div>
                            </div>
                        )}

                        {/* ── CAROUSEL ── */}
                        {activeTab === 'carousel' && (
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                    <span style={{ color: '#555', fontSize: '0.88rem' }}>{carouselSlides.length} slide{carouselSlides.length !== 1 ? 's' : ''}</span>
                                    <button onClick={() => setCarouselModal('new')} style={{ padding: '9px 18px', background: '#4CAF50', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: '600' }}>
                                        + Nouvelle slide
                                    </button>
                                </div>
                                <div style={{ display: 'grid', gap: '10px' }}>
                                    {carouselSlides.length === 0 && <p style={{ color: '#333', textAlign: 'center', padding: '40px' }}>Aucune slide. Créez-en une pour personnaliser la page d'accueil.</p>}
                                    {carouselSlides.map(slide => (
                                        <div key={slide.id} style={{ background: '#141414', border: `1px solid ${slide.active ? '#1e2e1e' : '#1a1a1a'}`, borderRadius: '10px', padding: '18px 20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
                                            {slide.image
                                                ? <img src={slide.image} alt="" style={{ width: '72px', height: '46px', objectFit: 'cover', borderRadius: '5px', background: '#111', flexShrink: 0 }} />
                                                : <div style={{ width: '72px', height: '46px', background: '#111', borderRadius: '5px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333' }}>▶</div>
                                            }
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: '600', color: '#ccc', marginBottom: '2px' }}>{slide.title}</div>
                                                {slide.subtitle && <div style={{ color: '#555', fontSize: '0.82rem' }}>{slide.subtitle}</div>}
                                                <div style={{ color: '#333', fontSize: '0.76rem', marginTop: '3px' }}>{slide.link} · pos. {slide.position}</div>
                                            </div>
                                            <span style={{ padding: '3px 9px', borderRadius: '10px', fontSize: '0.76rem', background: slide.active ? 'rgba(76,175,80,0.12)' : 'rgba(60,60,60,0.4)', color: slide.active ? '#4CAF50' : '#444' }}>
                                                {slide.active ? 'Actif' : 'Inactif'}
                                            </span>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <button onClick={() => setCarouselModal(slide)} style={{ padding: '5px 12px', background: 'rgba(33,150,243,0.1)', border: '1px solid rgba(33,150,243,0.2)', borderRadius: '5px', color: '#2196F3', cursor: 'pointer', fontSize: '0.82rem' }}>Modifier</button>
                                                <button onClick={() => handleCarouselDelete(slide.id)} style={{ padding: '5px 12px', background: 'rgba(244,67,54,0.08)', border: '1px solid rgba(244,67,54,0.2)', borderRadius: '5px', color: '#f55', cursor: 'pointer', fontSize: '0.82rem' }}>Supprimer</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ── MESSAGES ── */}
                        {activeTab === 'messages' && (
                            <div style={{ display: 'grid', gap: '12px' }}>
                                {messages.length === 0 && <p style={{ color: '#333', textAlign: 'center', padding: '40px' }}>Aucun message</p>}
                                {messages.map(msg => (
                                    <div key={msg.id} style={{ background: msg.read ? '#111' : '#131a13', border: `1px solid ${msg.read ? '#1a1a1a' : '#1e2e1e'}`, borderRadius: '10px', padding: '18px 20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <strong style={{ color: msg.read ? '#666' : '#ccc' }}>{msg.subject || '(Sans sujet)'}</strong>
                                                {!msg.read && <span style={{ padding: '2px 8px', background: '#4CAF50', borderRadius: '10px', fontSize: '0.72rem', color: 'black', fontWeight: '700' }}>Nouveau</span>}
                                            </div>
                                            <span style={{ color: '#333', fontSize: '0.78rem' }}>{new Date(msg.createdAt).toLocaleString('fr-FR')}</span>
                                        </div>
                                        <div style={{ color: '#555', fontSize: '0.85rem', marginBottom: '10px' }}>De : {msg.email}</div>
                                        <p style={{ background: '#0f0f0f', padding: '12px 14px', borderRadius: '6px', color: '#777', fontSize: '0.88rem', margin: 0 }}>{msg.message}</p>
                                        {!msg.read && (
                                            <button onClick={() => handleMarkRead(msg.id)}
                                                style={{ marginTop: '10px', padding: '5px 14px', background: 'none', border: '1px solid #2a2a2a', borderRadius: '6px', color: '#555', cursor: 'pointer', fontSize: '0.82rem' }}>
                                                Marquer comme lu
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                    </div>
                )}
            </div>
        </div>
    );
}
