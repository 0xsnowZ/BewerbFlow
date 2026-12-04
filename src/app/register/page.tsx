import { AuthCard } from "@/components/auth/AuthCard";
import { sanitizeRedirectPath } from "@/lib/auth/crypto";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; error?: string }>;
}) {
  const params = await searchParams;
  const from = sanitizeRedirectPath(params?.from, "/studio");
  const error = params?.error || "";
  return <AuthCard initialMode="register" initialFrom={from} initialError={error} />;
}
