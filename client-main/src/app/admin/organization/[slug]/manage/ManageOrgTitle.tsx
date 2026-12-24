"use client";

import { useEffect, useState } from "react";
import { AdminOrganizationService } from "@/services/admin-service/organization.service";
import AdminStateCard from "@/components/admin/AdminStateCard";

const toLabelValue = (value?: string | null) => {
  if (!value || value.trim().length === 0) {
    return "Not provided";
  }
  return value;
};

type OrgResponse = Awaited<
  ReturnType<typeof AdminOrganizationService.getOrganizationById>
>;

const ManageOrgTitle = ({ slug }: { slug: string }) => {
  const [organizationResponse, setOrganizationResponse] =
    useState<OrgResponse | null>(null);

  useEffect(() => {
    let active = true;
    AdminOrganizationService.getOrganizationById(slug).then((res) => {
      if (active) setOrganizationResponse(res);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (!organizationResponse) {
    return (
      <header>
        <h1 className="text-base font-semibold tracking-tight text-foreground">
          Manage…
        </h1>
      </header>
    );
  }

  if (organizationResponse.error) {
    return (
      <AdminStateCard
        tone="danger"
        title="Failed to load organization"
        description={organizationResponse.message}
      />
    );
  }

  const organization = organizationResponse.data;

  return (
    <header>
      <h1 className="text-base font-semibold tracking-tight capitalize text-foreground">
        Manage {toLabelValue(organization.organizationName || organization.name)}
      </h1>
    </header>
  );
};

export default ManageOrgTitle;
