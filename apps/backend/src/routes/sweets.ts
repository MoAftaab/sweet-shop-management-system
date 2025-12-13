import { Router } from 'express';
import * as sweetsController from '../controllers/sweets';
import * as inventoryController from '../controllers/inventory';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', sweetsController.list);
router.get('/:id', sweetsController.get);

router.post('/', authenticateToken, requireAdmin, sweetsController.create);
router.put('/:id', authenticateToken, requireAdmin, sweetsController.update);
router.delete('/:id', authenticateToken, requireAdmin, sweetsController.remove);

import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

router.post('/:id/purchase', authenticateToken, inventoryController.purchase);
router.post('/:id/restock', authenticateToken, requireAdmin, inventoryController.restock);
router.post('/:id/image', authenticateToken, requireAdmin, upload.single('file'), sweetsController.uploadImage);

export default router;
