import { Router } from 'express';
import { initiatePaymentHandler } from './payments.controller';

const router = Router();

router.post('/initiate', initiatePaymentHandler);

export default router;
