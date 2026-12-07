import type { Metadata } from "next";
import { SettingsPage } from "@/components/app/settings";

export const metadata: Metadata = { title: "Segurança" };

export default function Page() {
  return <SettingsPage initialTab="security" />;
}
