import { Router } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
const router = Router();
router.post('/', async (req, res, next) => {
  try {
    const { customerName, customerEmail, address, items, paymentMethod } = req.body;
    if (!customerName || !address || !Array.isArray(items) || !items.length) return res.status(400).json({ message: 'Name, address and cart items are required' });
    let total = 0; const verifiedItems = [];
    for (const cartItem of items) {
      const product = await Product.findById(cartItem.productId);
      const quantity = Number(cartItem.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ message: 'Invalid product or quantity' });
      if (product.stock < quantity) return res.status(400).json({ message: `Not enough stock for ${product.name}` });
      product.stock -= quantity; await product.save();
      total += product.price * quantity;
      verifiedItems.push({ productId: product._id, name: product.name, price: product.price, quantity, image: product.image });
    }
    const order = await Order.create({ customerName, customerEmail, address, items: verifiedItems, total: Number(total.toFixed(2)), paymentMethod: paymentMethod || 'Cash on delivery' });
    res.status(201).json(order);
  } catch (e) { next(e); }
});
router.get('/', async (_req, res, next) => { try { res.json(await Order.find().sort({ createdAt: -1 }).limit(100)); } catch (e) { next(e); } });
export default router;
