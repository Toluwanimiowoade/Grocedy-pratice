import mongoose from 'mongoose';
import IORedis, { Redis, RedisOptions } from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

let redisClient: Redis | null = null;

export const connectMongo = async (): Promise<typeof mongoose> => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  mongoose.connection.on('connected', () => {
    console.log('[mongo] connected');
  });
  mongoose.connection.on('error', (err) => {
    console.error('[mongo] connection error:', err);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('[mongo] disconnected');
  });

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10_000,
    });
    console.log(`[mongo] host=${conn.connection.host} db=${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.error('[mongo] failed to connect:', err);
    throw err;
  }
};

export const connectRedis = (): Redis => {
  if (redisClient) return redisClient;

  const options: RedisOptions = {
    host: process.env.REDIS_HOST ?? '127.0.0.1',
    port: Number(process.env.REDIS_PORT ?? 6379),
    password: process.env.REDIS_PASSWORD || undefined,
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    retryStrategy: (times) => Math.min(times * 200, 5000),
  };

  redisClient = new IORedis(options);

  redisClient.on('connect', () => {
    console.log(`[redis] connecting to ${options.host}:${options.port}`);
  });
  redisClient.on('ready', () => {
    console.log('[redis] ready');
  });
  redisClient.on('error', (err) => {
    console.error('[redis] error:', err.message);
  });
  redisClient.on('close', () => {
    console.warn('[redis] connection closed');
  });
  redisClient.on('reconnecting', (delay: number) => {
    console.log(`[redis] reconnecting in ${delay}ms`);
  });

  return redisClient;
};

export const getRedis = (): Redis => {
  if (!redisClient) {
    throw new Error('Redis client not initialized. Call connectRedis() first.');
  }
  return redisClient;
};

export const disconnectAll = async (): Promise<void> => {
  await Promise.allSettled([
    mongoose.disconnect().then(() => console.log('[mongo] disconnected')),
    redisClient?.quit().then(() => console.log('[redis] disconnected')),
  ]);
  redisClient = null;
};
