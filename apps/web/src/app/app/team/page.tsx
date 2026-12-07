import type { Metadata } from "next";
import { TeamPage } from "@/components/app/spaces-team";
export const metadata: Metadata = { title: "Pessoas" };
export default function Page() { return <TeamPage />; }
