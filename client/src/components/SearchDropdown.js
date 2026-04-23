'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { fetchAPI } from '@/lib/api';

export default function SearchDropdown() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();
    const wrapperRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (query.length > 2) {
                fetchAPI(`/products?q=${encodeURIComponent(query)}`)
                    .then(data => {
                        const items = data.products || data;
                        setResults(items.slice(0, 5)); // Limit to 5
                        setIsOpen(true);
                    })
                    .catch(console.error);
            } else {
                setResults([]);
                setIsOpen(false);
            }
        }, 300); // Debounce

        return () => clearTimeout(timer);
    }, [query]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (query.trim()) {
            setIsOpen(false);
            router.push(`/shop?q=${encodeURIComponent(query)}`);
        }
    };

    const handleSelect = (id) => {
        setIsOpen(false);
        setQuery(''); // Optional: clear search
        router.push(`/shop/${id}`);
    };

    return (
        <div ref={wrapperRef} style={{ position: 'relative' }}>
            <form onSubmit={handleSearch}>
                <input
                    type="text"
                    placeholder="Rechercher..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length > 2 && setIsOpen(true)}
                    style={{
                        background: '#111',
                        border: '1px solid #333',
                        borderRadius: '20px',
                        padding: '8px 16px',
                        paddingRight: '35px',
                        color: 'white',
                        width: '250px', // Standard width
                        fontSize: '0.9rem',
                        transition: 'width 0.3s ease'
                    }}
                />
                <button type="submit" style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}>
                    🔍
                </button>
            </form>

            {isOpen && results.length > 0 && (
                <div style={{
                    position: 'absolute',
                    top: '120%',
                    left: 0,
                    right: 0,
                    background: '#0a0a0a',
                    border: '1px solid #333',
                    borderRadius: '12px',
                    padding: '8px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                    zIndex: 1000,
                    width: '300px' // Wider dropdown
                }}>
                    {results.map(product => (
                        <div
                            key={product.id}
                            onClick={() => handleSelect(product.id)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px',
                                cursor: 'pointer',
                                borderBottom: '1px solid #222',
                                transition: 'background 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#222'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                            <div style={{ width: '40px', height: '40px', position: 'relative', borderRadius: '4px', overflow: 'hidden', background: '#333' }}>
                                {product.image && <Image src={product.image} fill style={{ objectFit: 'cover' }} alt={product.name} />}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '0.9rem', color: 'white' }}>{product.name}</div>
                                <div style={{ fontSize: '0.8rem', color: '#888' }}>{product.price} €</div>
                            </div>
                        </div>
                    ))}
                    <div
                        onClick={handleSearch}
                        style={{ padding: '10px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-primary)', cursor: 'pointer', borderTop: '1px solid #333' }}
                    >
                        Voir tous les résultats
                    </div>
                </div>
            )}
        </div>
    );
}
