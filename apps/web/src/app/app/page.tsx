import type { Metadata } from "next";
import { HomeDashboard } from "@/components/app/home-dashboard";

export const metadata: Metadata = { title: "Home" };

export default function AppHome() {
  return <HomeDashboard />;
}
