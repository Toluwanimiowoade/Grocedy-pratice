import { Schema, model, Model } from 'mongoose';
import { IProduct } from '../types/product';

const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, default: 0, min: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

export const ProductModel: Model<IProduct> = model<IProduct>('Product', productSchema);
