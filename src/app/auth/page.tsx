import { AuthPageClient } from "./AuthPageClient";

type AuthPageProps = {
  searchParams: Promise<{
    tab?: string | string[];
  }>;
};

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const params = await searchParams;
  const tab = Array.isArray(params.tab) ? params.tab[0] : params.tab;

  return <AuthPageClient initialMode={tab === "signup" ? "signup" : "signin"} />;
}
