import type { Metadata } from "next";
import { PrivacyHub } from "@/components/app/privacy/privacy-hub";
export const metadata: Metadata = { title: "Privacidade & Compliance" };
export default function Page() { return <PrivacyHub />; }
