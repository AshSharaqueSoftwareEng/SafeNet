import { Router } from 'express';
import { ExtensionUserController } from '../controllers/tip-controllers/ex-user.controller'
import { ExtensionContentController } from '../controllers/tip-controllers/ex-content.controller';
import { activateCode } from '../controllers/org-controllers/tracking-codes.controller';
const router = Router();
const ctrl = new ExtensionUserController();
const ctrl2 = new ExtensionContentController();

// Register / identify user on install
router.post('/identify', (req, res) => ctrl.identify(req, res));

// Track a site scan result
router.post('/track', (req, res) => ctrl.track(req, res));

// Get single user stats
router.get('/stats', (req, res) => ctrl.getStats(req, res));

// Get all users for an organization
router.get('/organization/:organizationId/users', (req, res) => ctrl.getOrganizationUsers(req, res));

// GET  /api/extension/content?email=user@org.com  — fetches blogs+quizzes for org
router.get('/content', (req, res) => ctrl2.getContent(req, res));
 
// POST /api/extension/scan-result  — records { email, isSafe } from extension
router.post('/scan-result', (req, res) => ctrl2.recordScanResult(req, res));

// POST /api/extension/activate  — validates tracking code, returns org+batch identity
router.post('/activate', (req, res) => activateCode(req, res));

export { router as extensionRouter};