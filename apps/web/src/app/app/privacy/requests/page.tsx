import type { Metadata } from "next";
import { PrivacyRequestsPage } from "@/components/app/privacy/privacy-requests";
export const metadata: Metadata = { title: "Solicitações do titular" };
export default function Page() { return <PrivacyRequestsPage />; }
