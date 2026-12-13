// services/supervisorService.ts
// Mirrors the pattern of your existing organizationService

import api from "../lib/api";
import type {
  Supervisor,
  SupervisorBatchAssignment,
  CreateSupervisorPayload,
  UpdateSupervisorPayload,
} from "../types/supervisor";

const BASE = (orgId: string) => `/supervisors/org/${orgId}`;

export const supervisorService = {

  // ── Supervisor CRUD ─────────────────────────────────────────────────────────

  /** List all supervisors for an org (each includes assignedBatches[]) */
  getAll: async (orgId: string): Promise<Supervisor[]> => {
    const res = await api.get(BASE(orgId), { withCredentials: true });
    return res.data.data ?? [];
  },

  /** Invite / create a new supervisor (backend sends invite email) */
  create: async (orgId: string, payload: CreateSupervisorPayload): Promise<Supervisor> => {
    const res = await api.post(BASE(orgId), payload, { withCredentials: true });
    return res.data.data;
  },

  /** Update supervisor details */
  update: async (
    orgId: string,
    supervisorId: string,
    payload: UpdateSupervisorPayload
  ): Promise<Supervisor> => {
    const res = await api.put(
      `${BASE(orgId)}/${supervisorId}`,
      payload,
      { withCredentials: true }
    );
    return res.data.data;
  },

  /** Permanently remove a supervisor from the org */
  remove: async (orgId: string, supervisorId: string): Promise<void> => {
    await api.delete(`${BASE(orgId)}/${supervisorId}`, { withCredentials: true });
  },

  /** Resend invite email to a supervisor whose status is still "invited" */
  resendInvite: async (orgId: string, supervisorId: string): Promise<void> => {
    await api.post(
      `${BASE(orgId)}/${supervisorId}/resend-invite`,
      {},
      { withCredentials: true }
    );
  },

  // ── Batch ↔ Supervisor assignments ─────────────────────────────────────────

  /** All supervisors assigned to a specific batch */
  getBatchSupervisors: async (
    orgId: string,
    batchId: string
  ): Promise<SupervisorBatchAssignment[]> => {
    const res = await api.get(
      `${BASE(orgId)}/batch/${batchId}`,
      { withCredentials: true }
    );
    return res.data.data ?? [];
  },

  /** Assign a supervisor to a batch */
  assignToBatch: async (
    orgId: string,
    batchId: string,
    supervisorId: string
  ): Promise<void> => {
    await api.post(
      `${BASE(orgId)}/batch/${batchId}`,
      { supervisorId },
      { withCredentials: true }
    );
  },

  /** Remove a supervisor from a batch */
  unassignFromBatch: async (
    orgId: string,
    batchId: string,
    supervisorId: string
  ): Promise<void> => {
    await api.delete(
      `${BASE(orgId)}/batch/${batchId}/${supervisorId}`,
      { withCredentials: true }
    );
  },
};