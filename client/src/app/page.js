import Link from 'next/link';
import RecommendedProducts from '@/components/RecommendedProducts';

export default function Home() {
  return (
    <main>
      {/* Hero Section */}
      <section className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <h2 style={{ fontSize: '3rem', marginBottom: '20px' }}>Excellence Médicale</h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '40px', maxWidth: '600px', margin: '0 auto 40px' }}>
          Découvrez notre gamme de mobilier médical de pointe conçue pour les professionnels exigeants.
        </p>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
          <Link href="/shop" className="btn btn-primary">Voir les produits</Link>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="container" style={{ padding: '40px 0' }}>
        <h3>Nos Catégories</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>
          {[
            { name: 'Mobilier', img: 'Linear-gradient(#222,#111)' },
            { name: 'Diagnostic', img: 'Linear-gradient(#222,#111)' },
            { name: 'Hygiène', img: 'Linear-gradient(#222,#111)' }
          ].map((cat) => (
            <Link
              href={`/shop?category=${cat.name}`}
              key={cat.name}
              className="card"
              style={{
                height: '200px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                background: cat.img, // In real app, use real image bg
                border: '1px solid #333'
              }}
            >
              <span style={{ color: 'white', fontSize: '1.5rem', fontWeight: 'bold' }}>{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended Sytem */}
      <RecommendedProducts />
    </main>
  )
}
