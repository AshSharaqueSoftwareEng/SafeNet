import { Router } from 'express';
import { TipController } from '../controllers/tip-controllers/ex-get-tip-content';

const router = Router();
const ctrl   = new TipController();

router.get('/active', (req, res) => ctrl.getActive(req, res)); // extension uses this
router.get('/',       (req, res) => ctrl.getAll(req, res));
router.post('/',      (req, res) => ctrl.create(req, res));
router.put('/:id',    (req, res) => ctrl.update(req, res));
router.delete('/:id', (req, res) => ctrl.delete(req, res));

export { router as tipRouter };