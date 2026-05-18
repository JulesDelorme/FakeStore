'use client';
import { useState } from 'react';
import Link from 'next/link';
import SearchDropdown from '@/components/SearchDropdown';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { usePathname, useRouter } from 'next/navigation';
import AccessibilityToggle from '@/components/AccessibilityToggle';

export default function Header() {
    const { cartCount } = useCart();
    const { user } = useAuth();
    const { wishlist } = useWishlist();
    const pathname = usePathname();
    const router = useRouter();
    const isActive = (path) => pathname === path ? { color: 'white', borderBottom: '2px solid white' } : {};

    const AuthLink = ({ isActive }) => {
        if (user) {
            return <Link href="/account" style={{ ...isActive('/account'), paddingBottom: '4px', color: 'var(--color-primary)' }}>Mon Compte</Link>;
        } else {
            return <Link href="/login" style={{ ...isActive('/login'), paddingBottom: '4px' }}>Se connecter</Link>;
        }
    };

    return (
        <header style={{
            padding: '20px var(--spacing-md)',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            background: 'rgba(5,5,5,0.9)',
            backdropFilter: 'blur(10px)',
            zIndex: 100
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
                <Link href="/" style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '-1px' }}>
                    ALTHEA<span style={{ color: 'var(--color-text-secondary)' }}>.SYSTEMS</span>
                </Link>

                {/* Global Search Bar */}
                <SearchDropdown />
            </div>

            <nav aria-label="Navigation principale" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <AccessibilityToggle />
                <Link href="/shop" aria-current={pathname === '/shop' ? 'page' : undefined} style={{ ...isActive('/shop'), paddingBottom: '4px' }}>Catalogue</Link>
                <Link href="/contact" aria-current={pathname === '/contact' ? 'page' : undefined} style={{ ...isActive('/contact'), paddingBottom: '4px' }}>Contact</Link>
                {user?.role === 'ADMIN' && (
                    <Link href="/admin" aria-current={pathname === '/admin' ? 'page' : undefined} style={{ ...isActive('/admin'), paddingBottom: '4px', color: '#888' }}>Admin</Link>
                )}
                <AuthLink isActive={isActive} />

                {/* Wishlist Icon */}
                <Link
                    href="/shop"
                    onClick={(e) => { e.preventDefault(); alert('Wishlist Page coming soon! Items in wishlist: ' + wishlist.length); }}
                    aria-label={`Liste de souhaits (${wishlist.length} article${wishlist.length !== 1 ? 's' : ''})`}
                    style={{ position: 'relative', fontSize: '1.2rem', color: wishlist.length > 0 ? 'var(--color-primary)' : 'white' }}
                >
                    <span aria-hidden="true">♥</span>
                    {wishlist.length > 0 && (
                        <span aria-hidden="true" style={{ position: 'absolute', top: '-5px', right: '-5px', fontSize: '0.6rem', background: 'red', borderRadius: '50%', width: '12px', height: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            {wishlist.length}
                        </span>
                    )}
                </Link>

                <Link
                    href="/cart"
                    className="btn btn-outline"
                    aria-label={`Panier (${cartCount} article${cartCount !== 1 ? 's' : ''})`}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px' }}
                >
                    <span aria-hidden="true">Panier</span>
                    {cartCount > 0 && (
                        <>
                            <span aria-hidden="true" style={{
                                background: 'white',
                                color: 'black',
                                borderRadius: '50%',
                                width: '20px',
                                height: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '12px',
                                fontWeight: 'bold'
                            }}>
                                {cartCount}
                            </span>
                            <span className="sr-only">{cartCount} article{cartCount !== 1 ? 's' : ''} dans le panier</span>
                        </>
                    )}
                </Link>
            </nav>
        </header>
    );
}
