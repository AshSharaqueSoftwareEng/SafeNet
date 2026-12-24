import { redirect } from "next/navigation";

const DashboardPage = () => {
  // Redirect to /admin/dashboard
  redirect("/admin/dashboard");
  return null;
};

export default DashboardPage;
