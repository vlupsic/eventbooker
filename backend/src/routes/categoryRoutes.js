import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { roleGuard } from '../middlewares/roleGuard.js';
import categoryController from '../controllers/categoryController.js';

const router = Router();

router.use(auth(true), roleGuard(['admin', 'event_creator']));

router.get('/', categoryController.list);
router.get('/:id', categoryController.getById);
router.post('/', categoryController.create);
router.put('/:id', categoryController.update);
router.delete('/:id', categoryController.remove);

export default router;
