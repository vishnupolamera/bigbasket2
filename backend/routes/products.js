import { Router } from 'express';
import Product from '../models/Product.js';
const router = Router();
const adminOnly = (req, res, next) => {
  if (!process.env.ADMIN_API_KEY || req.headers['x-admin-key'] !== process.env.ADMIN_API_KEY) return res.status(401).json({ message: 'Admin key required' });
  next();
};
router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;
    if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };
    res.json(await Product.find(filter).sort({ featured: -1, name: 1 }));
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => { try { const item = await Product.findById(req.params.id); if (!item) return res.status(404).json({ message: 'Product not found' }); res.json(item); } catch (e) { next(e); } });
router.post('/', adminOnly, async (req, res, next) => { try { res.status(201).json(await Product.create(req.body)); } catch (e) { next(e); } });
router.put('/:id', adminOnly, async (req, res, next) => { try { const item = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!item) return res.status(404).json({ message: 'Product not found' }); res.json(item); } catch (e) { next(e); } });
router.delete('/:id', adminOnly, async (req, res, next) => { try { const item = await Product.findByIdAndDelete(req.params.id); if (!item) return res.status(404).json({ message: 'Product not found' }); res.json({ message: 'Product deleted' }); } catch (e) { next(e); } });
export default router;
