import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { roleGuard } from '../middlewares/roleGuard.js';
import userController from '../controllers/userController.js';
const router = Router();

router.use(auth(true), roleGuard('admin'));

router.get('/', userController.list);
router.get('/:id', userController.getById);
router.post('/', userController.create);
router.put('/:id', userController.update);
router.patch('/:id/status', userController.setStatus);
router.delete('/:id', userController.remove);

export default router;
