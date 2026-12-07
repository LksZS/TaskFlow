import Link from "next/link";
import { ArrowLeft, Compass, Home, Search } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div className="landing-aurora pointer-events-none absolute inset-0 -z-10 opacity-70" />
      <div className="app-grid-bg pointer-events-none absolute inset-0 -z-10 h-[420px]" />
      <Link href="/" className="mb-8"><Logo size={32} /></Link>
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">Erro 404</p>
      <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
        Esta página saiu do board.
      </h1>
      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-muted-foreground">
        O link pode ter sido movido, arquivado ou nunca existiu. Seus dados continuam no lugar —
        nenhum registro foi alterado.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
        <Link href="/app"><Button variant="brand"><Home className="h-4 w-4" /> Ir para o workspace</Button></Link>
        <Link href="/"><Button variant="outline"><ArrowLeft className="h-4 w-4" /> Voltar ao site</Button></Link>
        <Link href="/docs"><Button variant="ghost"><Compass className="h-4 w-4" /> Documentação</Button></Link>
      </div>
      <div className="mt-10 flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-[11px] text-muted-foreground shadow-sm">
        <Search className="h-3 w-3" />
        Dica: use <span className="kbd">⌘K</span> dentro do app para buscar qualquer tarefa ou projeto.
      </div>
    </div>
  );
}
