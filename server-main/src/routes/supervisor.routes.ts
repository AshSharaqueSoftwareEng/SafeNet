// routes/supervisorRoutes.ts

import { NextFunction, Router } from "express";
import {
  getAllSupervisors,
  createSupervisor,
  updateSupervisor,
  deleteSupervisor,
  resendInvite,
  getBatchSupervisors,
  assignSupervisorToBatch,
  unassignSupervisorFromBatch,
  acceptInvite,
  getSupervisorMe,
  getSupervisorBatches,
  getSupervisorStudents,
  changeSupervisorPassword,
} from "../controllers/supervisorController";

import { AuthenticatedRequest, useGuard } from "../middlewares";
import { Response } from "express";
const router = Router();

// ── PUBLIC ────────────────────────────────────────────────────────────────────
router.post("/accept-invite", acceptInvite);

// ── SUPERVISOR SELF ───────────────────────────────────────────────────────────
router.get ("/me",                           useGuard, getSupervisorMe);
router.get ("/my-batches",                   useGuard, getSupervisorBatches);
router.get ("/my-batches/:batchId/students", useGuard, getSupervisorStudents);
router.post("/change-password",              useGuard, changeSupervisorPassword);


const requireOrg = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const role = req.user?.effectiveRole ?? req.user?.role;
  if (!["organization", "admin"].includes(role)) {
    return res.status(403).json({ success: false, message: "Access denied" });
  }
  next();
};

// ── PROTECTED — organisation admin only ──────────────────────────────────────

// Supervisor CRUD
router.get(   "/org/:orgId",                             useGuard, requireOrg, getAllSupervisors);
router.post(  "/org/:orgId",                             useGuard, requireOrg, createSupervisor);
router.put(   "/org/:orgId/:supervisorId",               useGuard, requireOrg, updateSupervisor);
router.delete("/org/:orgId/:supervisorId",               useGuard, requireOrg, deleteSupervisor);
router.post(  "/org/:orgId/:supervisorId/resend-invite", useGuard, requireOrg, resendInvite);

// Batch ↔ Supervisor assignments
router.get(   "/org/:orgId/batch/:batchId",                       useGuard, requireOrg, getBatchSupervisors);
router.post(  "/org/:orgId/batch/:batchId",                       useGuard, requireOrg, assignSupervisorToBatch);
router.delete("/org/:orgId/batch/:batchId/:supervisorId",         useGuard, requireOrg, unassignSupervisorFromBatch);

export default router;