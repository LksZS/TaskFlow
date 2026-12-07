import type { Metadata } from "next";
import { InboxPage } from "@/components/app/inbox";
export const metadata: Metadata = { title: "Caixa de entrada" };
export default function Page() { return <InboxPage />; }
