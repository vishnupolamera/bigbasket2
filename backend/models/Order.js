import mongoose from 'mongoose';
const orderSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  customerEmail: { type: String, default: '' },
  address: { type: String, required: true },
  items: [{ productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, name: String, price: Number, quantity: Number, image: String }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['Placed', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled'], default: 'Placed' },
  paymentMethod: { type: String, default: 'Cash on delivery' }
}, { timestamps: true });
export default mongoose.model('Order', orderSchema);
