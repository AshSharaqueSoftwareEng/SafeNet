
import { redirect } from "next/navigation";

const OrganizationManagePage = async({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  redirect(`/admin/organization/${slug}/manage/admin`); 
  return null;
};

export default OrganizationManagePage;