import { Router } from 'express';
import { serializeWrite } from '../middleware/serializeWrites.js';
// Share the same CRUD route structure across all three resource controllers.
export function resourceRoutes(controller) {
  const router = Router();
  router.route('/').get(controller.list).post(serializeWrite(controller.create));
  router.route('/:id').get(controller.get).put(serializeWrite(controller.update)).delete(serializeWrite(controller.remove));
  return router;
}
