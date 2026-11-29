import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { roleGuard } from '../middlewares/roleGuard.js';
import eventController from '../controllers/eventController.js';

const router = Router();

router.use(auth(true), roleGuard(['admin', 'event_creator']));

router.get('/', eventController.list);
router.get('/search', eventController.search);
router.get('/:id', eventController.getById);
router.post('/', eventController.create);
router.put('/:id', eventController.update);
router.delete('/:id', eventController.remove);

export default router;
