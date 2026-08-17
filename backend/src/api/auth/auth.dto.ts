import { PublicUser } from '../../libs/types/user';

export interface SignupRequestDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface AuthResponseDto {
  token: string;
  user: PublicUser;
}

export interface MeResponseDto {
  user: PublicUser;
  walletBalance: number;
}
