import type { Metadata } from "next";
import { IncidentsPage } from "@/components/app/privacy/privacy-modules";
export const metadata: Metadata = { title: "Incidentes de segurança" };
export default function Page() { return <IncidentsPage />; }
