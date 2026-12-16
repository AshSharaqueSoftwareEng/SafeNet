import { Router } from "express";
import {
  createBatch,
  getBatches,
  updateBatch,
  deleteBatch,
  getBatchStudents,
} from "../controllers/org-controllers/batch.controller";
import { useGuard } from "../middlewares/guard";

const router = Router();

// /api/batches/org/:orgId
router.get("/org/:orgId", useGuard, (req, res) => getBatches(req, res));
router.post("/org/:orgId", useGuard, (req, res) => createBatch(req, res));
router.put("/org/:orgId/:batchId", useGuard, (req, res) => updateBatch(req, res));
router.delete("/org/:orgId/:batchId", useGuard, (req, res) => deleteBatch(req, res));
router.get("/:batchId/students", useGuard, (req, res) => getBatchStudents(req, res));

export { router as batchRouter };
