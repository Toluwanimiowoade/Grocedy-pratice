import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectMongo, connectRedis, disconnectAll } from './config/database';
import authRouter from './api/auth/auth.route';
import productsRouter from './api/products/products.route';
import paymentsRouter from './api/payments/payments.route';
import transactionsRouter from './api/transactions/transactions.route';
import checkoutRouter from './api/checkout/checkout.route';
import webhookRouter from './api/webhooks/webhook.route';
import { errorInterceptor, notFoundInterceptor } from './libs/errors';
import { closePaymentQueue } from './libs/queues';
import { rateLimiter, requireAuth } from './libs/middleware';

dotenv.config();

const app = express();

const corsOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(
  express.json({
    verify: (req, _res, buf) => {
      (req as express.Request).rawBody = buf;
    },
  }),
);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/products', productsRouter);
app.use(
  '/api/v1/payments',
  requireAuth,
  rateLimiter({ max: 10, windowSeconds: 60, keyPrefix: 'rate_limit:payments' }),
  paymentsRouter,
);
app.use('/api/v1/transactions', requireAuth, transactionsRouter);
app.use(
  '/api/v1/checkout',
  requireAuth,
  rateLimiter({ max: 10, windowSeconds: 60 }),
  checkoutRouter,
);
app.use(
  '/api/v1/webhooks',
  rateLimiter({ max: 100, windowSeconds: 60, keyPrefix: 'rate_limit:webhook' }),
  webhookRouter,
);

app.use(notFoundInterceptor);
app.use(errorInterceptor);

const PORT = Number(process.env.PORT ?? 3000);

const start = async () => {
  await connectMongo();
  connectRedis();

  const server = app.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[server] ${signal} received, shutting down`);
    server.close(async () => {
      await closePaymentQueue();
      await disconnectAll();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

start().catch((err) => {
  console.error('[server] failed to start:', err);
  process.exit(1);
});
