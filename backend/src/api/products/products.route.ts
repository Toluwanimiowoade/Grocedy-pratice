import { Router } from 'express';
import { getProductHandler, listProductsHandler } from './products.controller';

const router = Router();

router.get('/', listProductsHandler);
router.get('/:id', getProductHandler);

export default router;
