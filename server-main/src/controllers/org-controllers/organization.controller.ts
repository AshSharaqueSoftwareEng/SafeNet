// src/controllers/organization/organization.controller.ts

import { Request, Response } from 'express';
import { OrganizationModel } from '../../models/organization';
import { ApiResponse, Organization } from '../../types/organization';
import { organizations, organizationSubscriptions, subscriptionPlans } from '../../db/schema';
import { db } from '../../db/db';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import { paymentService } from '../../service/payment.service';
import jwt from 'jsonwebtoken';
import config from '../../config/config';

// ─── Validation schema ────────────────────────────────────────────────────────
const registerSchema = z.object({
  plan:             z.enum(['free', 'pro']),
  username:         z.string().min(2),
  email:            z.string().email(),
  organizationName: z.string().min(2),
  organizationType: z.string().min(2),
  contactNumber:    z.string().min(5),
  password:         z.string().min(8),
  website:          z.string().optional(),
});

export class OrganizationController {

  // ─── Create (admin use only, not for registration flow) ───────────────────
  async create(req: Request, res: Response): Promise<void> {
    try {
      const [inserted] = await db
        .insert(organizations)
        .values({
          email:            req.body.email,
          username:         req.body.email,
          hash:             '',
          organizationName: req.body.name ?? '',
          organizationType: '',
          contactNumber:    req.body.phone ?? '',
          name:             req.body.name,
          theme:            req.body.theme,
          phone:            req.body.phone,
          foundedDate:      req.body.foundedDate,
          joinedDate:       new Date().toISOString().split('T')[0],
          status:           req.body.status ?? 'Active',
          details:          req.body.details,
          coreFocus1:       req.body.coreFocus1,
          coreFocus2:       req.body.coreFocus2,
          coreFocus3:       req.body.coreFocus3,
        })
        .returning();

      const { hash: _, ...result } = inserted;
      res.status(201).json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error creating organization', error: error.message });
    }
  }

  // ─── Get all organizations ────────────────────────────────────────────────
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { status, search, sortBy } = req.query;

      const orgs = await OrganizationModel.findAll({
        status: status as 'Active' | 'Inactive',
        search: search as string,
        sortBy: sortBy as string,
      });

      res.json({
        success: true,
        count:   orgs.length,
        data:    orgs,
      } as ApiResponse<Organization[]>);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Error fetching organizations',
        error:   error.message,
      } as ApiResponse<null>);
    }
  }

  // ─── Get single organization by ID ───────────────────────────────────────
  async getById(req: Request, res: Response): Promise<void> {
    try {
      const organization = await OrganizationModel.findById(req.params.id);

      if (!organization) {
        res.status(404).json({ success: false, message: 'Organization not found' } as ApiResponse<null>);
        return;
      }

      res.json({ success: true, data: organization } as ApiResponse<Organization>);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Error fetching organization',
        error:   error.message,
      } as ApiResponse<null>);
    }
  }

  // ─── Update organization ──────────────────────────────────────────────────
  async update(req: Request, res: Response): Promise<void> {
    try {
      const organization = await OrganizationModel.update(req.params.id, req.body);

      if (!organization) {
        res.status(404).json({ success: false, message: 'Organization not found' } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        message: 'Organization updated successfully',
        data:    organization,
      } as ApiResponse<Organization>);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Error updating organization',
        error:   error.message,
      } as ApiResponse<null>);
    }
  }

  // ─── Delete organization ──────────────────────────────────────────────────
  async delete(req: Request, res: Response): Promise<void> {
    try {
      await OrganizationModel.delete(req.params.id);
      res.json({ success: true, message: 'Organization deleted successfully' } as ApiResponse<null>);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Error deleting organization',
        error:   error.message,
      } as ApiResponse<null>);
    }
  }

  // ─── Get organization stats ───────────────────────────────────────────────
  async getStats(req: Request, res: Response): Promise<void> {
    try {
      const stats = await OrganizationModel.getStats(req.params.id);
      res.json({ success: true, data: stats } as ApiResponse<any>);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Error fetching organization stats',
        error:   error.message,
      } as ApiResponse<null>);
    }
  }

  // ─── Get subscription plans (for plans selection page) ───────────────────
  async getPlans(req: Request, res: Response): Promise<void> {
    try {
      const plans = await paymentService.getPlans();
      res.json({ success: true, data: plans });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch subscription plans',
        error:   error.message,
      });
    }
  }


async createPublicCheckout(req: Request, res: Response): Promise<void> {
  try {
    const { organizationId } = req.body;
    if (!organizationId) {
      res.status(400).json({ success: false, message: "organizationId required" });
      return;
    }

    const org = await db.query.organizations.findFirst({
      where: eq(organizations.id, organizationId),
    });
    if (!org) {
      res.status(404).json({ success: false, message: "Organization not found" });
      return;
    }

    const result = await paymentService.createCheckoutSession(
      org.id,
      org.email,
      org.organizationName,
    );

    res.status(200).json({ success: true, url: result.url });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
}
async getProfile(req: Request, res: Response): Promise<void> {
  try {
    const org = await db.query.organizations.findFirst({
      where: eq(organizations.id, req.params.id),
    });
 
    if (!org) {
      res.status(404).json({ success: false, message: "Organization not found" });
      return;
    }
 
    // Strip the password hash before returning
    const { hash: _, ...safeOrg } = org;
 
    res.json({ success: true, data: safeOrg });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error fetching organization profile",
      error: error.message,
    });
  }
}

//Profile Management Controllers
 
// ─── PUT /organization/:id/profile ───────────────────────────────────────────
async updateProfile(req: Request, res: Response): Promise<void> {
  try {
    const updateSchema = z.object({
      organizationName: z.string().min(2).optional(),
      organizationType: z.string().min(2).optional(),
      contactNumber:    z.string().min(5).optional(),
      website:          z.string().url().optional().or(z.literal("")),
      details:          z.string().optional(),
      coreFocus1:       z.string().optional(),
      coreFocus2:       z.string().optional(),
      coreFocus3:       z.string().optional(),
      foundedDate:      z.string().optional(),
      theme:            z.string().optional(),
    });
 
    const input = updateSchema.parse(req.body);
 
    const [updated] = await db
      .update(organizations)
      .set({
        ...input,
        website:      input.website     || null,
        details:      input.details     || null,
        coreFocus1:   input.coreFocus1  || null,
        coreFocus2:   input.coreFocus2  || null,
        coreFocus3:   input.coreFocus3  || null,
        foundedDate:  input.foundedDate || null,
        theme:        input.theme       || null,
        updatedAt:    new Date(),
      })
      .where(eq(organizations.id, req.params.id))
      .returning();
 
    if (!updated) {
      res.status(404).json({ success: false, message: "Organization not found" });
      return;
    }
 
    const { hash: _, ...safeOrg } = updated;
    res.json({ success: true, data: safeOrg });
  } catch (error: any) {
    if (error?.errors) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.errors.map((e: any) => ({
          field: e.path.join("."),
          message: e.message,
        })),
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: "Error updating organization profile",
      error: error.message,
    });
  }
}
  // ─── Register new organization ────────────────────────────────────────────
  // POST /api/organizations/register
  // free → create org + activate free subscription immediately
  // pro  → create org + create pending subscription + return Stripe checkout URL
  // ─────────────────────────────────────────────────────────────────────────
 async register(req: Request, res: Response): Promise<void> {
  try {
    const input = registerSchema.parse(req.body);
    const { plan, password, ...orgFields } = input;

    const hash = await bcrypt.hash(password, 10);

    const [org] = await db
      .insert(organizations)
      .values({
        username: orgFields.email,
        email: orgFields.email,
        hash,
        organizationName: orgFields.organizationName,
        organizationType: orgFields.organizationType,
        contactNumber: orgFields.contactNumber,
        website: orgFields.website || null,
        joinedDate: new Date().toISOString().split("T")[0],
        status: "Active",
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    // FREE PLAN
   if (plan === "free") {
  await paymentService.activateFreeSubscription(org.id);

  // ✅ Sign JWT so frontend can skip re-login
  const isProd = process.env.NODE_ENV?.trim() === "production";
  const token = jwt.sign(
    {
      id: org.id,
      username: org.username,
      email: org.email,
      effectiveRole: "organization",
    },
    process.env.JWT_SECRET!,
    { expiresIn: "7d" }
  );

  const cookieOpts = {
    httpOnly: false,
    secure: isProd,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    maxAge: 7 * 24 * 3600_000,
  };

  res.cookie("token", token, { ...cookieOpts, httpOnly: true });
  res.cookie("orgId", org.id, cookieOpts);
  res.cookie("effectiveRole", "organization", cookieOpts);

  const { hash: _, ...safeOrg } = org;
  res.status(201).json({
    success: true,
    requiresPayment: false,
    organizationId: org.id,
    data: safeOrg,
  });
  return;
}

    // PRO PLAN
if (plan === "pro") {
  const result = await paymentService.createCheckoutSession(
    org.id,
    org.email,
    org.organizationName
  );

  // ✅ Set auth cookies now — user will have them when they return from Stripe
  const isProd = process.env.NODE_ENV?.trim() === "production";
  const token = jwt.sign(
    {
      id: org.id,
      username: org.username,
      email: org.email,
      effectiveRole: "organization",
    },
    process.env.JWT_SECRET!,
    { expiresIn: "7d" }
  );

  const cookieOpts = {
    httpOnly: false,
    secure: isProd,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    maxAge: 7 * 24 * 3600_000,
  };

  res.cookie("token", token, { ...cookieOpts, httpOnly: true });
  res.cookie("orgId", org.id, cookieOpts);
  res.cookie("effectiveRole", "organization", cookieOpts);

  const { hash: _, ...safeOrg } = org;
  res.status(200).json({
    success: true,
    requiresPayment: true,
    checkoutUrl: result.url,
    sessionId: result.sessionId,
    organizationId: org.id,
    data: safeOrg,
  });
  return;
}

    res.status(400).json({
      success: false,
      message: "Invalid plan",
    });

  } catch (error: any) {
    if (error?.errors) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.errors.map((e: any) => ({
          field: e.path.join("."),
          message: e.message,
        })),
      });
      return;
    }

    console.error("Register organization error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
}