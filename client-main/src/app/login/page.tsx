import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AuthClient from "./AuthClient";

export default async function LoginPage() {
  const cookieStore = await cookies();

  const effectiveRole = cookieStore.get("effectiveRole")?.value;
  const token = cookieStore.get("token")?.value;

  if (effectiveRole) {
    const destination =
      effectiveRole === "organization"
        ? "/dashboard/organization"
        : "/dashboard/student";

    redirect(destination);
  }

  return <AuthClient />;
}
