import { Router } from "express";
import { useGuard } from "../middlewares";
import {
  generateCodes,
  sendCodes,
  sendOneCode,
  sendOneByEmail,
  listCodes,
  deleteUnused,
  deleteUnusedOne,
} from "../controllers/org-controllers/tracking-codes.controller";

const router = Router();

// All routes require an authenticated org session
router.get   ("/:orgId/:batchId",         useGuard, (req, res) => listCodes(req, res));
router.post  ("/:orgId/:batchId/generate", useGuard, (req, res) => generateCodes(req, res));
router.post  ("/:orgId/:batchId/send",      useGuard, (req, res) => sendCodes(req, res));
router.post  ("/:orgId/:batchId/send-one",         useGuard, (req, res) => sendOneCode(req, res));
router.post  ("/:orgId/:batchId/send-one-by-email",useGuard, (req, res) => sendOneByEmail(req, res));
router.delete("/:orgId/:batchId/unused",           useGuard, (req, res) => deleteUnused(req, res));
router.delete("/:orgId/:batchId/unused-one",       useGuard, (req, res) => deleteUnusedOne(req, res));

export { router as trackingCodesRouter };
