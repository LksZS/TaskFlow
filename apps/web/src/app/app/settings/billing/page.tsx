import type { Metadata } from "next";
import { SettingsPage } from "@/components/app/settings";

export const metadata: Metadata = { title: "Plano e faturamento" };

export default function Page() {
  return <SettingsPage initialTab="billing" />;
}
