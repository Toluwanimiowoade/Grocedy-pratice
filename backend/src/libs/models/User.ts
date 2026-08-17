import { Schema, model, Model } from 'mongoose';
import { IUser } from '../types/user';

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    passwordHash: { type: String, required: true, select: false },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

export const UserModel: Model<IUser> = model<IUser>('User', userSchema);
