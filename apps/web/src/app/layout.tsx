import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { Providers } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: {
    default: "TaskFlow Advanced — Trabalhe melhor. Construa junto.",
    template: "%s · TaskFlow Advanced",
  },
  description:
    "Plataforma centralizada de projetos, tarefas, colaboração e privacidade para empresas. Multi-workspace, real-time e event-driven, com governança LGPD desde a concepção.",
  applicationName: "TaskFlow Advanced",
  authors: [{ name: "TaskFlow" }],
  keywords: ["gestão de projetos", "tarefas", "kanban", "LGPD", "colaboração", "enterprise"],
  openGraph: {
    title: "TaskFlow Advanced",
    description: "Gestão de projetos, produtividade e privacidade em um só lugar.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d14" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
