// ─── Supervisor Types ─────────────────────────────────────────────────────────
// Add these to your existing types/index.ts  or keep in this dedicated file

export interface Supervisor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status: "invited" | "active" | "inactive";
  assignedBatches: AssignedBatch[];   // populated by GET /supervisors/org/:orgId
  createdAt: string;
  lastLoginAt?: string | null;
}

export interface AssignedBatch {
  id: string;
  name: string;
  assignedAt: string;
}

export interface SupervisorBatchAssignment {
  supervisorId: string;
  batchId: string;
  assignedAt: string;
  supervisor: Pick<Supervisor, "id" | "firstName" | "lastName" | "email" | "status">;
}

// ─── API payload shapes ───────────────────────────────────────────────────────

export interface CreateSupervisorPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

export interface UpdateSupervisorPayload {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}