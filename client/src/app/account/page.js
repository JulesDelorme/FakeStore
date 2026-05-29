'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { fetchAPI } from '@/lib/api';
import Link from 'next/link';

const TAB_STYLE = (active) => ({
    padding: '10px 20px',
    background: 'none',
    border: 'none',
    borderBottom: `2px solid ${active ? '#4CAF50' : 'transparent'}`,
    color: active ? 'white' : '#666',
    cursor: 'pointer',
    fontSize: '0.95rem',
    transition: 'color 0.2s',
});

const INPUT_STYLE = {
    width: '100%',
    padding: '12px 14px',
    background: '#111',
    border: '1px solid #333',
    borderRadius: '8px',
    color: 'white',
    fontSize: '0.95rem',
    boxSizing: 'border-box',
};

const LABEL_STYLE = { display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#aaa' };

export default function AccountPage() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();
    const [tab, setTab] = useState('orders');
    const [orders, setOrders] = useState([]);
    const [addresses, setAddresses] = useState([]);
    const [profileForm, setProfileForm] = useState({ name: '', email: '', currentPassword: '', newPassword: '' });
    const [addrForm, setAddrForm] = useState({ firstName: '', lastName: '', street: '', address2: '', city: '', region: '', zip: '', country: 'France', phone: '' });
    const [showAddrForm, setShowAddrForm] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!loading && !user) router.push('/login');
        if (user) {
            setProfileForm(f => ({ ...f, name: user.name, email: user.email }));
            loadOrders();
            loadAddresses();
        }
    }, [user, loading]);

    const loadOrders = () =>
        fetchAPI(`/orders/user/${user.id}`).then(setOrders).catch(console.error);

    const loadAddresses = () =>
        fetchAPI('/auth/addresses').then(setAddresses).catch(console.error);

    const showMsg = (text, isError = false) => {
        setFeedback({ text, isError });
        setTimeout(() => setFeedback(null), 3500);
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

    if (loading || !user) return <div className="container" style={{ padding: '80px 0', textAlign: 'center', color: '#666' }}>Chargement...</div>;

    return (
        <div className="container" style={{ padding: '60px 0', maxWidth: '900px' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div>
                    <h1 style={{ fontSize: '2rem' }}>Mon Compte</h1>
                    <p style={{ color: '#666', marginTop: '4px' }}>{user.email}</p>
                </div>
                <button onClick={logout} style={{ padding: '10px 20px', background: 'none', border: '1px solid rgba(244,67,54,0.4)', borderRadius: '8px', color: '#f44', cursor: 'pointer' }}>Déconnexion</button>
            </div>

            {/* Email not verified banner */}
            {user && user.emailVerified === false && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255,152,0,0.08)', border: '1px solid rgba(255,152,0,0.3)', borderRadius: '8px', color: '#FF9800', marginBottom: '20px', fontSize: '0.9rem', gap: '12px', flexWrap: 'wrap' }}>
                    <span>⚠️ Votre adresse email n'est pas vérifiée.</span>
                    <button onClick={handleResendVerification} style={{ background: 'none', border: '1px solid rgba(255,152,0,0.5)', borderRadius: '6px', color: '#FF9800', padding: '6px 14px', cursor: 'pointer', fontSize: '0.85rem', flexShrink: 0 }}>
                        Renvoyer l'email
                    </button>
                </div>
            )}

            {/* Feedback banner */}
            {feedback && (
                <div style={{ padding: '12px 16px', background: feedback.isError ? 'rgba(244,67,54,0.1)' : 'rgba(76,175,80,0.1)', border: `1px solid ${feedback.isError ? 'rgba(244,67,54,0.3)' : 'rgba(76,175,80,0.3)'}`, borderRadius: '8px', color: feedback.isError ? '#f66' : '#4CAF50', marginBottom: '24px', fontSize: '0.9rem' }}>
                    {feedback.text}
                </div>
            )}

            {/* Tabs */}
            <div role="tablist" aria-label="Sections du compte" style={{ display: 'flex', gap: '4px', borderBottom: '1px solid #222', marginBottom: '32px' }}>
                {[['orders', 'Mes commandes'], ['addresses', 'Mes adresses'], ['profile', 'Mon profil']].map(([k, l]) => (
                    <button
                        key={k}
                        id={`tab-${k}`}
                        role="tab"
                        aria-selected={tab === k}
                        aria-controls={`panel-${k}`}
                        onClick={() => setTab(k)}
                        style={TAB_STYLE(tab === k)}
                    >
                        {l}
                    </button>
                ))}
            </div>

            {/* ── ORDERS ── */}
            {tab === 'orders' && (
                <div id="panel-orders" role="tabpanel" aria-labelledby="tab-orders">
                    <h2 style={{ marginBottom: '20px', fontSize: '1.2rem', color: '#888' }}>{orders.length} commande{orders.length !== 1 ? 's' : ''}</h2>
                    {orders.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 0', color: '#555' }}>
                            <p style={{ marginBottom: '20px' }}>Aucune commande pour le moment.</p>
                            <Link href="/shop" className="btn btn-primary">Découvrir le catalogue</Link>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '12px' }}>
                            {orders.map(order => (
                                <div key={order.id} style={{ background: '#111', border: '1px solid #222', borderRadius: '10px', overflow: 'hidden' }}>
                                    <Link href={`/account/orders/${order.id}`} style={{ textDecoration: 'none', display: 'block', padding: '20px', transition: 'background 0.2s' }}
                                        onMouseEnter={e => e.currentTarget.style.background = '#161616'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <div style={{ fontWeight: '600', marginBottom: '4px', color: 'white' }}>Commande #{order.id}</div>
                                                <div style={{ color: '#666', fontSize: '0.85rem' }}>{new Date(order.createdAt).toLocaleDateString('fr-FR')} · {order.items?.length || 0} article{order.items?.length !== 1 ? 's' : ''}</div>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontWeight: 'bold', color: '#4CAF50', marginBottom: '4px' }}>{order.total.toFixed(2)} €</div>
                                                <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '0.8rem', background: order.status === 'Delivered' ? 'rgba(76,175,80,0.15)' : order.status === 'Cancelled' ? 'rgba(244,67,54,0.15)' : 'rgba(255,152,0,0.15)', color: order.status === 'Delivered' ? '#4CAF50' : order.status === 'Cancelled' ? '#f66' : '#FF9800' }}>
                                                    {order.status}
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                    {order.status === 'Processing' && (
                                        <div style={{ borderTop: '1px solid #1a1a1a', padding: '10px 20px', display: 'flex', justifyContent: 'flex-end' }}>
                                            <button
                                                onClick={() => handleCancelOrder(order.id)}
                                                style={{ background: 'none', border: '1px solid rgba(244,67,54,0.3)', borderRadius: '6px', color: '#f66', padding: '6px 14px', cursor: 'pointer', fontSize: '0.8rem' }}
                                            >
                                                Annuler la commande
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ── ADDRESSES ── */}
            {tab === 'addresses' && (
                <div id="panel-addresses" role="tabpanel" aria-labelledby="tab-addresses">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h2 style={{ fontSize: '1.2rem', color: '#888' }}>{addresses.length} adresse{addresses.length !== 1 ? 's' : ''}</h2>
                        <button onClick={() => setShowAddrForm(!showAddrForm)}
                            style={{ padding: '8px 18px', background: '#4CAF50', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>
                            {showAddrForm ? '− Fermer' : '+ Ajouter'}
                        </button>
                    </div>

                    {showAddrForm && (
                        <form onSubmit={handleAddAddress} style={{ background: '#111', border: '1px solid #333', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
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
                            <button type="submit" disabled={saving} style={{ padding: '12px 28px', background: '#4CAF50', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>
                                {saving ? 'Ajout...' : 'Ajouter l\'adresse'}
                            </button>
                        </form>
                    )}

                    <div style={{ display: 'grid', gap: '12px' }}>
                        {addresses.length === 0 && !showAddrForm && <p style={{ color: '#555', textAlign: 'center', padding: '40px' }}>Aucune adresse enregistrée.</p>}
                        {addresses.map(addr => (
                            <div key={addr.id} style={{ background: '#111', border: '1px solid #222', borderRadius: '10px', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ lineHeight: 1.7, color: '#ccc', fontSize: '0.95rem' }}>
                                    <div style={{ fontWeight: '600', color: 'white', marginBottom: '4px' }}>{addr.firstName} {addr.lastName}</div>
                                    <div>{addr.street}{addr.address2 ? `, ${addr.address2}` : ''}</div>
                                    <div>{addr.zip} {addr.city}{addr.region ? `, ${addr.region}` : ''}</div>
                                    <div>{addr.country}</div>
                                    {addr.phone && <div style={{ color: '#666', fontSize: '0.85rem', marginTop: '4px' }}>{addr.phone}</div>}
                                </div>
                                <button onClick={() => handleDeleteAddress(addr.id)}
                                    style={{ padding: '6px 14px', background: 'rgba(244,67,54,0.1)', border: '1px solid rgba(244,67,54,0.3)', borderRadius: '6px', color: '#f44', cursor: 'pointer', fontSize: '0.85rem', flexShrink: 0 }}>
                                    Supprimer
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── PROFILE ── */}
            {tab === 'profile' && (
                <form id="panel-profile" role="tabpanel" aria-labelledby="tab-profile" onSubmit={handleProfileSave} style={{ maxWidth: '480px' }}>
                    <h2 style={{ marginBottom: '24px', fontSize: '1.2rem', color: '#888' }}>Informations personnelles</h2>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={LABEL_STYLE}>Nom complet</label>
                        <input style={INPUT_STYLE} value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} />
                    </div>
                    <div style={{ marginBottom: '32px' }}>
                        <label style={LABEL_STYLE}>Adresse email</label>
                        <input style={INPUT_STYLE} type="email" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} />
                    </div>

                    <h3 style={{ marginBottom: '16px', fontSize: '1rem', color: '#888', borderTop: '1px solid #222', paddingTop: '24px' }}>Changer le mot de passe</h3>
                    <p style={{ color: '#555', fontSize: '0.85rem', marginBottom: '16px' }}>Laissez vide si vous ne souhaitez pas changer votre mot de passe.</p>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={LABEL_STYLE}>Mot de passe actuel</label>
                        <input style={INPUT_STYLE} type="password" value={profileForm.currentPassword} onChange={e => setProfileForm({ ...profileForm, currentPassword: e.target.value })} />
                    </div>
                    <div style={{ marginBottom: '32px' }}>
                        <label style={LABEL_STYLE}>Nouveau mot de passe</label>
                        <input style={INPUT_STYLE} type="password" value={profileForm.newPassword} onChange={e => setProfileForm({ ...profileForm, newPassword: e.target.value })} />
                    </div>

                    <button type="submit" disabled={saving}
                        style={{ padding: '13px 32px', background: saving ? '#333' : '#4CAF50', border: 'none', borderRadius: '8px', color: 'white', cursor: saving ? 'default' : 'pointer', fontWeight: 'bold', fontSize: '1rem' }}>
                        {saving ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
                    </button>
                </form>
            )}
        </div>
    );
}
