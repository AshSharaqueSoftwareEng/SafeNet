import PublicBlogPage from "../../../components/org-dashboard/publicBlogPage";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function BlogPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="min-h-screen w-full bg-gray-50">
      <PublicBlogPage blogId={id} />
    </div>
  );
}