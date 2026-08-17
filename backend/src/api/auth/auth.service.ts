import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { UserModel } from '../../libs/models/User';
import { WalletModel } from '../../libs/models/Wallet';
import { userRepository, walletRepository } from '../../libs/repositories';
import { ConflictError, NotFoundError, UnauthorizedError } from '../../libs/errors';
import { signAuthToken } from '../../libs/utils';
import { PublicUser } from '../../libs/types/user';
import {
  AuthResponseDto,
  LoginRequestDto,
  MeResponseDto,
  SignupRequestDto,
} from './auth.dto';

const DEMO_STARTING_BALANCE = Number(process.env.SIGNUP_DEMO_BALANCE ?? 100_000);

const toPublicUser = (doc: { _id: unknown; name: string; email: string; createdAt: Date }): PublicUser => ({
  id: String(doc._id),
  name: doc.name,
  email: doc.email,
  createdAt: doc.createdAt,
});

export const signup = async (input: SignupRequestDto): Promise<AuthResponseDto> => {
  const existing = await userRepository.findByEmail(input.email);
  if (existing) {
    throw new ConflictError('Email already registered');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const [user] = await UserModel.create(
      [{ name: input.name, email: input.email, passwordHash }],
      { session },
    );
    await WalletModel.create(
      [{ userId: user._id, balance: DEMO_STARTING_BALANCE }],
      { session },
    );
    await session.commitTransaction();

    const token = signAuthToken({ userId: String(user._id) });
    return {
      token,
      user: toPublicUser(user),
    };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    await session.endSession();
  }
};

export const login = async (input: LoginRequestDto): Promise<AuthResponseDto> => {
  const user = await UserModel.findOne({ email: input.email }).select('+passwordHash').exec();
  if (!user) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const ok = await bcrypt.compare(input.password, user.passwordHash);
  if (!ok) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const token = signAuthToken({ userId: String(user._id) });
  return {
    token,
    user: toPublicUser(user),
  };
};

export const getMe = async (userId: string): Promise<MeResponseDto> => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }
  const wallet = await walletRepository.findByUserId(userId);
  return {
    user: toPublicUser(user),
    walletBalance: wallet?.balance ?? 0,
  };
};
