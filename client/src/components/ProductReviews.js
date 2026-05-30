'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { fetchAPI } from '@/lib/api';

export default function ProductReviews({ productId }) {
    const { user } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);   // review id being edited
    const [editRating, setEditRating] = useState(5);
    const [editComment, setEditComment] = useState('');
    const [editHover, setEditHover] = useState(0);
    const [deletingId, setDeletingId] = useState(null); // review id pending delete confirm

    const loadReviews = async () => {
        try {
            const data = await fetchAPI(`/reviews/${productId}`);
            setReviews(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        loadReviews();
    }, [productId]);

    const averageRating = reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : null;

    const startEdit = (review) => {
        setEditingId(review.id);
        setEditRating(review.rating);
        setEditComment(review.comment);
        setEditHover(0);
    };

    const cancelEdit = () => setEditingId(null);

    const saveEdit = async (id) => {
        try {
            await fetchAPI(`/reviews/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ rating: editRating, comment: editComment }),
            });
            setEditingId(null);
            loadReviews();
        } catch (err) {
            alert(err.message || 'Erreur lors de la modification');
        }
    };

    const confirmDelete = async (id) => {
        try {
            await fetchAPI(`/reviews/${id}`, { method: 'DELETE' });
            setDeletingId(null);
            loadReviews();
        } catch (err) {
            alert(err.message || 'Erreur lors de la suppression');
        }
    };

    const submitReview = async (e) => {
        e.preventDefault();
        if (!user) return;
        setSubmitting(true);
        try {
            // userId and userName are resolved server-side from the auth cookie —
            // we only send the data that the user actually typed.
            await fetchAPI('/reviews', {
                method: 'POST',
                body: JSON.stringify({ productId, rating, comment }),
            });
            setComment('');
            setRating(5);
            loadReviews();
        } catch (err) {
            alert(err.message || 'Erreur lors de l\'envoi');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{ marginTop: '60px', padding: '40px', background: 'linear-gradient(145deg, #111, #161616)', borderRadius: '16px', border: '1px solid #222' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <h2 style={{ fontSize: '1.8rem', margin: 0 }}>Avis Clients</h2>
                {averageRating && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', background: '#222', padding: '10px 20px', borderRadius: '50px' }}>
                        <span style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>{averageRating}</span>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <div style={{ color: '#FFD700', fontSize: '1.2rem' }}>{'★'.repeat(Math.round(averageRating))}</div>
                            <span style={{ fontSize: '0.8rem', color: '#888' }}>Basé sur {reviews.length} avis</span>
                        </div>
                    </div>
                )}
            </div>

            <div style={{ display: 'grid', gap: '20px', marginBottom: '50px' }}>
                {reviews.length === 0 && <p style={{ color: '#666' }}>Aucun avis pour le moment. Soyez le premier !</p>}
                {reviews.map(review => {
                    const isOwner = user && review.userId === user.id;
                    const isEditing = editingId === review.id;
                    const isDeleting = deletingId === review.id;

                    return (
                        <div key={review.id} style={{ padding: '20px', background: '#1a1a1a', borderRadius: '12px', border: `1px solid ${isEditing ? '#4CAF50' : '#333'}` }}>
                            {/* Header row */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ fontWeight: 'bold', color: 'white' }}>{review.userName}</div>
                                    <span style={{ fontSize: '0.7rem', background: '#2ecc71', color: '#000', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>Acheteur Vérifié</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <small style={{ color: '#666' }}>{new Date(review.date).toLocaleDateString()}</small>
                                    {isOwner && !isEditing && (
                                        <>
                                            <button onClick={() => startEdit(review)} style={{ background: 'none', border: '1px solid #444', color: '#aaa', padding: '3px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.78rem' }}>Modifier</button>
                                            {isDeleting ? (
                                                <>
                                                    <button onClick={() => confirmDelete(review.id)} style={{ background: '#F44336', border: 'none', color: 'white', padding: '3px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.78rem' }}>Confirmer</button>
                                                    <button onClick={() => setDeletingId(null)} style={{ background: 'none', border: '1px solid #444', color: '#aaa', padding: '3px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.78rem' }}>Annuler</button>
                                                </>
                                            ) : (
                                                <button onClick={() => setDeletingId(review.id)} style={{ background: 'none', border: '1px solid #F44336', color: '#F44336', padding: '3px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.78rem' }}>Supprimer</button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>

                            {isEditing ? (
                                /* ── Inline edit form ── */
                                <div style={{ marginTop: '8px' }}>
                                    <div style={{ display: 'flex', gap: '4px', marginBottom: '12px', cursor: 'pointer' }}>
                                        {[1,2,3,4,5].map(s => (
                                            <span key={s}
                                                style={{ fontSize: '1.6rem', color: (editHover || editRating) >= s ? '#FFD700' : '#444' }}
                                                onMouseEnter={() => setEditHover(s)}
                                                onMouseLeave={() => setEditHover(0)}
                                                onClick={() => setEditRating(s)}>★</span>
                                        ))}
                                    </div>
                                    <textarea
                                        value={editComment}
                                        onChange={e => setEditComment(e.target.value)}
                                        rows={3}
                                        style={{ width: '100%', padding: '10px', background: '#111', border: '1px solid #444', color: 'white', borderRadius: '6px', fontSize: '0.9rem', resize: 'vertical', boxSizing: 'border-box' }}
                                    />
                                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                                        <button onClick={() => saveEdit(review.id)} className="btn btn-primary" style={{ padding: '7px 18px', fontSize: '0.85rem' }}>Sauvegarder</button>
                                        <button onClick={cancelEdit} style={{ padding: '7px 18px', background: 'none', border: '1px solid #444', color: '#aaa', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}>Annuler</button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div style={{ color: '#FFD700', marginBottom: '10px', fontSize: '1.1rem' }}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div>
                                    <p style={{ color: '#ddd', lineHeight: '1.6', margin: 0 }}>{review.comment}</p>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>

            {user ? (
                <form onSubmit={submitReview} style={{ background: '#222', padding: '30px', borderRadius: '12px', border: '1px solid #333' }}>
                    <h3 style={{ marginBottom: '20px', color: 'white' }}>Partagez votre expérience</h3>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '10px', color: '#ccc' }}>Votre note</label>
                        <div style={{ display: 'flex', gap: '5px', cursor: 'pointer' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                    key={star}
                                    style={{ fontSize: '2rem', color: (hoverRating || rating) >= star ? '#FFD700' : '#444', transition: 'color 0.2s' }}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    onClick={() => setRating(star)}
                                >
                                    ★
                                </span>
                            ))}
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '10px', color: '#ccc' }}>Votre commentaire</label>
                        <textarea
                            required
                            rows="4"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Dites-nous ce que vous avez pensé de ce produit..."
                            style={{
                                width: '100%',
                                padding: '15px',
                                background: '#111',
                                border: '1px solid #444',
                                color: 'white',
                                borderRadius: '8px',
                                fontSize: '1rem',
                                resize: 'vertical'
                            }}
                        />
                    </div>

                    <button
                        disabled={submitting}
                        className="btn btn-primary"
                        style={{
                            padding: '12px 30px',
                            fontSize: '1rem',
                            opacity: submitting ? 0.7 : 1,
                            cursor: submitting ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {submitting ? 'Publication...' : 'Publier mon avis'}
                    </button>
                </form>
            ) : (
                <div style={{ textAlign: 'center', padding: '40px', background: '#1a1a1a', borderRadius: '12px', border: '1px dashed #444' }}>
                    <p style={{ color: '#888', marginBottom: '20px' }}>Vous devez être connecté pour laisser un avis.</p>
                    <a href="/login" className="btn btn-outline">Se connecter</a>
                </div>
            )}
        </div>
    );
}
