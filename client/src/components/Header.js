'use client';
import { useState } from 'react';
import Link from 'next/link';
import SearchDropdown from '@/components/SearchDropdown';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { usePathname, useRouter } from 'next/navigation';
import AccessibilityToggle from '@/components/AccessibilityToggle';
import { useLang } from '@/context/LangContext';

const LANG_FLAGS = { fr: '🇫🇷', en: '🇬🇧', ar: '🇸🇦' };

export default function Header() {
    const { cartCount } = useCart();
    const { user } = useAuth();
    const { wishlist } = useWishlist();
    const pathname = usePathname();
    const { lang, changeLang, t } = useLang();
    const [langOpen, setLangOpen] = useState(false);

    const isActive = (path) => pathname === path ? { color: 'white', borderBottom: '2px solid white' } : {};

    const AuthLink = () => {
        if (user) {
            return <Link href="/account" style={{ ...isActive('/account'), paddingBottom: '4px', color: 'var(--color-primary)' }}>{t('nav.account')}</Link>;
        } else {
            return <Link href="/login" style={{ ...isActive('/login'), paddingBottom: '4px' }}>{t('nav.login')}</Link>;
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
                <SearchDropdown />
            </div>

            <nav aria-label="Navigation principale" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <AccessibilityToggle />

                {/* Language switcher */}
                <div style={{ position: 'relative' }}>
                    <button
                        onClick={() => setLangOpen(!langOpen)}
                        aria-label="Change language"
                        style={{
                            background: 'none', border: '1px solid #333', color: '#aaa',
                            padding: '4px 10px', borderRadius: '4px', cursor: 'pointer',
                            fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px'
                        }}
                    >
                        {LANG_FLAGS[lang]} {lang.toUpperCase()}
                    </button>
                    {langOpen && (
                        <div style={{
                            position: 'absolute', top: '110%', right: 0, background: '#111',
                            border: '1px solid #333', borderRadius: '6px', overflow: 'hidden',
                            zIndex: 200, minWidth: '110px'
                        }}>
                            {['fr', 'en', 'ar'].map((l) => (
                                <button
                                    key={l}
                                    onClick={() => { changeLang(l); setLangOpen(false); }}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        width: '100%', padding: '8px 14px', background: lang === l ? '#222' : 'none',
                                        border: 'none', color: lang === l ? 'white' : '#aaa',
                                        cursor: 'pointer', fontSize: '0.85rem', textAlign: 'left'
                                    }}
                                >
                                    {LANG_FLAGS[l]} {t(`lang.${l}`)}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <Link href="/shop" aria-current={pathname === '/shop' ? 'page' : undefined} style={{ ...isActive('/shop'), paddingBottom: '4px' }}>{t('nav.catalogue')}</Link>
                <Link href="/contact" aria-current={pathname === '/contact' ? 'page' : undefined} style={{ ...isActive('/contact'), paddingBottom: '4px' }}>{t('nav.contact')}</Link>
                {user?.role === 'ADMIN' && (
                    <Link href="/admin" aria-current={pathname === '/admin' ? 'page' : undefined} style={{ ...isActive('/admin'), paddingBottom: '4px', color: '#888' }}>{t('nav.admin')}</Link>
                )}
                <AuthLink />

                {/* Wishlist Icon */}
                <Link
                    href="/shop"
                    onClick={(e) => { e.preventDefault(); alert('Wishlist: ' + wishlist.length + ' items'); }}
                    aria-label={`${t('nav.wishlist')} (${wishlist.length})`}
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
                    aria-label={`${t('nav.cart')} (${cartCount})`}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px' }}
                >
                    <span aria-hidden="true">{t('nav.cart')}</span>
                    {cartCount > 0 && (
                        <span aria-hidden="true" style={{
                            background: 'white', color: 'black', borderRadius: '50%',
                            width: '20px', height: '20px', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            fontSize: '12px', fontWeight: 'bold'
                        }}>
                            {cartCount}
                        </span>
                    )}
                </Link>
            </nav>
        </header>
    );
}
