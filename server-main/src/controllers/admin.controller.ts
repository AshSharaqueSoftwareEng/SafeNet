import { Request, Response } from "express";
import { sendError, sendSuccess } from "../utils";
import { OrganizationService } from "../service";
import { BlogNotFoundError, StudentNotFoundError } from "../service/organization.service";
import type { CreateBlogDto, UpdateBlogDto } from "../validators/blog.dto";
import { paymentService } from "../service/payment.service";
import type { UpdateSubscriptionPlanDto } from "../validators/subscription-plan.dto";

export const GetAllOrganizationController = async (
  req: Request,
  res: Response,
) => {
  const { search } = req.query as { search?: string };
  try {
    const org = await OrganizationService.getAllOrganizations({ search });
    return sendSuccess(res, { data: org });
  } catch (error) {
    console.error("Failed to get organizations", error);
    return sendError(res, {
      message: "Failed to get organizations",
      statusCode: 500,
    });
  }
};

export const GetOrganizationByIdController = async (
  req: Request,
  res: Response,
) => {
  const { id } = req.params;
  try {
    const organization = await OrganizationService.getOrganizationById(id);
    return sendSuccess(res, { data: organization });
  } catch (error) {
    console.error("Failed to get organization", error);
    return sendError(res, {
      message: "Failed to get organization",
      statusCode: 500,
    });
  }
};

export const GetOrganizationUsersController = async (
  req: Request,
  res: Response,
) => {
  const { org_id } = req.params;
  try {
    const users = await OrganizationService.getOrganizationUsers(org_id);
    return sendSuccess(res, { data: users });
  } catch (error) {
    console.error("Failed to get organization users", error);
    return sendError(res, {
      message: "Failed to get organization users",
      statusCode: 500,
    });
  }
};

export const GetOrganizationUserByIdController = async (
  req: Request,
  res: Response,
) => {
  const { org_id, user_id } = req.params;
  try {
    const user = await OrganizationService.getOrganizationUserById(
      org_id,
      parseInt(user_id),
    );
    return sendSuccess(res, { data: user });
  } catch (error) {
    console.error("Failed to get organization user", error);
    return sendError(res, {
      message: "Failed to get organization user",
      statusCode: 500,
    });
  }
};

export const GetAllStudentsController = async (req: Request, res: Response) => {
  const { search } = req.query as { search?: string };
  try {
    const students = await OrganizationService.getAllStudents({ search });
    return sendSuccess(res, { data: students });
  } catch (error) {
    console.error("Failed to get students", error);
    return sendError(res, {
      message: "Failed to get students",
      statusCode: 500,
    });
  }
};

export const GetStudentByIdController = async (req: Request, res: Response) => {
  const { user_id } = req.params;
  try {
    const student = await OrganizationService.getStudentById(parseInt(user_id, 10));
    return sendSuccess(res, { data: student });
  } catch (error) {
    if (error instanceof StudentNotFoundError) {
      return sendError(res, { message: "Student not found", statusCode: 404 });
    }
    console.error("Failed to get student", error);
    return sendError(res, { message: "Failed to get student", statusCode: 500 });
  }
};

export const GetOrganizationSupervisorsController = async (
  req: Request,
  res: Response,
) => {
  const { org_id } = req.params;
  const { search } = req.query as { search?: string };
  try {
    const supervisors = await OrganizationService.getOrganizationSupervisors(org_id, search);
    return sendSuccess(res, { data: supervisors });
  } catch (error) {
    console.error("Failed to get organization supervisors", error);
    return sendError(res, {
      message: "Failed to get organization supervisors",
      statusCode: 500,
    });
  }
};

export const GetOrganizationStudentsController = async (
  req: Request,
  res: Response,
) => {
  const { org_id } = req.params;
  const { search } = req.query as { search?: string };
  try {
    const students = await OrganizationService.getOrganizationStudents(org_id, search);
    return sendSuccess(res, { data: students });
  } catch (error) {
    console.error("Failed to get organization students", error);
    return sendError(res, {
      message: "Failed to get organization students",
      statusCode: 500,
    });
  }
};

export const GetAdminBlogsController = async (req: Request, res: Response) => {
  try {
    const adminBlogs = await OrganizationService.getAdminBlogs();
    return sendSuccess(res, { data: adminBlogs });
  } catch (error) {
    console.error("Failed to get admin blogs", error);
    return sendError(res, { message: "Failed to get admin blogs", statusCode: 500 });
  }
};

export const GetAllBlogsController = async (req: Request, res: Response) => {
  const { search, visibility } = req.query as { search?: string; visibility?: "public" | "private" | "all" };
  try {
    const blogs = await OrganizationService.getAllBlogs({ search, visibility });
    return sendSuccess(res, { data: blogs });
  } catch (error) {
    console.error("Failed to get blogs", error);
    return sendError(res, { message: "Failed to get blogs", statusCode: 500 });
  }
}

export const GetAllOrganizationBlogsController = async (
  req: Request,
  res: Response,
) => {
  const { org_id } = req.params;
  try {
    const blogs = await OrganizationService.getOrganizationBlogs(org_id);
    return sendSuccess(res, { data: blogs });
  } catch (error) {
    console.error("Failed to get organization blogs", error);
    return sendError(res, {
      message: "Failed to get organization blogs",
      statusCode: 500,
    });
  }
};

export const GetBlogByIdController = async (req: Request, res: Response) => {
  const { blog_id } = req.params;
  try {
    const blog = await OrganizationService.getBlogById(blog_id);
    return sendSuccess(res, { data: blog });
  } catch (error) {
    if (error instanceof BlogNotFoundError) {
      return sendError(res, { message: "Blog not found", statusCode: 404 });
    }
    console.error("Failed to get blog", error);
    return sendError(res, { message: "Failed to get blog", statusCode: 500 });
  }
};

export const UpdateBlogController = async (req: Request, res: Response) => {
  const { blog_id } = req.params;
  const partial = req.body as UpdateBlogDto;
  try {
    const blog = await OrganizationService.updateBlog(blog_id, partial);
    return sendSuccess(res, { data: blog });
  } catch (error) {
    if (error instanceof BlogNotFoundError) {
      return sendError(res, { message: "Blog not found", statusCode: 404 });
    }
    console.error("Failed to update blog", error);
    return sendError(res, { message: "Failed to update blog", statusCode: 500 });
  }
};

export const DeleteBlogController = async (req: Request, res: Response) => {
  const { blog_id } = req.params;
  try {
    await OrganizationService.deleteBlog(blog_id);
    return sendSuccess(res, { message: "Blog deleted" });
  } catch (error) {
    if (error instanceof BlogNotFoundError) {
      return sendError(res, { message: "Blog not found", statusCode: 404 });
    }
    console.error("Failed to delete blog", error);
    return sendError(res, { message: "Failed to delete blog", statusCode: 500 });
  }
};

export const CreateBlogController = async (req: Request, res: Response) => {
  const { title, content, excerpt, category, author, image, isPublic, organizationId } =
    req.body as CreateBlogDto;
  try {
    const blog = await OrganizationService.createBlog({
      title,
      content,
      excerpt,
      category,
      author,
      image: image ?? "📝",
      isPublic,
      organizationId,
    });
    return sendSuccess(res, { data: blog });
  } catch (error) {
    console.error("Failed to create blog", error);
    return sendError(res, { message: "Failed to create blog", statusCode: 500 });
  }
};

export const GetAllOrganizationQuizzesController = async (
  req: Request,
  res: Response,
) => {
  const { org_id } = req.params;
  try {
    const quizzes = await OrganizationService.getOrganizationQuizzes(org_id);
    return sendSuccess(res, { data: quizzes });
  } catch (error) {
    console.error("Failed to get organization quizzes", error);
    return sendError(res, {
      message: "Failed to get organization quizzes",
      statusCode: 500,
    });
  }
};

export const GetQuizInQuizzesController = async (req: Request, res: Response) => {
  const { quiz_id } = req.params;
  try {
    const quiz = await OrganizationService.getQuizInQuizzes(quiz_id);
    return sendSuccess(res, { data: quiz });
  } catch (error) {
    console.error("Failed to get quiz in quizzes", error);
    return sendError(res, {
      message: "Failed to get quiz in quizzes",
      statusCode: 500,
    });
  }
};

export const GetSubscriptionPlansController = async (_req: Request, res: Response) => {
  try {
    const plans = await paymentService.getPlans();
    return sendSuccess(res, { data: plans });
  } catch (error) {
    console.error("Failed to get subscription plans", error);
    return sendError(res, { message: "Failed to get subscription plans", statusCode: 500 });
  }
};

export const UpdateSubscriptionPlanController = async (req: Request, res: Response) => {
  const { id } = req.params;
  const body = req.body as UpdateSubscriptionPlanDto;
  try {
    const updated = await paymentService.updatePlan(id, body);
    return sendSuccess(res, { data: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update plan";
    console.error("Failed to update subscription plan", error);
    if (message === "Subscription plan not found") {
      return sendError(res, { message, statusCode: 404 });
    }
    return sendError(res, { message: "Failed to update subscription plan", statusCode: 500 });
  }
};