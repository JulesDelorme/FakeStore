'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fetchAPI } from '@/lib/api';
import { getViewHistory } from '@/lib/history';
import { useCart } from '@/context/CartContext';
import Image from 'next/image';

export default function UpsellModal({ onClose, onProceed }) {
    const [products, setProducts] = useState([]);
    const { addToCart } = useCart();
    const [addedIds, setAddedIds] = useState([]);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const history = getViewHistory();
        const query = history.join(',');

        fetchAPI(`/products/recommendations?history=${query}`)
            .then(data => {
                setProducts(data.slice(0, 3));
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const handleAdd = (product) => {
        addToCart(product);
        setAddedIds([...addedIds, product.id]);
    };

    if (loading) return null; // Or a spinner

    if (products.length === 0) {
        onProceed(); // Skip if no recs
        return null;
    }

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)' }}>
            <div className="card" style={{ width: '90%', maxWidth: '800px', padding: '40px', position: 'relative', animation: 'slideUp 0.4s ease' }}>

                <h2 style={{ textAlign: 'center', marginBottom: '10px' }}>Un dernier petit truc ?</h2>
                <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', marginBottom: '30px' }}>Ces articles pourraient compléter votre commande.</p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                    {products.map(product => (
                        <div key={product.id} style={{ background: 'var(--color-bg-tertiary)', borderRadius: '8px', padding: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div style={{ aspectRatio: '1/1', background: 'var(--color-bg-secondary)', position: 'relative', borderRadius: '4px' }}>
                                {product.image && <Image src={product.image} fill style={{ objectFit: 'cover' }} alt={product.name} />}
                            </div>
                            <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{product.name}</div>
                            <div style={{ color: 'var(--color-accent)' }}>{product.price.toFixed(2)} €</div>
                            {addedIds.includes(product.id) ? (
                                <button disabled className="btn btn-outline" style={{ border: '1px solid #4CAF50', color: '#4CAF50', marginTop: 'auto' }}>Ajouté ✓</button>
                            ) : (
                                <button onClick={() => handleAdd(product)} className="btn btn-outline" style={{ marginTop: 'auto' }}>Ajouter</button>
                            )}
                        </div>
                    ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
                    <button onClick={onProceed} className="btn btn-primary" style={{ padding: '15px 50px', fontSize: '1.1rem' }}>
                        Continuer vers le paiement &rarr;
                    </button>
                </div>

                <button onClick={onClose} style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--color-text-secondary)', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <style jsx>{`
        @keyframes slideUp {
            from { transform: translateY(50px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
        </div>
    );
}
