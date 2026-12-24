// types/organization.ts

export type PlanName = "free" | "pro" | "enterprise";

export interface SubscriptionPlan {
  id:                 string;
  name:               PlanName;
  displayName:        string;
  price:              number;        // cents
  maxMembers:         number | null;
  hasAnalytics:       boolean;
  hasReports:         boolean;
  hasPrioritySupport: boolean;
  hasSso:             boolean;
  hasAuditLogs:       boolean;
  hasCustomSla:       boolean;
}

export interface OrgFormData {
  username:         string;
  email:            string;
  password:         string;         // plain — hashed before sending
  organizationName: string;
  organizationType: string;
  contactNumber:    string;
  website:          string;
  name:             string;
  theme:            string;
  phone:            string;
  foundedDate:      string;
  details:          string;
  coreFocus1:       string;
  coreFocus2:       string;
  coreFocus3:       string;
}