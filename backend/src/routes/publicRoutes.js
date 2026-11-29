import { Router } from 'express';
import publicController from '../controllers/publicController.js';
import { optionalAuth } from '../middlewares/auth.js';
import { visitorIdentity } from '../middlewares/visitorIdentity.js';

const router = Router();

router.use(optionalAuth);
router.use(visitorIdentity('visitor_id'));

router.get('/latest', publicController.latest);
router.get('/most-viewed', publicController.mostViewed);
router.get('/most-reacted', publicController.mostReacted);

router.get('/categories', publicController.listCategories);
router.get('/categories/:id/events', publicController.listByCategory);

router.get('/search', publicController.search);
router.get('/events/:id', publicController.details);
router.get('/events/:id/comments', publicController.listComments);
router.post('/events/:id/comments', publicController.addComment);
router.post('/events/:id/react', publicController.reactEvent);
router.post('/comments/:commentId/react', publicController.reactComment);
router.get('/events/:id/related', publicController.related);

router.post('/events/:id/rsvp', publicController.rsvp);
router.get('/events/:id/rsvp-count', publicController.rsvpCount);

export default router;
