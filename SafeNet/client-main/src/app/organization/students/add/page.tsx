"use client";

import { useRouter } from "next/navigation";
import { OrgLayout } from "@/components/organization/layout";
import { GenericUserForm } from "@/components/organization/addUser-form";
import { STUDENT_FORM_CONFIG, DEFAULT_MENU_ITEMS } from "@/lib/formConfigs";

export default function AddStudentPage() {
  const router = useRouter();

  const handleSubmit = async (data: Record<string, any>) => {
    console.log("Student added:", data);
    // You can add additional processing here
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    router.push("/login");
  };

  return (
    <OrgLayout
      organizationName="ABC Company"
      organizationInitials="ABC"
      appName="Safe Net"
      menuItems={DEFAULT_MENU_ITEMS}
      onLogout={handleLogout}
    >
      <GenericUserForm
        {...STUDENT_FORM_CONFIG}
        organizationName="ABC Company"
        orgLogoInitials="ABC"
        onSubmit={handleSubmit}
      />
    </OrgLayout>
  );
}
