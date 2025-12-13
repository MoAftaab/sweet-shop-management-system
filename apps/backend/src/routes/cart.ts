import { Router } from 'express';
import * as cartController from '../controllers/cart';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.get('/', cartController.getCart);
router.post('/', cartController.addToCart);
router.put('/', cartController.updateCartItem);
router.delete('/:sweetId', cartController.removeFromCart);

export default router;
