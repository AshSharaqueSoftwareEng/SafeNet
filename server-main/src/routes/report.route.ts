import { Router } from "express";
import { downloadCsvReport, downloadPdfReport } from "../controllers/org-controllers/report.controller";
import { useGuard } from "../middlewares/guard";

const router = Router();

// GET /api/reports/org/:orgId/csv?batchId=...
router.get("/org/:orgId/csv", useGuard, (req, res) => downloadCsvReport(req, res));

// GET /api/reports/org/:orgId/pdf?batchId=...
router.get("/org/:orgId/pdf", useGuard, (req, res) => downloadPdfReport(req, res));

export { router as reportRouter };
