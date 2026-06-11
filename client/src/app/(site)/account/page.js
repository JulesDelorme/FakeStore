'use client';
import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { fetchAPI } from '@/lib/api';
import Link from 'next/link';

const TAB_STYLE = (active) => ({
    padding: '10px 20px',
    background: 'none',
    border: 'none',
    borderBottom: `2px solid ${active ? 'var(--color-primary)' : 'transparent'}`,
    color: active ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
    cursor: 'pointer',
    fontSize: '0.95rem',
    transition: 'color 0.2s',
});

const INPUT_STYLE = {
    width: '100%',
    padding: '12px 14px',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: '8px',
    color: 'var(--color-text-primary)',
    fontSize: '0.95rem',
    boxSizing: 'border-box',
};

const LABEL_STYLE = { display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' };

const STATUS_COLORS = {
    Delivered: { bg: 'rgba(76,175,80,0.15)', color: '#4CAF50' },
    Cancelled: { bg: 'rgba(244,67,54,0.15)', color: '#f66' },
    Processing: { bg: 'rgba(255,152,0,0.15)', color: '#FF9800' },
    Preparation: { bg: 'rgba(33,150,243,0.15)', color: '#2196F3' },
    Shipped: { bg: 'rgba(156,39,176,0.15)', color: '#9C27B0' },
};

export default function AccountPage() {
    const { user, loading, logout } = useAuth();
    const { addToCart } = useCart();
    const router = useRouter();
    const [tab, setTab] = useState('orders');
    const [orders, setOrders] = useState([]);
    const [addresses, setAddresses] = useState([]);
    const [profileForm, setProfileForm] = useState({ name: '', email: '', currentPassword: '', newPassword: '' });
    const [addrForm, setAddrForm] = useState({ firstName: '', lastName: '', street: '', address2: '', city: '', region: '', zip: '', country: 'France', phone: '' });
    const [showAddrForm, setShowAddrForm] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [saving, setSaving] = useState(false);

    // Order filters
    const [orderSearch, setOrderSearch] = useState('');
    const [orderStatusFilter, setOrderStatusFilter] = useState('all');
    const [orderYearFilter, setOrderYearFilter] = useState('all');

    // 2FA state
    const [twoFAEnabled, setTwoFAEnabled] = useState(false);
    const [twoFASetupData, setTwoFASetupData] = useState(null);
    const [twoFAOtp, setTwoFAOtp] = useState('');
    const [twoFALoading, setTwoFALoading] = useState(false);
    const [twoFADisableOtp, setTwoFADisableOtp] = useState('');
    const [showDisable2FA, setShowDisable2FA] = useState(false);

    useEffect(() => {
        if (!loading && !user) router.push('/login');
        if (user) {
            setProfileForm(f => ({ ...f, name: user.name, email: user.email }));
            loadOrders();
            loadAddresses();
            load2FAStatus();
        }
    }, [user, loading]);

    const loadOrders = () =>
        fetchAPI(`/orders/user/${user.id}`).then(setOrders).catch(console.error);

    const loadAddresses = () =>
        fetchAPI('/auth/addresses').then(setAddresses).catch(console.error);

    const load2FAStatus = async () => {
        try {
            const data = await fetchAPI('/auth/2fa/status');
            setTwoFAEnabled(data.enabled);
        } catch {
            // endpoint might not exist yet — ignore
        }
    };

    const showMsg = (text, isError = false) => {
        setFeedback({ text, isError });
        setTimeout(() => setFeedback(null), 3500);
    };

    // Filtered orders
    const filteredOrders = useMemo(() => {
        return orders.filter(o => {
            const matchSearch = !orderSearch ||
                String(o.id).includes(orderSearch) ||
                o.items?.some(i => i.name.toLowerCase().includes(orderSearch.toLowerCase()));
            const matchStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
            const matchYear = orderYearFilter === 'all' || new Date(o.createdAt).getFullYear() === parseInt(orderYearFilter);
            return matchSearch && matchStatus && matchYear;
        });
    }, [orders, orderSearch, orderStatusFilter, orderYearFilter]);

    const orderYears = useMemo(() => {
        const years = [...new Set(orders.map(o => new Date(o.createdAt).getFullYear()))].sort((a, b) => b - a);
        return years;
    }, [orders]);

    const handleRenewOrder = (order) => {
        if (!order.items?.length) return;
        order.items.forEach(item => {
            addToCart({ id: item.productId || item.id, name: item.name, price: item.price }, item.quantity);
        });
        showMsg(`${order.items.length} article(s) ajouté(s) au panier`);
    };

    const handleProfileSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const body = { name: profileForm.name, email: profileForm.email };
            if (profileForm.newPassword) {
                body.password = profileForm.newPassword;
                body.currentPassword = profileForm.currentPassword;
            }
            await fetchAPI('/auth/profile', { method: 'PUT', body: JSON.stringify(body) });
            showMsg('Profil mis à jour');
            setProfileForm(f => ({ ...f, currentPassword: '', newPassword: '' }));
        } catch (err) {
            showMsg(err.message || 'Erreur lors de la mise à jour', true);
        } finally {
            setSaving(false);
        }
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await fetchAPI('/auth/addresses', { method: 'POST', body: JSON.stringify(addrForm) });
            await loadAddresses();
            setShowAddrForm(false);
            setAddrForm({ firstName: '', lastName: '', street: '', address2: '', city: '', region: '', zip: '', country: 'France', phone: '' });
            showMsg('Adresse ajoutée');
        } catch (err) {
            showMsg(err.message || 'Erreur', true);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAddress = async (id) => {
        if (!confirm('Supprimer cette adresse ?')) return;
        try {
            await fetchAPI(`/auth/addresses/${id}`, { method: 'DELETE' });
            await loadAddresses();
            showMsg('Adresse supprimée');
        } catch (err) {
            showMsg(err.message || 'Impossible de supprimer cette adresse.', true);
        }
    };

    const handleCancelOrder = async (orderId) => {
        if (!confirm('Annuler cette commande ? Cette action est irréversible.')) return;
        try {
            await fetchAPI(`/orders/${orderId}/cancel`, { method: 'POST' });
            showMsg('Commande annulée avec succès.');
            loadOrders();
        } catch (err) {
            showMsg(err.message || 'Impossible d\'annuler cette commande.', true);
        }
    };

    const handleResendVerification = async () => {
        try {
            await fetchAPI('/auth/resend-verification', { method: 'POST' });
            showMsg('Email de vérification renvoyé. Vérifiez votre boîte mail.');
        } catch (err) {
            showMsg(err.message || 'Erreur lors de l\'envoi.', true);
        }
    };

    // 2FA handlers
    const handle2FASetup = async () => {
        setTwoFALoading(true);
        try {
            const data = await fetchAPI('/auth/2fa/setup', { method: 'POST' });
            setTwoFASetupData(data);
        } catch (err) {
            showMsg(err.message || 'Erreur lors de la configuration 2FA', true);
        } finally {
            setTwoFALoading(false);
        }
    };

    const handle2FAEnable = async (e) => {
        e.preventDefault();
        setTwoFALoading(true);
        try {
            await fetchAPI('/auth/2fa/enable', { method: 'POST', body: JSON.stringify({ otp: twoFAOtp }) });
            setTwoFAEnabled(true);
            setTwoFASetupData(null);
            setTwoFAOtp('');
            showMsg('2FA activé avec succès !');
        } catch (err) {
            showMsg(err.message || 'Code incorrect', true);
        } finally {
            setTwoFALoading(false);
        }
    };

    const handle2FADisable = async (e) => {
        e.preventDefault();
        setTwoFALoading(true);
        try {
            await fetchAPI('/auth/2fa/disable', { method: 'POST', body: JSON.stringify({ otp: twoFADisableOtp }) });
            setTwoFAEnabled(false);
            setShowDisable2FA(false);
            setTwoFADisableOtp('');
            showMsg('2FA désactivé.');
        } catch (err) {
            showMsg(err.message || 'Code incorrect', true);
        } finally {
            setTwoFALoading(false);
        }
    };

    if (loading || !user) return <div className="container" style={{ padding: '80px 0', textAlign: 'center', color: 'var(--color-text-muted)' }}>Chargement...</div>;

    return (
        <div className="container" style={{ padding: '60px 0', maxWidth: '900px' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div>
                    <h1 style={{ fontSize: '2rem' }}>Mon Compte</h1>
                    <p style={{ color: 'var(--color-text-muted)', marginTop: '4px' }}>{user.email}</p>
                </div>
                <button onClick={logout} style={{ padding: '10px 20px', background: 'none', border: '1px solid rgba(244,67,54,0.4)', borderRadius: '8px', color: '#f44', cursor: 'pointer' }}>Déconnexion</button>
            </div>

            {user && user.emailVerified === false && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255,152,0,0.08)', border: '1px solid rgba(255,152,0,0.3)', borderRadius: '8px', color: '#FF9800', marginBottom: '20px', fontSize: '0.9rem', gap: '12px', flexWrap: 'wrap' }}>
                    <span>⚠️ Votre adresse email n'est pas vérifiée.</span>
                    <button onClick={handleResendVerification} style={{ background: 'none', border: '1px solid rgba(255,152,0,0.5)', borderRadius: '6px', color: '#FF9800', padding: '6px 14px', cursor: 'pointer', fontSize: '0.85rem', flexShrink: 0 }}>
                        Renvoyer l'email
                    </button>
                </div>
            )}

            {feedback && (
                <div style={{ padding: '12px 16px', background: feedback.isError ? 'rgba(244,67,54,0.1)' : 'rgba(76,175,80,0.1)', border: `1px solid ${feedback.isError ? 'rgba(244,67,54,0.3)' : 'rgba(76,175,80,0.3)'}`, borderRadius: '8px', color: feedback.isError ? '#f66' : '#4CAF50', marginBottom: '24px', fontSize: '0.9rem' }}>
                    {feedback.text}
                </div>
            )}

            {/* Tabs */}
            <div role="tablist" style={{ display: 'flex', gap: '4px', borderBottom: '1px solid var(--color-border)', marginBottom: '32px' }}>
                {[['orders', 'Mes commandes'], ['addresses', 'Mes adresses'], ['profile', 'Mon profil']].map(([k, l]) => (
                    <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} style={TAB_STYLE(tab === k)}>{l}</button>
                ))}
            </div>

            {/* ── ORDERS ── */}
            {tab === 'orders' && (
                <div>
                    {/* Filter bar */}
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
                        <input
                            type="text"
                            placeholder="Rechercher une commande..."
                            value={orderSearch}
                            onChange={e => setOrderSearch(e.target.value)}
                            style={{ flex: 1, minWidth: '180px', padding: '9px 14px', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                        />
                        <select value={orderStatusFilter} onChange={e => setOrderStatusFilter(e.target.value)}
                            style={{ padding: '9px 14px', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}>
                            <option value="all">Tous les statuts</option>
                            {['Processing', 'Preparation', 'Shipped', 'Delivered', 'Cancelled'].map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                        {orderYears.length > 0 && (
                            <select value={orderYearFilter} onChange={e => setOrderYearFilter(e.target.value)}
                                style={{ padding: '9px 14px', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}>
                                <option value="all">Toutes les années</option>
                                {orderYears.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        )}
                    </div>

                    <h2 style={{ marginBottom: '16px', fontSize: '1.1rem', color: 'var(--color-text-muted)' }}>
                        {filteredOrders.length} / {orders.length} commande{orders.length !== 1 ? 's' : ''}
                    </h2>

                    {filteredOrders.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-muted)' }}>
                            {orders.length === 0
                                ? <><p style={{ marginBottom: '20px' }}>Aucune commande pour le moment.</p><Link href="/shop" className="btn btn-primary">Découvrir le catalogue</Link></>
                                : <p>Aucune commande ne correspond aux filtres.</p>
                            }
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '12px' }}>
                            {filteredOrders.map(order => {
                                const sc = STATUS_COLORS[order.status] || STATUS_COLORS.Processing;
                                return (
                                    <div key={order.id} style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '10px', overflow: 'hidden' }}>
                                        <Link href={`/account/orders/${order.id}`} style={{ textDecoration: 'none', display: 'block', padding: '20px', transition: 'background 0.2s' }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'var(--color-bg-tertiary)'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div>
                                                    <div style={{ fontWeight: '600', marginBottom: '4px', color: 'var(--color-text-primary)' }}>Commande #{order.id}</div>
                                                    <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                                                        {new Date(order.createdAt).toLocaleDateString('fr-FR')} · {order.items?.length || 0} article{order.items?.length !== 1 ? 's' : ''}
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ fontWeight: 'bold', color: 'var(--color-primary)', marginBottom: '4px' }}>{order.total.toFixed(2)} €</div>
                                                    <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '0.8rem', background: sc.bg, color: sc.color }}>
                                                        {order.status}
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                        <div style={{ borderTop: '1px solid var(--color-border)', padding: '10px 20px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                            <button
                                                onClick={() => handleRenewOrder(order)}
                                                style={{ background: 'none', border: '1px solid rgba(76,175,80,0.4)', borderRadius: '6px', color: '#4CAF50', padding: '6px 14px', cursor: 'pointer', fontSize: '0.8rem' }}
                                            >
                                                ↺ Re-commander
                                            </button>
                                            {order.status === 'Processing' && (
                                                <button
                                                    onClick={() => handleCancelOrder(order.id)}
                                                    style={{ background: 'none', border: '1px solid rgba(244,67,54,0.3)', borderRadius: '6px', color: '#f66', padding: '6px 14px', cursor: 'pointer', fontSize: '0.8rem' }}
                                                >
                                                    Annuler
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* ── ADDRESSES ── */}
            {tab === 'addresses' && (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h2 style={{ fontSize: '1.2rem', color: 'var(--color-text-muted)' }}>{addresses.length} adresse{addresses.length !== 1 ? 's' : ''}</h2>
                        <button onClick={() => setShowAddrForm(!showAddrForm)} style={{ padding: '8px 18px', background: 'var(--color-primary)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>
                            {showAddrForm ? '− Fermer' : '+ Ajouter'}
                        </button>
                    </div>

                    {showAddrForm && (
                        <form onSubmit={handleAddAddress} style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
                            <h3 style={{ marginBottom: '20px', fontSize: '1rem' }}>Nouvelle adresse</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                {[['Prénom', 'firstName'], ['Nom', 'lastName']].map(([l, k]) => (
                                    <div key={k}><label style={LABEL_STYLE}>{l}</label><input style={INPUT_STYLE} value={addrForm[k]} onChange={e => setAddrForm({ ...addrForm, [k]: e.target.value })} /></div>
                                ))}
                            </div>
                            <div style={{ marginBottom: '16px' }}><label style={LABEL_STYLE}>Adresse *</label><input required style={INPUT_STYLE} value={addrForm.street} onChange={e => setAddrForm({ ...addrForm, street: e.target.value })} placeholder="Rue, numéro" /></div>
                            <div style={{ marginBottom: '16px' }}><label style={LABEL_STYLE}>Complément</label><input style={INPUT_STYLE} value={addrForm.address2} onChange={e => setAddrForm({ ...addrForm, address2: e.target.value })} /></div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                <div><label style={LABEL_STYLE}>Code postal *</label><input required style={INPUT_STYLE} value={addrForm.zip} onChange={e => setAddrForm({ ...addrForm, zip: e.target.value })} /></div>
                                <div><label style={LABEL_STYLE}>Ville *</label><input required style={INPUT_STYLE} value={addrForm.city} onChange={e => setAddrForm({ ...addrForm, city: e.target.value })} /></div>
                                <div><label style={LABEL_STYLE}>Région</label><input style={INPUT_STYLE} value={addrForm.region} onChange={e => setAddrForm({ ...addrForm, region: e.target.value })} /></div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                                <div><label style={LABEL_STYLE}>Pays</label><input style={INPUT_STYLE} value={addrForm.country} onChange={e => setAddrForm({ ...addrForm, country: e.target.value })} /></div>
                                <div><label style={LABEL_STYLE}>Téléphone</label><input style={INPUT_STYLE} type="tel" value={addrForm.phone} onChange={e => setAddrForm({ ...addrForm, phone: e.target.value })} /></div>
                            </div>
                            <button type="submit" disabled={saving} style={{ padding: '12px 28px', background: 'var(--color-primary)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>
                                {saving ? 'Ajout...' : 'Ajouter l\'adresse'}
                            </button>
                        </form>
                    )}

                    <div style={{ display: 'grid', gap: '12px' }}>
                        {addresses.length === 0 && !showAddrForm && <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '40px' }}>Aucune adresse enregistrée.</p>}
                        {addresses.map(addr => (
                            <div key={addr.id} style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '10px', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ lineHeight: 1.7, color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
                                    <div style={{ fontWeight: '600', color: 'var(--color-text-primary)', marginBottom: '4px' }}>{addr.firstName} {addr.lastName}</div>
                                    <div>{addr.street}{addr.address2 ? `, ${addr.address2}` : ''}</div>
                                    <div>{addr.zip} {addr.city}{addr.region ? `, ${addr.region}` : ''}</div>
                                    <div>{addr.country}</div>
                                    {addr.phone && <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: '4px' }}>{addr.phone}</div>}
                                </div>
                                <button onClick={() => handleDeleteAddress(addr.id)} style={{ padding: '6px 14px', background: 'rgba(244,67,54,0.1)', border: '1px solid rgba(244,67,54,0.3)', borderRadius: '6px', color: '#f44', cursor: 'pointer', fontSize: '0.85rem', flexShrink: 0 }}>
                                    Supprimer
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── PROFILE ── */}
            {tab === 'profile' && (
                <div style={{ maxWidth: '480px' }}>
                    <form onSubmit={handleProfileSave}>
                        <h2 style={{ marginBottom: '24px', fontSize: '1.2rem', color: 'var(--color-text-muted)' }}>Informations personnelles</h2>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={LABEL_STYLE}>Nom complet</label>
                            <input style={INPUT_STYLE} value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} />
                        </div>
                        <div style={{ marginBottom: '32px' }}>
                            <label style={LABEL_STYLE}>Adresse email</label>
                            <input style={INPUT_STYLE} type="email" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} />
                        </div>

                        <h3 style={{ marginBottom: '16px', fontSize: '1rem', color: 'var(--color-text-muted)', borderTop: '1px solid var(--color-border)', paddingTop: '24px' }}>Changer le mot de passe</h3>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>Laissez vide si vous ne souhaitez pas changer votre mot de passe.</p>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={LABEL_STYLE}>Mot de passe actuel</label>
                            <input style={INPUT_STYLE} type="password" value={profileForm.currentPassword} onChange={e => setProfileForm({ ...profileForm, currentPassword: e.target.value })} />
                        </div>
                        <div style={{ marginBottom: '32px' }}>
                            <label style={LABEL_STYLE}>Nouveau mot de passe</label>
                            <input style={INPUT_STYLE} type="password" value={profileForm.newPassword} onChange={e => setProfileForm({ ...profileForm, newPassword: e.target.value })} />
                        </div>

                        <button type="submit" disabled={saving} style={{ padding: '13px 32px', background: saving ? 'var(--color-bg-tertiary)' : 'var(--color-primary)', border: 'none', borderRadius: '8px', color: saving ? 'var(--color-text-muted)' : 'white', cursor: saving ? 'default' : 'pointer', fontWeight: 'bold', fontSize: '1rem' }}>
                            {saving ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
                        </button>
                    </form>

                    {/* 2FA Section */}
                    <div style={{ marginTop: '40px', borderTop: '1px solid var(--color-border)', paddingTop: '28px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <div>
                                <h3 style={{ fontSize: '1rem', marginBottom: '4px' }}>Double authentification (2FA)</h3>
                                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                                    {twoFAEnabled ? '✅ Activé — votre compte est protégé.' : 'Protégez votre compte avec un code TOTP.'}
                                </p>
                            </div>
                            {twoFAEnabled ? (
                                <button onClick={() => setShowDisable2FA(!showDisable2FA)} style={{ padding: '8px 16px', background: 'rgba(244,67,54,0.1)', border: '1px solid rgba(244,67,54,0.3)', borderRadius: '8px', color: '#f66', cursor: 'pointer', fontSize: '0.85rem' }}>
                                    Désactiver
                                </button>
                            ) : (
                                <button onClick={handle2FASetup} disabled={twoFALoading || !!twoFASetupData} style={{ padding: '8px 16px', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '0.85rem' }}>
                                    {twoFALoading ? '...' : 'Configurer'}
                                </button>
                            )}
                        </div>

                        {/* Setup flow */}
                        {twoFASetupData && !twoFAEnabled && (
                            <div style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '10px', padding: '20px', marginTop: '16px' }}>
                                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: '16px' }}>
                                    1. Scannez ce QR code avec Google Authenticator ou Authy
                                </p>
                                <img src={twoFASetupData.qrCode} alt="QR Code 2FA" style={{ width: '180px', height: '180px', borderRadius: '8px', display: 'block', marginBottom: '16px' }} />
                                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginBottom: '20px' }}>
                                    Code manuel: <code style={{ color: 'var(--color-text-secondary)', letterSpacing: '0.1em' }}>{twoFASetupData.secret}</code>
                                </p>
                                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: '10px' }}>2. Entrez le code à 6 chiffres pour confirmer</p>
                                <form onSubmit={handle2FAEnable} style={{ display: 'flex', gap: '10px' }}>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={6}
                                        value={twoFAOtp}
                                        onChange={e => setTwoFAOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        placeholder="000000"
                                        style={{ ...INPUT_STYLE, width: '120px', textAlign: 'center', letterSpacing: '0.2em', fontSize: '1.1rem' }}
                                    />
                                    <button type="submit" disabled={twoFAOtp.length < 6 || twoFALoading} style={{ padding: '12px 20px', background: 'var(--color-primary)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>
                                        {twoFALoading ? '...' : 'Activer'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* Disable flow */}
                        {showDisable2FA && twoFAEnabled && (
                            <form onSubmit={handle2FADisable} style={{ background: 'var(--color-bg-secondary)', border: '1px solid rgba(244,67,54,0.2)', borderRadius: '10px', padding: '20px', marginTop: '16px', display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ ...LABEL_STYLE, marginBottom: '8px' }}>Code de votre application pour confirmer</label>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={6}
                                        value={twoFADisableOtp}
                                        onChange={e => setTwoFADisableOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        placeholder="000000"
                                        style={{ ...INPUT_STYLE, textAlign: 'center', letterSpacing: '0.2em', fontSize: '1.1rem' }}
                                    />
                                </div>
                                <button type="submit" disabled={twoFADisableOtp.length < 6 || twoFALoading} style={{ padding: '12px 20px', background: 'rgba(244,67,54,0.15)', border: '1px solid rgba(244,67,54,0.3)', borderRadius: '8px', color: '#f66', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                                    {twoFALoading ? '...' : 'Confirmer la désactivation'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
