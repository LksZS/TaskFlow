import type { Metadata } from "next";
import { ProjectsOverview } from "@/components/app/projects-overview";
export const metadata: Metadata = { title: "Projetos" };
export default function Page() { return <ProjectsOverview />; }
