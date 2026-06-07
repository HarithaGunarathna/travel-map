import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import * as controller from '../controllers/maps.controller';

const router = Router();

// All map routes require authentication.
router.use(requireAuth);

router.get('/', controller.listMaps);
router.post('/', controller.createMap);
router.get('/:id', controller.getMap);
router.patch('/:id', controller.updateMap);
router.delete('/:id', controller.deleteMap);

export default router;
