import { Router } from "express";
import { getOrgAnalytics, getStudentAnalytics } from "../controllers/org-controllers/analytics.controller";
import { useGuard } from "../middlewares/guard";

const router = Router();

router.get("/org/:orgId", useGuard, (req, res) => getOrgAnalytics(req, res));
router.get("/org/:orgId/student/:studentId", useGuard, (req, res) => getStudentAnalytics(req, res));

export { router as analyticsRouter };
