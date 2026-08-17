import { Router } from 'express';
import { listTransactionsHandler } from './transactions.controller';

const router = Router();

router.get('/', listTransactionsHandler);

export default router;
