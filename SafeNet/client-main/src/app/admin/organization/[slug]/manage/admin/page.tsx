import { ShieldCheck } from "lucide-react";
import AdminStateCard from "@/components/admin/AdminStateCard";

const AdminPage = () => {
  return (
    <AdminStateCard
      title="Admin Controls"
      description="Admin role management tools will be connected here. This section is ready for assigning permissions and organization-level access workflows."
      icon={<ShieldCheck className="h-4 w-4 text-violet-200" />}
    />
  );
};

export default AdminPage;