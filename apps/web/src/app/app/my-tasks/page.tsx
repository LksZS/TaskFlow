import type { Metadata } from "next";
import { MyTasksPage } from "@/components/app/my-tasks";
export const metadata: Metadata = { title: "Minhas tarefas" };
export default function Page() { return <MyTasksPage />; }
