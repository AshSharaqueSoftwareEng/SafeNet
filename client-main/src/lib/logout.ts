const COOKIE_NAMES = ["token", "effectiveRole", "orgId", "studentId", "supervisorId"];

export async function logout(redirectTo = "/login") {
  try {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/user/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // ignore network errors — clear cookies client-side regardless
  }

  // Clear all readable cookies
  for (const name of COOKIE_NAMES) {
    document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax`;
  }

  window.location.href = redirectTo;
}

export async function supervisorLogout() {
  return logout("/login");
}
