// MOCKED CONTROLLER FOR DEMO STABILITY
const MOCKED_PRODUCTS = [
    // Mobilier
    { id: 1, name: 'Fauteuil Médical Ergonomique', price: 1250.00, category: 'Mobilier', description: 'Confort optimal pour les patients lors des consultations longues.', stock: 50, priority: 1, image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80' },
    { id: 2, name: 'Table d\'Examen Électrique', price: 2400.00, category: 'Mobilier', description: 'Réglable en hauteur avec commande au pied.', stock: 20, priority: 2, image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80' },
    { id: 4, name: 'Chariot de Soins Inox', price: 450.00, category: 'Mobilier', description: 'Robuste, hygiénique et facile à désinfecter.', stock: 100, priority: 0, image: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=800&q=80' },
    { id: 7, name: 'Tabouret à Roulettes', price: 120.00, category: 'Mobilier', description: 'Assise confortable pour praticien.', stock: 40, priority: 0, image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=800&q=80' },
    { id: 8, name: 'Armoire à Pharmacie Sécurisée', price: 850.00, category: 'Mobilier', description: 'Verrouillage électronique pour médicaments sensibles.', stock: 10, priority: 1, image: 'https://plus.unsplash.com/premium_photo-1661281397737-9b5d75b52beb?auto=format&fit=crop&w=800&q=80' },
    { id: 9, name: 'Paravent Médical 3 Pans', price: 180.00, category: 'Mobilier', description: 'Pour préserver l\'intimité du patient.', stock: 60, priority: 0, image: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=800&q=80' },

    // Diagnostic
    { id: 3, name: 'Lampe Scialytique LED', price: 890.00, category: 'Diagnostic', description: 'Éclairage haute précision sans ombre portée.', stock: 15, priority: 0, image: 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=800&q=80' },
    { id: 5, name: 'Échographe Portable', price: 5600.00, category: 'Diagnostic', description: 'Imagerie haute résolution, idéal pour urgences.', stock: 5, priority: 5, image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=800&q=80' },
    { id: 10, name: 'Otoscope Fibre Optique', price: 145.00, category: 'Diagnostic', description: 'Diagnostic ORL clair et précis.', stock: 200, priority: 0, image: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=800&q=80' },
    { id: 11, name: 'Stéthoscope Cardiologique', price: 220.00, category: 'Diagnostic', description: 'Acoustique exceptionnelle pour auscultation.', stock: 80, priority: 1, image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80' },
    { id: 12, name: 'Tensiomètre Électronique Pro', price: 135.00, category: 'Diagnostic', description: 'Mesure rapide et fiable.', stock: 150, priority: 0, image: 'https://images.unsplash.com/photo-1632053001889-130a082e6684?auto=format&fit=crop&w=800&q=80' },
    { id: 13, name: 'Oxymètre de Pouls', price: 45.00, category: 'Diagnostic', description: 'Mesure la saturation en oxygène.', stock: 300, priority: 0, image: 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?auto=format&fit=crop&w=800&q=80' },

    // Hygiène
    { id: 6, name: 'Autoclave Classe B', price: 3200.00, category: 'Hygiène', description: 'Stérilisation rapide et conforme aux normes.', stock: 8, priority: 0, image: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80' },
    { id: 14, name: 'Distributeur Gel Hydroalcoolique', price: 85.00, category: 'Hygiène', description: 'Automatique, sans contact.', stock: 500, priority: 0, image: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=800&q=80' },
    { id: 15, name: 'Set de Pansements Stériles (x100)', price: 25.00, category: 'Hygiène', description: 'Pour soins infirmiers courants.', stock: 1000, priority: 0, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80' },
    { id: 16, name: 'Gants d\'Examen Nitrile (Boîte)', price: 12.00, category: 'Hygiène', description: 'Sans latex, haute résistance.', stock: 2000, priority: 0, image: 'https://images.unsplash.com/photo-1584036561566-b93a901668d7?auto=format&fit=crop&w=800&q=80' },
    { id: 17, name: 'Drap d\'Examen Ouate (6 rouleaux)', price: 35.00, category: 'Hygiène', description: 'Absorbant et résistant.', stock: 200, priority: 0, image: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&w=800&q=80' },

    // Urgence
    { id: 18, name: 'Défibrillateur Automatique (DSA)', price: 1450.00, category: 'Urgence', description: 'Guide vocal, utilisable par tous.', stock: 30, priority: 5, image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=800&q=80' },
    { id: 19, name: 'Trousse de Secours Complète', price: 95.00, category: 'Urgence', description: 'Contient tout le nécessaire de premiers soins.', stock: 100, priority: 0, image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=800&q=80' },
    { id: 20, name: 'Brancard Pliable', price: 280.00, category: 'Urgence', description: 'Léger et robuste pour évacuations.', stock: 15, priority: 0, image: 'https://images.unsplash.com/photo-1516574187841-693083f94945?auto=format&fit=crop&w=800&q=80' },

    // Mobilité
    { id: 21, name: 'Fauteuil Roulant Pliable', price: 350.00, category: 'Mobilité', description: 'Léger, pliable et confortable pour usage quotidien.', stock: 40, priority: 2, image: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=800&q=80' },
    { id: 22, name: 'Déambulateur 4 Roues', price: 120.00, category: 'Mobilité', description: 'Avec siège et panier, idéal pour l\'extérieur.', stock: 60, priority: 0, image: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80' },
    { id: 23, name: 'Lève-Personne Hydraulique', price: 890.00, category: 'Mobilité', description: 'Facilite les transferts en toute sécurité.', stock: 10, priority: 0, image: 'https://plus.unsplash.com/premium_photo-1664303847960-586318f59035?auto=format&fit=crop&w=800&q=80' },
    { id: 24, name: 'Canne de Marche Ergonomique', price: 25.00, category: 'Mobilité', description: 'Poignée soft-touch et hauteur réglable.', stock: 200, priority: 0, image: 'https://images.unsplash.com/photo-1627850604058-52e40de1b8c3?auto=format&fit=crop&w=800&q=80' },
    { id: 25, name: 'Planche de Transfert', price: 45.00, category: 'Mobilité', description: 'Pour faciliter le passage lit-fauteuil.', stock: 50, priority: 0, image: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80' }
];

exports.getAllProducts = async (req, res) => {
    const { q, category } = req.query;
    let results = [...MOCKED_PRODUCTS];

    if (q) {
        results = results.filter(p => p.name.toLowerCase().includes(q.toLowerCase()));
    }
    if (category) {
        results = results.filter(p => p.category === category);
    }
    const { minPrice, maxPrice } = req.query;
    if (minPrice) {
        results = results.filter(p => p.price >= parseFloat(minPrice));
    }
    if (maxPrice) {
        results = results.filter(p => p.price <= parseFloat(maxPrice));
    }

    res.json(results);
};

exports.getProductById = async (req, res) => {
    const product = MOCKED_PRODUCTS.find(p => p.id === parseInt(req.params.id));
    if (!product) return res.status(404).json({ error: 'Product not found' });

    // Basic similar products (same category)
    const similar = MOCKED_PRODUCTS
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 4);

    res.json({ ...product, similar });
};

exports.getRecommendations = async (req, res) => {
    // Expects query param ?history=1,2,3
    const historyParam = req.query.history || '';
    const viewedIds = historyParam.split(',').map(Number);

    if (viewedIds.length === 0 || historyParam === '') {
        // Fallback: Return priority items
        return res.json(MOCKED_PRODUCTS.filter(p => p.priority > 0).slice(0, 4));
    }

    // Find most viewed category
    const viewedProducts = MOCKED_PRODUCTS.filter(p => viewedIds.includes(p.id));
    const categories = viewedProducts.map(p => p.category);

    if (categories.length === 0) {
        return res.json(MOCKED_PRODUCTS.filter(p => p.priority > 0).slice(0, 4));
    }

    const frequency = {};
    let maxFreq = 0;
    let mostViewedCategory = categories[0];

    categories.forEach(cat => {
        frequency[cat] = (frequency[cat] || 0) + 1;
        if (frequency[cat] > maxFreq) {
            maxFreq = frequency[cat];
            mostViewedCategory = cat;
        }
    });

    // Recommend products from this category, excluding already viewed ones
    let recommendations = MOCKED_PRODUCTS
        .filter(p => p.category === mostViewedCategory && !viewedIds.includes(p.id));

    // If not enough, fill with others
    if (recommendations.length < 4) {
        const others = MOCKED_PRODUCTS.filter(p => !viewedIds.includes(p.id) && p.category !== mostViewedCategory);
        recommendations = [...recommendations, ...others];
    }

    res.json(recommendations.slice(0, 4));
};
