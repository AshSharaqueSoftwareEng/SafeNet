import { redirect } from "next/navigation";

const AdminBlogsRedirectPage = () => {
  redirect("/admin/blogs/manage-blogs");
};

export default AdminBlogsRedirectPage;