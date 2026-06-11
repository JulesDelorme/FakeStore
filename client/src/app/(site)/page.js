'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import RecommendedProducts from '@/components/RecommendedProducts';
import { useLang } from '@/context/LangContext';

const CATEGORY_IMAGES = {
    Mobilier: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80',
    Diagnostic: 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=600&q=80',
    Hygiène: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=600&q=80',
    Urgence: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&w=600&q=80',
};

export default function Home() {
    const { t } = useLang();
    const [categories, setCategories] = useState([]);
    const [carouselSlides, setCarouselSlides] = useState([]);
    const [activeSlide, setActiveSlide] = useState(0);

    useEffect(() => {
        fetch('/api/products?limit=100')
            .then(r => r.json())
            .then(data => {
                const cats = [...new Set((data.products || []).map(p => p.category))].filter(Boolean);
                setCategories(cats);
            })
            .catch(() => setCategories(['Mobilier', 'Diagnostic', 'Hygiène', 'Urgence']));

        fetch('/api/carousel')
            .then(r => r.json())
            .then(data => { if (Array.isArray(data) && data.length > 0) setCarouselSlides(data); })
            .catch(() => {});
    }, []);

    // Auto-advance carousel
    useEffect(() => {
        if (carouselSlides.length < 2) return;
        const timer = setInterval(() => setActiveSlide(i => (i + 1) % carouselSlides.length), 5000);
        return () => clearInterval(timer);
    }, [carouselSlides.length]);

    return (
        <div>
            {/* Hero / Carousel */}
            {carouselSlides.length > 0 ? (
                <section style={{ position: 'relative', overflow: 'hidden', minHeight: '420px' }}>
                    {carouselSlides.map((slide, i) => (
                        <div key={slide.id} style={{
                            position: i === 0 ? 'relative' : 'absolute', inset: 0,
                            opacity: i === activeSlide ? 1 : 0,
                            transition: 'opacity 0.6s ease',
                            background: slide.image ? `url(${slide.image}) center/cover no-repeat` : 'linear-gradient(135deg, var(--color-bg-primary) 0%, var(--color-bg-tertiary) 100%)',
                            padding: '100px 0 80px', zIndex: i === activeSlide ? 1 : 0,
                        }}>
                            {slide.image && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)' }} />}
                            <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                                <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: '20px', maxWidth: '700px', margin: '0 auto 20px' }}>
                                    {slide.title}
                                </h1>
                                {slide.subtitle && <p style={{ color: 'var(--color-text-secondary)', maxWidth: '500px', margin: '0 auto 36px', lineHeight: 1.7 }}>{slide.subtitle}</p>}
                                <Link href={slide.link || '/shop'} className="btn btn-primary" style={{ padding: '14px 36px', fontSize: '1rem' }}>
                                    {t('home.discover')}
                                </Link>
                            </div>
                        </div>
                    ))}
                    {/* Dots */}
                    {carouselSlides.length > 1 && (
                        <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', zIndex: 10 }}>
                            {carouselSlides.map((_, i) => (
                                <button key={i} onClick={() => setActiveSlide(i)} style={{ width: i === activeSlide ? '24px' : '8px', height: '8px', borderRadius: '4px', background: i === activeSlide ? 'white' : 'rgba(255,255,255,0.4)', border: 'none', cursor: 'pointer', transition: 'all 0.3s' }} />
                            ))}
                        </div>
                    )}
                </section>
            ) : (
            <section style={{ position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, var(--color-bg-primary) 0%, var(--color-bg-tertiary) 100%)', padding: '100px 0 80px' }}>
                <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                    <p style={{ color: 'var(--color-primary)', fontSize: '0.9rem', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '20px' }}>
                        Althea Systems — Matériel médical de pointe
                    </p>
                    <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: '24px', maxWidth: '700px', margin: '0 auto 24px' }}>
                        {t('home.hero_title')}
                    </h1>
                    <p style={{ color: 'var(--color-text-secondary)', maxWidth: '500px', margin: '0 auto 40px', lineHeight: 1.7 }}>
                        {t('home.hero_sub')}
                    </p>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link href="/shop" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>{t('home.discover')}</Link>
                        <Link href="/contact" className="btn btn-outline" style={{ padding: '14px 32px', fontSize: '1rem' }}>{t('nav.contact')}</Link>
                    </div>
                </div>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, #ffffff08 1px, transparent 1px)', backgroundSize: '32px 32px', pointerEvents: 'none' }} />
            </section>
            )}

            {/* Categories Grid */}
            <section className="container" style={{ padding: '80px 0' }}>
                <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '12px' }}>Nos catégories</h2>
                    <p style={{ color: 'var(--color-text-muted)' }}>Trouvez le matériel adapté à votre spécialité</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                    {(categories.length > 0 ? categories : ['Mobilier', 'Diagnostic', 'Hygiène', 'Urgence']).map(cat => (
                        <Link href={`/shop?category=${encodeURIComponent(cat)}`} key={cat} aria-label={`Voir les produits de la catégorie ${cat}`} style={{ textDecoration: 'none' }}>
                            <div style={{ position: 'relative', height: '200px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--color-border)', cursor: 'pointer', transition: 'transform 0.2s, border-color 0.2s' }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = 'var(--color-primary)'; }}
                                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'var(--color-border)'; }}>
                                {CATEGORY_IMAGES[cat] ? (
                                    <img src={CATEGORY_IMAGES[cat]} alt={cat} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.45)' }} />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #1a2a1a, #111)' }} />
                                )}
                                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                    <span style={{ color: 'white', fontSize: '1.4rem', fontWeight: 700 }}>{cat}</span>
                                    <span style={{ color: 'var(--color-primary)', fontSize: '0.85rem', marginTop: '8px' }}>Voir les produits →</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Top products section */}
            <section style={{ background: 'var(--color-bg-secondary)', padding: '80px 0', borderTop: '1px solid var(--color-border)' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                        <h2 style={{ fontSize: '2rem', marginBottom: '12px' }}>Les Top Produits du moment</h2>
                        <p style={{ color: 'var(--color-text-muted)' }}>Sélectionnés par notre équipe pour vous</p>
                    </div>
                    <RecommendedProducts />
                </div>
            </section>

            {/* Trust section */}
            <section className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px' }}>
                    {[
                        { icon: '🔒', title: 'Paiement sécurisé', desc: 'Chiffrement SSL & Stripe' },
                        { icon: '🚚', title: 'Livraison rapide', desc: '24-48h en France métropolitaine' },
                        { icon: '🏆', title: 'Certifié CE', desc: 'Conformité normes européennes' },
                        { icon: '📞', title: 'Support dédié', desc: 'Équipe disponible 5j/7' },
                    ].map(item => (
                        <div key={item.title}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }} aria-hidden="true">{item.icon}</div>
                            <div style={{ fontWeight: '600', marginBottom: '6px' }}>{item.title}</div>
                            <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{item.desc}</div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
