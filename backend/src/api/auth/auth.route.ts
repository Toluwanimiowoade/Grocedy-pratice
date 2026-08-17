import { Router } from 'express';
import { requireAuth } from '../../libs/middleware';
import { loginHandler, meHandler, signupHandler } from './auth.controller';

const router = Router();

router.post('/signup', signupHandler);
router.post('/login', loginHandler);
router.get('/me', requireAuth, meHandler);

export default router;
