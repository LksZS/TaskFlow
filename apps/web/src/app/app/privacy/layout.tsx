import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacidade & Compliance",
};

/**
 * Seção de governança de dados. O layout aplica um fundo sutil para
 * diferenciar visualmente a área de conformidade do restante do workspace.
 */
export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-52 bg-gradient-to-b from-emerald-500/[.045] to-transparent" />
      <div className="relative">{children}</div>
    </div>
  );
}
