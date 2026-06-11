'use client';
import { useState } from 'react';
import Link from 'next/link';
import SearchDropdown from '@/components/SearchDropdown';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { useTheme } from '@/context/ThemeContext';
import { usePathname } from 'next/navigation';
import AccessibilityToggle from '@/components/AccessibilityToggle';
import { useLang } from '@/context/LangContext';

const LANG_FLAGS = { fr: '🇫🇷', en: '🇬🇧', ar: '🇸🇦' };

export default function Header() {
    const { cartCount } = useCart();
    const { user } = useAuth();
    const { wishlist } = useWishlist();
    const { theme, toggleTheme } = useTheme();
    const pathname = usePathname();
    const { lang, changeLang, t } = useLang();
    const [langOpen, setLangOpen] = useState(false);

    const isActive = (path) => pathname === path
        ? { color: 'var(--color-text-primary)', borderBottom: '2px solid var(--color-text-primary)' }
        : {};

    return (
        <header style={{
            padding: '20px var(--spacing-md)',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            background: 'var(--color-header-bg)',
            backdropFilter: 'blur(10px)',
            zIndex: 100,
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
                <Link href="/" style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '-1px' }}>
                    ALTHEA<span style={{ color: 'var(--color-text-secondary)' }}>.SYSTEMS</span>
                </Link>
                <SearchDropdown />
            </div>

            <nav aria-label="Navigation principale" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <AccessibilityToggle />

                {/* Theme toggle */}
                <button
                    onClick={toggleTheme}
                    aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
                    title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
                    style={{
                        background: 'none',
                        border: '1px solid var(--color-border)',
                        color: 'var(--color-text-secondary)',
                        padding: '4px 10px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'all 0.2s ease',
                    }}
                >
                    {theme === 'dark' ? '☀️' : '🌙'}
                </button>

                {/* Language switcher */}
                <div style={{ position: 'relative' }}>
                    <button
                        onClick={() => setLangOpen(!langOpen)}
                        aria-label="Change language"
                        style={{
                            background: 'none', border: '1px solid var(--color-border)',
                            color: 'var(--color-text-secondary)',
                            padding: '4px 10px', borderRadius: '4px', cursor: 'pointer',
                            fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px',
                        }}
                    >
                        {LANG_FLAGS[lang]} {lang.toUpperCase()}
                    </button>
                    {langOpen && (
                        <div style={{
                            position: 'absolute', top: '110%', right: 0,
                            background: 'var(--color-dropdown-bg)',
                            border: '1px solid var(--color-border)',
                            borderRadius: '6px', overflow: 'hidden',
                            zIndex: 200, minWidth: '110px',
                        }}>
                            {['fr', 'en', 'ar'].map((l) => (
                                <button
                                    key={l}
                                    onClick={() => { changeLang(l); setLangOpen(false); }}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        width: '100%', padding: '8px 14px',
                                        background: lang === l ? 'var(--color-dropdown-item-active)' : 'none',
                                        border: 'none',
                                        color: lang === l ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                                        cursor: 'pointer', fontSize: '0.85rem', textAlign: 'left',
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
                    <Link href="/admin" aria-current={pathname === '/admin' ? 'page' : undefined} style={{ ...isActive('/admin'), paddingBottom: '4px', color: 'var(--color-text-muted)' }}>{t('nav.admin')}</Link>
                )}
                {user
                    ? <Link href="/account" style={{ ...isActive('/account'), paddingBottom: '4px', color: 'var(--color-primary)' }}>{t('nav.account')}</Link>
                    : <Link href="/login" style={{ ...isActive('/login'), paddingBottom: '4px' }}>{t('nav.login')}</Link>
                }

                {/* Wishlist icon */}
                <Link
                    href="/wishlist"
                    aria-label={`${t('nav.wishlist')} (${wishlist.length})`}
                    style={{ position: 'relative', fontSize: '1.2rem', color: wishlist.length > 0 ? '#e53e3e' : 'var(--color-text-primary)' }}
                >
                    <span aria-hidden="true">♥</span>
                    {wishlist.length > 0 && (
                        <span aria-hidden="true" style={{
                            position: 'absolute', top: '-5px', right: '-5px',
                            fontSize: '0.6rem', background: '#e53e3e', color: 'white',
                            borderRadius: '50%', width: '14px', height: '14px',
                            display: 'flex', justifyContent: 'center', alignItems: 'center',
                            fontWeight: 'bold',
                        }}>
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
                            background: 'var(--color-accent)', color: 'var(--color-bg-primary)',
                            borderRadius: '50%', width: '20px', height: '20px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '12px', fontWeight: 'bold',
                        }}>
                            {cartCount}
                        </span>
                    )}
                </Link>
            </nav>
        </header>
    );
}
