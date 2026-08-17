import { Router } from 'express';
import { checkoutHandler } from './checkout.controller';

const router = Router();

router.post('/', checkoutHandler);

export default router;
