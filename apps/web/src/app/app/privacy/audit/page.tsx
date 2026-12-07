import type { Metadata } from "next";
import { AuditPage } from "@/components/app/privacy/privacy-modules";
export const metadata: Metadata = { title: "Auditoria" };
export default function Page() { return <AuditPage />; }
