"use client";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { MainContent } from "./MainContent";
import { PabuFloater } from "@/components/pabu/PabuFloater";
import { PabuLive } from "@/components/pabu/PabuLive";
import { PabuProvider } from "@/context/PabuContext";
import { WelcomeTour } from "@/components/onboarding/WelcomeTour";

const PUBLIC_PATHS = ["/", "/auth"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublic = PUBLIC_PATHS.includes(pathname) || pathname.startsWith("/auth");

  if (isPublic) {
    return <>{children}</>;
  }

  return (
    <PabuProvider>
      <div className="app-shell">
        <Sidebar />
        <MainContent>
          <Header />
          <div className="page-content">
            {children}
          </div>
        </MainContent>
        {/* PABU AI Director — global floating assistant */}
        <PabuFloater />
        {/* PABU Live — screen observation mode (activates from Settings) */}
        <PabuLive />
        <WelcomeTour />
      </div>
    </PabuProvider>
  );
}
