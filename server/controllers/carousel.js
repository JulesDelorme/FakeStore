const prisma = require('../prisma/client');

exports.getActiveSlides = async (req, res) => {
    try {
        const slides = await prisma.carouselSlide.findMany({
            where: { active: true },
            orderBy: { position: 'asc' },
        });
        res.json(slides);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch slides' });
    }
};

exports.getAllSlides = async (req, res) => {
    try {
        const slides = await prisma.carouselSlide.findMany({ orderBy: { position: 'asc' } });
        res.json(slides);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch slides' });
    }
};

exports.createSlide = async (req, res) => {
    try {
        const { title, subtitle, image, link, active, position } = req.body;
        if (!title) return res.status(400).json({ error: 'Title is required' });
        const slide = await prisma.carouselSlide.create({
            data: {
                title: String(title),
                subtitle: subtitle || '',
                image: image || null,
                link: link || '/shop',
                active: active !== false,
                position: parseInt(position) || 0,
            },
        });
        res.status(201).json(slide);
    } catch (err) {
        res.status(500).json({ error: 'Failed to create slide' });
    }
};

exports.updateSlide = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });
        const { title, subtitle, image, link, active, position } = req.body;
        const slide = await prisma.carouselSlide.update({
            where: { id },
            data: {
                ...(title != null && { title: String(title) }),
                ...(subtitle != null && { subtitle: String(subtitle) }),
                ...(image !== undefined && { image: image || null }),
                ...(link != null && { link: String(link) }),
                ...(active !== undefined && { active: Boolean(active) }),
                ...(position != null && { position: parseInt(position) }),
            },
        });
        res.json(slide);
    } catch (err) {
        if (err.code === 'P2025') return res.status(404).json({ error: 'Slide not found' });
        res.status(500).json({ error: 'Failed to update slide' });
    }
};

exports.deleteSlide = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });
        await prisma.carouselSlide.delete({ where: { id } });
        res.json({ success: true });
    } catch (err) {
        if (err.code === 'P2025') return res.status(404).json({ error: 'Slide not found' });
        res.status(500).json({ error: 'Failed to delete slide' });
    }
};
