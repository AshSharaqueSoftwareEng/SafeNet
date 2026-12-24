import { Router } from "express";
import { checkUrl } from "../controllers/url-check.controller";

const router = Router();

router.post("/", checkUrl);

export { router as urlCheckRouter };
