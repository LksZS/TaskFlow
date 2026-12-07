import type { Metadata } from "next";
import { InventoryPage } from "@/components/app/privacy/privacy-modules";
export const metadata: Metadata = { title: "Inventário de tratamento" };
export default function Page() { return <InventoryPage />; }
