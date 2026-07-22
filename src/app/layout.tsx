import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { SidebarProvider } from "@/context/SidebarContext";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "PlotCore — AI Storytelling Studio",
  description: "Create animated stories, films, and episodes from one AI-powered workspace. Characters, voices, worlds, scripts, and full animation production.",
  keywords: ["AI animation", "storytelling", "AI studio", "character creation", "animated films"],
  authors: [{ name: "PlotCore" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <SidebarProvider>
            <AppShell>
              {children}
            </AppShell>
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
