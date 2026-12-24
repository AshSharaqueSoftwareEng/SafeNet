import { Router } from "express";
import {
  CreateBlogController,
  DeleteBlogController,
  GetAdminBlogsController,
  GetAllBlogsController,
  GetAllOrganizationBlogsController,
  GetAllOrganizationController,
  GetAllOrganizationQuizzesController,
  GetBlogByIdController,
  GetOrganizationByIdController,
  GetOrganizationUserByIdController,
  GetOrganizationUsersController,
  GetAllStudentsController,
  GetStudentByIdController,
  GetOrganizationStudentsController,
  GetOrganizationSupervisorsController,
  GetQuizInQuizzesController,
  UpdateBlogController,
  GetSubscriptionPlansController,
  UpdateSubscriptionPlanController,
} from "../controllers/admin.controller";
import {
  GetAllKnowledgeBaseController,
  GetKnowledgeBaseByIdController,
  CreateKnowledgeBaseController,
  BulkCreateKnowledgeBaseController,
  UpdateKnowledgeBaseController,
  DeleteKnowledgeBaseController,
} from "../controllers/knowledge-base.controller";
import { requireRole, useGuard, validateData, validateQuery } from "../middlewares";
import {
  createKnowledgeBaseSchema,
  updateKnowledgeBaseSchema,
  bulkCreateKnowledgeBaseSchema,
  knowledgeBaseQuerySchema,
} from "../validators/knowledge-base.dto";
import { createBlogSchema, updateBlogSchema, blogQuerySchema } from "../validators/blog.dto";
import { updateSubscriptionPlanSchema } from "../validators/subscription-plan.dto";

const router = Router();

/**
 * Related to students
 */

router.get(
  "/students",
  useGuard,
  requireRole("admin"),
  GetAllStudentsController,
);

router.get(
  "/students/:user_id",
  useGuard,
  requireRole("admin"),
  GetStudentByIdController,
);

/**
 * Related to organizations
 */

// Get all organizations
router.get(
  "/organizations",
  useGuard,
  requireRole("admin"),
  GetAllOrganizationController,
);

// Get organization by id
router.get(
  "/organizations/:id",
  useGuard,
  requireRole("admin"),
  GetOrganizationByIdController,
);

// Get students for an organization
router.get(
  "/organizations/:org_id/students",
  useGuard,
  requireRole("admin"),
  GetOrganizationStudentsController,
);

// Get supervisors for an organization
router.get(
  "/organizations/:org_id/supervisors",
  useGuard,
  requireRole("admin"),
  GetOrganizationSupervisorsController,
);

// Get all users for an organization
router.get(
  "/organizations/:org_id/users",
  useGuard,
  requireRole("admin"),
  GetOrganizationUsersController,
);

// Get user by id for an organization
router.get(
  "/organizations/:org_id/users/:user_id",
  useGuard,
  requireRole("admin"),
  GetOrganizationUserByIdController,
);

/**
 * Related to Blogs
 */

// Get all blogs
router.get("/blogs", useGuard, requireRole("admin"), validateQuery(blogQuerySchema), GetAllBlogsController);

// Create a public blog (admin only)
router.post("/blogs", useGuard, requireRole("admin"), validateData(createBlogSchema), CreateBlogController);

// Get platform-level admin blogs (organizationId IS NULL)
router.get(
  "/admin-blogs",
  useGuard,
  requireRole("admin"),
  GetAdminBlogsController,
);

// Get all blogs of an organization
router.get(
  "/organizations/:org_id/blogs",
  useGuard,
  requireRole("admin"),
  GetAllOrganizationBlogsController,
);

router.get(
  "/blogs/:blog_id",
  useGuard,
  requireRole("admin"),
  GetBlogByIdController,
);

// Update a blog (admin only)
router.patch(
  "/blogs/:blog_id",
  useGuard,
  requireRole("admin"),
  validateData(updateBlogSchema),
  UpdateBlogController,
);

// Delete a blog (admin only)
router.delete(
  "/blogs/:blog_id",
  useGuard,
  requireRole("admin"),
  DeleteBlogController,
);

/**
 * Related to Quizzes
 */

// Get all organization quizzes
router.get(
  "/organizations/:org_id/quizzes",
  useGuard,
  requireRole("admin"),
  GetAllOrganizationQuizzesController,
);

// Get quiz by id
router.get(
  "/sub-quizzes/:quiz_id",
  useGuard,
  requireRole("admin"),
  GetQuizInQuizzesController,
);

/**
 * Knowledge Base (admin-managed, vector-indexed)
 */

router.get(
  "/knowledge-base",
  useGuard,
  requireRole("admin"),
  validateQuery(knowledgeBaseQuerySchema),
  GetAllKnowledgeBaseController,
);
router.get(
  "/knowledge-base/:id",
  useGuard,
  requireRole("admin"),
  GetKnowledgeBaseByIdController,
);
router.post(
  "/knowledge-base",
  useGuard,
  requireRole("admin"),
  validateData(createKnowledgeBaseSchema),
  CreateKnowledgeBaseController,
);
router.post(
  "/knowledge-base-bulk-upload",
  useGuard,
  requireRole("admin"),
  validateData(bulkCreateKnowledgeBaseSchema),
  BulkCreateKnowledgeBaseController,
);
router.patch(
  "/knowledge-base/:id",
  useGuard,
  requireRole("admin"),
  validateData(updateKnowledgeBaseSchema),
  UpdateKnowledgeBaseController,
);
router.delete(
  "/knowledge-base/:id",
  useGuard,
  requireRole("admin"),
  DeleteKnowledgeBaseController,
);

/**
 * Subscription Plans (admin-managed)
 */

router.get(
  "/subscription-plans",
  useGuard,
  requireRole("admin"),
  GetSubscriptionPlansController,
);

router.patch(
  "/subscription-plans/:id",
  useGuard,
  requireRole("admin"),
  validateData(updateSubscriptionPlanSchema),
  UpdateSubscriptionPlanController,
);

export { router as adminRouter };
