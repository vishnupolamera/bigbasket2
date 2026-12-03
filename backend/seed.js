import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from './models/Product.js';
dotenv.config();
const products = [
 { name:'Fresh Tomatoes', category:'Vegetables', description:'Juicy everyday tomatoes', price:32, unit:'500 g', image:'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=600&q=80', stock:50, featured:true },
 { name:'Farm Potatoes', category:'Vegetables', description:'Fresh potatoes for daily cooking', price:28, unit:'1 kg', image:'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80', stock:60 },
 { name:'Bananas', category:'Fruits', description:'Naturally sweet bananas', price:48, unit:'6 pcs', image:'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80', stock:40, featured:true },
 { name:'Red Apples', category:'Fruits', description:'Crisp red apples', price:149, unit:'4 pcs', image:'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80', stock:30 },
 { name:'Full Cream Milk', category:'Dairy', description:'Fresh dairy milk', price:34, unit:'500 ml', image:'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80', stock:70, featured:true },
 { name:'Brown Bread', category:'Bakery', description:'Soft whole wheat bread', price:45, unit:'1 loaf', image:'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80', stock:25 },
 { name:'Masala Oats', category:'Snacks', description:'Quick savory oats', price:25, unit:'40 g', image:'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=600&q=80', stock:35 },
 { name:'Orange Juice', category:'Beverages', description:'Refreshing fruit juice', price:99, unit:'1 L', image:'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=600&q=80', stock:20 }
];
try { await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bigbasket'); await Product.deleteMany({}); await Product.insertMany(products); console.log(`Seeded ${products.length} grocery products.`); }
catch (e) { console.error(e.message); process.exitCode = 1; }
finally { await mongoose.disconnect(); }
