"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Fingerprint,
  Github,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input, Label } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const DEMO = { email: "marina@nexadigital.com.br", password: "TaskFlow@2026" };

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = React.useState<"signin" | "signup">("signin");
  const [email, setEmail] = React.useState(DEMO.email);
  const [password, setPassword] = React.useState(DEMO.password);
  const [show, setShow] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [mfa, setMfa] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.includes("@") || password.length < 6) {
      setError("Informe um e-mail válido e uma senha com ao menos 6 caracteres.");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    if (!mfa) {
      setMfa(true);
      setLoading(false);
      return;
    }
    if (code.replace(/\D/g, "").length !== 6) {
      setError("Digite os 6 dígitos do app autenticador. (Demo: qualquer código de 6 dígitos)");
      setLoading(false);
      return;
    }
    await new Promise((r) => setTimeout(r, 500));
    router.push("/app");
  };

  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      {/* left: form */}
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/"><Logo /></Link>
          <Link href="/app" className="text-[12px] text-muted-foreground hover:text-foreground">
            Explorar demo →
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-[380px]">
            <div className="mb-5">
              <h1 className="text-[24px] font-semibold tracking-[-0.025em]">
                {mfa ? "Verificação em duas etapas" : mode === "signin" ? "Entrar no TaskFlow" : "Criar sua conta"}
              </h1>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {mfa
                  ? "Abra seu app autenticador e informe o código de 6 dígitos."
                  : mode === "signin"
                    ? "Bem-vindo de volta. Acesse o workspace da Nexa Digital."
                    : "14 dias grátis. Sem cartão de crédito."}
              </p>
            </div>

            {!mfa && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" className="gap-1.5" onClick={() => router.push("/app")}>
                    <Github className="h-3.5 w-3.5" /> GitHub
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1.5" onClick={() => router.push("/app")}>
                    <span className="grid h-3.5 w-3.5 grid-cols-2 gap-px">
                      <span className="bg-[#f25022]" /><span className="bg-[#7fba00]" />
                      <span className="bg-[#00a4ef]" /><span className="bg-[#ffb900]" />
                    </span>
                    Microsoft
                  </Button>
                </div>
                <div className="my-4 flex items-center gap-2">
                  <Separator className="flex-1" />
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">ou continue com e-mail</span>
                  <Separator className="flex-1" />
                </div>
              </>
            )}

            <form onSubmit={submit} className="space-y-3">
              {!mfa ? (
                <>
                  {mode === "signup" && (
                    <div className="space-y-1.5">
                      <Label className="text-[12px]">Nome completo</Label>
                      <Input placeholder="Maria Silva" autoComplete="name" />
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <Label className="text-[12px]">E-mail corporativo</Label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@empresa.com.br" autoComplete="email" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-[12px]">Senha</Label>
                      <button type="button" className="text-[10.5px] text-brand-600 hover:underline dark:text-brand-400">Esqueci minha senha</button>
                    </div>
                    <div className="relative">
                      <Input
                        type={show ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••"
                        autoComplete={mode === "signin" ? "current-password" : "new-password"}
                      />
                      <button
                        type="button"
                        onClick={() => setShow((v) => !v)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
                        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                  {mode === "signin" ? (
                    <label className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
                      <Checkbox defaultChecked /> Manter sessão neste dispositivo por 7 dias
                    </label>
                  ) : (
                    <label className="flex items-start gap-2 text-[11px] text-muted-foreground">
                      <Checkbox defaultChecked className="mt-0.5" />
                      <span>
                        Li e aceito os{" "}
                        <Link href="/legal/termos" className="text-brand-600 hover:underline dark:text-brand-400">Termos de Uso</Link> e a{" "}
                        <Link href="/legal/privacidade" className="text-brand-600 hover:underline dark:text-brand-400">Política de Privacidade</Link>.
                      </span>
                    </label>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 rounded-lg border bg-surface-2/50 p-2.5">
                    <Fingerprint className="h-4 w-4 text-brand-500" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium">Autenticador TOTP</p>
                      <p className="truncate text-[10px] text-muted-foreground">{email}</p>
                    </div>
                    <button type="button" onClick={() => { setMfa(false); setCode(""); }} className="text-[10.5px] text-brand-600 hover:underline dark:text-brand-400">
                      trocar
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[12px]">Código de 6 dígitos</Label>
                    <Input
                      autoFocus
                      inputMode="numeric"
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="000000"
                      className="text-center font-mono text-[18px] tracking-[0.4em]"
                    />
                    <p className="text-center text-[10px] text-muted-foreground">Demo: qualquer combinação de 6 números</p>
                  </div>
                </>
              )}

              {error && <p className="rounded-md bg-rose-500/10 px-2 py-1.5 text-[11px] text-rose-600">{error}</p>}

              <Button type="submit" variant="brand" size="lg" className="w-full gap-2" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {mfa ? "Verificar e entrar" : mode === "signin" ? "Entrar" : "Criar conta"}
                {!loading && <ArrowRight className="h-3.5 w-3.5" />}
              </Button>
            </form>

            <div className="mt-4 rounded-lg border border-dashed bg-surface-2/40 p-2.5">
              <div className="flex items-center gap-1.5">
                <KeyRound className="h-3 w-3 text-brand-500" />
                <p className="text-[10.5px] font-semibold">Credenciais da demonstração</p>
              </div>
              <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                {DEMO.email} · {DEMO.password}
              </p>
            </div>

            <p className="mt-4 text-center text-[11.5px] text-muted-foreground">
              {mode === "signin" ? (
                <>Ainda não tem conta?{" "}
                  <button onClick={() => setMode("signup")} className="font-medium text-foreground hover:underline">Criar workspace</button>
                </>
              ) : (
                <>Já tem conta?{" "}
                  <button onClick={() => setMode("signin")} className="font-medium text-foreground hover:underline">Entrar</button>
                </>
              )}
            </p>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
              <Lock className="h-2.5 w-2.5" />
              Conexão TLS 1.3 · senha protegida com Argon2id
            </p>
          </motion.div>
        </div>

        <div className="flex items-center justify-between text-[10.5px] text-muted-foreground">
          <span>© {new Date().getFullYear()} TaskFlow</span>
          <div className="flex gap-3">
            <Link href="/legal/privacidade" className="hover:text-foreground">Privacidade</Link>
            <Link href="/legal/termos" className="hover:text-foreground">Termos</Link>
            <Link href="/docs" className="hover:text-foreground">Docs</Link>
          </div>
        </div>
      </div>

      {/* right: visual */}
      <div className="relative hidden overflow-hidden border-l bg-slate-950 p-10 text-slate-100 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 opacity-70" style={{ background: "radial-gradient(ellipse 70% 60% at 80% 10%, rgba(59,102,246,.35), transparent 60%), radial-gradient(ellipse 60% 50% at 10% 90%, rgba(34,197,138,.18), transparent 60%)" }} />
        <div className="relative flex items-center gap-2">
          <Badge className="border-white/15 bg-white/10 text-white">Demo oficial</Badge>
          <span className="text-[11px] text-slate-400">Workspace Nexa Digital</span>
        </div>

        <div className="relative">
          <h2 className="max-w-md text-balance text-[30px] font-semibold leading-[1.12] tracking-[-0.025em]">
            O sistema operacional do trabalho — com privacidade de verdade.
          </h2>
          <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-slate-400">
            Workspaces isolados, permissões em cascata, tempo real e governança LGPD completa. Tudo em um único lugar.
          </p>

          <div className="mt-8 space-y-2">
            {[
              { icon: ShieldCheck, title: "MFA obrigatório para admins", desc: "TOTP + WebAuthn · 100% dos Owners" },
              { icon: Lock, title: "Isolamento multi-tenant", desc: "RLS no PostgreSQL + guard no backend" },
              { icon: Sparkles, title: "Eventos garantidos", desc: "Transactional Outbox → RabbitMQ" },
            ].map((f) => (
              <div key={f.title} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.03] p-3 backdrop-blur">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-white">
                  <f.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[12px] font-medium">{f.title}</p>
                  <p className="text-[10.5px] text-slate-400">{f.desc}</p>
                </div>
                <Check className="ml-auto h-3.5 w-3.5 text-emerald-400" />
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-[10.5px] text-slate-500">
          <ShieldCheck className="h-3 w-3" />
          Conforme LGPD · dados hospedados no Brasil · auditoria imutável
        </div>
      </div>
    </div>
  );
}
