import { HydratedDocument } from 'mongoose';
import { BaseRepository } from './base.repository';
import { UserModel } from '../models/User';
import { IUser } from '../types/user';

class UserRepository extends BaseRepository<IUser> {
  findByEmail(email: string): Promise<HydratedDocument<IUser> | null> {
    return this.model.findOne({ email: email.toLowerCase() }).exec();
  }
}

export const userRepository = new UserRepository(UserModel);
