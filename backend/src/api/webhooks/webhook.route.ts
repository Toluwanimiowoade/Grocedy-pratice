import { Router } from 'express';
import { verifyPaystackSignature } from '../../libs/middleware';
import { paystackWebhookHandler } from './webhook.controller';

const router = Router();

router.post('/paystack', verifyPaystackSignature, paystackWebhookHandler);

export default router;
