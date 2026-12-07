import type { Metadata } from "next";
import { ConsentsPage } from "@/components/app/privacy/privacy-modules";
export const metadata: Metadata = { title: "Consentimentos" };
export default function Page() { return <ConsentsPage />; }
