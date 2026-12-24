import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { BlogModel } from '../../models/blog';
import { ApiResponse, Blog } from '../../types/organization';
import config from '../../config/config';

export class BlogController {

  // POST /api/blog/organizations/:organizationId/blogs
  async create(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const { title, content, excerpt, category, author, image, isPublic } = req.body;
      if (!title || !content || !excerpt || !category || !author) {
        res.status(400).json({ success: false, message: 'All fields are required' } as ApiResponse<null>);
        return;
      }
      const blog = await BlogModel.create(organizationId, {
        title, content, excerpt, category, author,
        image:    image || '📝',
        isPublic: isPublic ?? false,
      } as any);
      res.status(201).json({ success: true, message: 'Blog created successfully', data: blog } as ApiResponse<Blog>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error creating blog', error: error.message } as ApiResponse<null>);
    }
  }

  // POST /api/blog  — public or org blog, organizationId optional in body
  async createPublic(req: Request, res: Response): Promise<void> {
    try {
      const { title, content, excerpt, category, author, image, organizationId, isPublic } = req.body;
      if (!title || !content || !excerpt || !author) {
        res.status(400).json({ success: false, message: 'title, content, excerpt and author are required' } as ApiResponse<null>);
        return;
      }
      const blog = await BlogModel.createPublic({
        title, content, excerpt,
        category:       category || 'General',
        author,
        image:          image || '📝',
        isPublic:       isPublic ?? true,   // defaults true when hitting the public endpoint
        organizationId: organizationId || null,
      });
      res.status(201).json({ success: true, message: 'Blog created successfully', data: blog } as ApiResponse<Blog>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error creating blog', error: error.message } as ApiResponse<null>);
    }
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId, category, search, page = '1', limit = '10' } = req.query;
      const all = await BlogModel.findAll({
        organizationId: organizationId as string,
        category:       category as string,
        search:         search as string,
      });
      const pageNum  = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      res.json({
        success: true, count: all.length, page: pageNum,
        totalPages: Math.ceil(all.length / limitNum),
        data: all.slice((pageNum - 1) * limitNum, pageNum * limitNum),
      } as ApiResponse<Blog[]>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error fetching blogs', error: error.message } as ApiResponse<null>);
    }
  }

  // GET /api/blog/accessible  — blogs a student is allowed to read.
  // Auth is optional: a logged-in student also gets their own organization's private blogs;
  // an anonymous caller (or one with no organization) gets public blogs only.
  async getAccessibleForStudent(req: Request, res: Response): Promise<void> {
    try {
      const { category, search, page = '1', limit = '10' } = req.query;

      // Resolve the caller's organization from the JWT if one is present.
      let organizationId: string | null = null;
      const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
      const token = cookies?.token || req.headers.authorization?.split(' ')[1];
      if (token && config.JWT_SECRET) {
        try {
          const decoded = jwt.verify(token, config.JWT_SECRET) as { organizationId?: string | null };
          organizationId = decoded.organizationId ?? null;
        } catch {
          // Invalid/expired token → treat as anonymous (public blogs only)
        }
      }

      const all = await BlogModel.findAccessibleForStudent(organizationId, {
        category: category as string,
        search:   search as string,
      });

      const pageNum  = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      res.json({
        success: true, count: all.length, page: pageNum,
        totalPages: Math.ceil(all.length / limitNum),
        data: all.slice((pageNum - 1) * limitNum, pageNum * limitNum),
      } as ApiResponse<Blog[]>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error fetching accessible blogs', error: error.message } as ApiResponse<null>);
    }
  }

  // GET /api/blog/:id  — admin / dashboard (no public check, increments read count)
  async getById(req: Request, res: Response): Promise<void> {
    try {
      const blog = await BlogModel.findById(req.params.id);
      if (!blog) { res.status(404).json({ success: false, message: 'Blog not found' } as ApiResponse<null>); return; }
      await BlogModel.incrementReadCount(req.params.id);
      res.json({ success: true, data: blog } as ApiResponse<Blog>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error fetching blog', error: error.message } as ApiResponse<null>);
    }
  }

  // GET /api/blog/public/:id  — public reader (returns 403 if blog is not public)
  async getPublicById(req: Request, res: Response): Promise<void> {
    try {
      const blog = await BlogModel.findByIdPublic(req.params.id);
      if (!blog) {
        // Return 403 not 404 — don't reveal that the blog exists but is private
        res.status(403).json({ success: false, message: 'This blog is not publicly accessible' } as ApiResponse<null>);
        return;
      }
      await BlogModel.incrementReadCount(req.params.id);
      res.json({ success: true, data: blog } as ApiResponse<Blog>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error fetching blog', error: error.message } as ApiResponse<null>);
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      await BlogModel.delete(req.params.id);
      res.json({ success: true, message: 'Blog deleted successfully' } as ApiResponse<null>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error deleting blog', error: error.message } as ApiResponse<null>);
    }
  }

  async getMostRead(req: Request, res: Response): Promise<void> {
    try {
      const { limit = '5' } = req.query;
      const blogs = await BlogModel.getMostRead(parseInt(limit as string));
      res.json({ success: true, count: blogs.length, data: blogs } as ApiResponse<Blog[]>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error fetching most read blogs', error: error.message } as ApiResponse<null>);
    }
  }
}