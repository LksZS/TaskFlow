import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileText, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LGPD_PRINCIPLES } from "@taskflow/shared";

export const metadata: Metadata = { title: "Jurídico" };

const POLICIES: Record<
  string,
  { title: string; updated: string; version: string; intro: string; sections: { title: string; body: string[] }[] }
> = {
  privacidade: {
    title: "Política de Privacidade",
    updated: "12 de novembro de 2026",
    version: "v3.2",
    intro:
      "Esta política descreve como a TaskFlow Tecnologia LTDA (“TaskFlow”) trata dados pessoais na plataforma, em conformidade com a Lei nº 13.709/2018 (LGPD) e as diretrizes da ANPD.",
    sections: [
      {
        title: "1. Papéis no tratamento",
        body: [
          "Em relação aos dados inseridos por clientes corporativos (colaboradores, tarefas, comentários e arquivos), a TaskFlow atua como operadora, seguindo as instruções do controlador.",
          "Em relação aos dados de cadastro, faturamento e relacionamento comercial da própria conta contratante, a TaskFlow atua como controladora independente.",
          "A qualificação depende das operações efetivamente realizadas, e não apenas do rótulo contratual.",
        ],
      },
      {
        title: "2. Dados coletados e finalidades",
        body: [
          "Identificação: nome, e-mail e foto de perfil — para autenticação, colaboração e comunicação.",
          "Autenticação: hash Argon2id de senha, segredos TOTP e registros de sessão — para proteger o acesso.",
          "Organizacional e operacional: cargo, equipe, tarefas e atribuições — para executar o serviço contratado.",
          "Comunicação: comentários, menções e anexos — para viabilizar a colaboração.",
          "Técnico: endereço IP, logs de acesso e dispositivo — para segurança e prevenção a fraudes.",
          "Não coletamos CPF, endereço residencial, documentos pessoais nem dados sensíveis para o funcionamento normal da plataforma.",
        ],
      },
      {
        title: "3. Bases legais",
        body: [
          "Execução de contrato (art. 7º, V) para o núcleo do serviço.",
          "Cumprimento de obrigação legal (art. 7º, II) para retenção fiscal e registros de acesso.",
          "Legítimo interesse (art. 7º, IX) para segurança da informação e melhoria do produto, com teste de proporcionalidade documentado.",
          "Consentimento (art. 7º, I) para comunicações de marketing, cookies analíticos e gravação de sessões.",
        ],
      },
      {
        title: "4. Compartilhamento com terceiros",
        body: [
          "Utilizamos operadores de hospedagem e infraestrutura (Microsoft Azure — Brazil South), envio de e-mail transacional e processamento de pagamentos.",
          "Todos os operadores possuem contrato com cláusulas de proteção de dados, avaliação de segurança e, quando aplicável, cláusulas contratuais padrão para transferências internacionais.",
          "Não vendemos dados pessoais e não compartilhamos dados para publicidade de terceiros.",
        ],
      },
      {
        title: "5. Retenção e descarte",
        body: [
          "Tarefas e projetos: enquanto o contrato estiver vigente e por até 5 anos após o encerramento, para defesa em processos.",
          "Logs de auditoria: 180 dias, com anonimização de IP e user-agent após o prazo.",
          "Exportações de dados: 7 dias após a geração, com exclusão automática.",
          "Incidentes: 5 anos, para prestação de contas à ANPD.",
        ],
      },
      {
        title: "6. Direitos do titular",
        body: [
          "O titular pode solicitar acesso, correção, anonimização, bloqueio, eliminação, portabilidade, informação sobre compartilhamento e revogação de consentimento diretamente na Central de Privacidade.",
          "O prazo de resposta é de 15 dias corridos, podendo ser prorrogado mediante justificativa expressa.",
          "O encarregado de dados (DPO) pode ser contatado em dpo@taskflow.com.br.",
        ],
      },
      {
        title: "7. Segurança",
        body: [
          "Senhas com Argon2id e pepper armazenado no Azure Key Vault; sessões com JWT de curta duração e refresh rotativo com detecção de reuso.",
          "Criptografia em trânsito (TLS 1.3) e em repouso (AES-256).",
          "Controle de acesso baseado em papéis, com isolamento por workspace aplicado no banco de dados.",
          "Rate limiting, proteção contra injeção, XSS e CSRF, e mascaramento de dados pessoais em logs de produção.",
          "Monitoramento contínuo, gestão de vulnerabilidades e testes de restauração trimestrais.",
        ],
      },
      {
        title: "8. Incidentes de segurança",
        body: [
          "Incidentes confirmados que possam acarretar risco ou dano relevante serão comunicados à ANPD e aos titulares afetados em até 3 dias úteis, conforme a Resolução CD/ANPD nº 15/2024.",
          "Cada incidente é registrado com protocolo, gravidade, ações de contenção, medidas corretivas e histórico de investigação.",
        ],
      },
      {
        title: "9. Encarregado e contato",
        body: [
          "Encarregado de Dados (DPO): Helena Castro.",
          "E-mail: dpo@taskflow.com.br · Endereço: Av. Paulista, 1000 — São Paulo/SP.",
        ],
      },
    ],
  },
  termos: {
    title: "Termos de Uso",
    updated: "12 de novembro de 2026",
    version: "v3.2",
    intro:
      "Estes termos regulam o uso da plataforma TaskFlow. Ao criar uma conta ou usar o serviço, você concorda integralmente com as condições abaixo.",
    sections: [
      {
        title: "1. Escopo do serviço",
        body: [
          "A TaskFlow fornece uma plataforma de gestão de projetos, tarefas e colaboração para organizações.",
          "O serviço é disponibilizado em regime de nuvem, com SLA conforme o plano contratado.",
        ],
      },
      {
        title: "2. Contas e acesso",
        body: [
          "O cliente é responsável por manter as credenciais seguras e habilitar MFA para administradores.",
          "Cada usuário deve ser identificado individualmente; é vedado o compartilhamento de contas.",
        ],
      },
      {
        title: "3. Uso aceitável",
        body: [
          "É proibido usar a plataforma para atividades ilícitas, armazenar conteúdo ilícito ou realizar engenharia reversa.",
          "O envio massivo de dados deve ser coordenado com o suporte para preservar a disponibilidade do serviço.",
        ],
      },
      {
        title: "4. Propriedade intelectual",
        body: [
          "O conteúdo inserido pelo cliente pertence ao cliente. A TaskFlow detém os direitos sobre o software, marca e documentação.",
        ],
      },
      {
        title: "5. Proteção de dados",
        body: [
          "O tratamento de dados pessoais segue a Política de Privacidade e o Aditivo de Tratamento de Dados (DPA) anexo ao contrato.",
        ],
      },
      {
        title: "6. Suspensão e rescisão",
        body: [
          "O descumprimento destes termos pode resultar em suspensão do acesso, mediante notificação quando cabível.",
          "Em caso de rescisão, os dados ficam disponíveis para exportação por 30 dias antes da exclusão definitiva.",
        ],
      },
      {
        title: "7. Limitação de responsabilidade",
        body: [
          "A responsabilidade da TaskFlow limita-se ao valor efetivamente pago nos 12 meses anteriores ao evento, salvo dolo ou culpa grave.",
        ],
      },
      {
        title: "8. Foro e legislação",
        body: [
          "Aplica-se a legislação brasileira. Fica eleito o foro da Comarca de São Paulo/SP, com preferência por mediação prévia.",
        ],
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = POLICIES[slug];
  if (!doc) notFound();

  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-5">
          <Link href="/"><Logo /></Link>
          <div className="flex items-center gap-2">
            <Link href={slug === "privacidade" ? "/legal/termos" : "/legal/privacidade"}>
              <Button variant="ghost" size="sm">{slug === "privacidade" ? "Termos de Uso" : "Privacidade"}</Button>
            </Link>
            <Link href="/app">
              <Button variant="brand" size="sm">Abrir demo</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10">
        <Link href="/" className="mb-5 inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3 w-3" /> Início
        </Link>
        <div className="flex items-center gap-2">
          {slug === "privacidade" ? <ShieldCheck className="h-4 w-4 text-emerald-500" /> : <FileText className="h-4 w-4 text-brand-500" />}
          <Badge variant="muted">{doc.version}</Badge>
          <span className="text-[11px] text-muted-foreground">Atualizada em {doc.updated}</span>
        </div>
        <h1 className="mt-2 text-[30px] font-semibold tracking-[-0.025em]">{doc.title}</h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{doc.intro}</p>

        {slug === "privacidade" && (
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            {LGPD_PRINCIPLES.map((p) => (
              <div key={p.key} className="rounded-lg border bg-card p-2.5">
                <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">{p.label}</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted-foreground">{p.description}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 space-y-6">
          {doc.sections.map((s) => (
            <section key={s.title} className="scroll-mt-20">
              <h2 className="text-[15px] font-semibold tracking-tight">{s.title}</h2>
              <div className="mt-1.5 space-y-1.5">
                {s.body.map((p, i) => (
                  <p key={i} className="text-[13px] leading-relaxed text-muted-foreground">{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-xl border bg-surface-1 p-4">
          <p className="text-[12px] font-semibold">Documentos relacionados</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {["Política de Retenção", "Registro de Tratamento (RoPA)", "Política de Segurança", "Plano de Resposta a Incidentes", "RIPD", "Gestão de Fornecedores"].map((d) => (
              <Badge key={d} variant="outline" className="text-[9.5px] font-normal">{d}</Badge>
            ))}
          </div>
          <p className="mt-3 text-[10.5px] text-muted-foreground">
            Disponíveis sob solicitação ao DPO em dpo@taskflow.com.br ou por meio do módulo de privacidade na plataforma.
          </p>
        </div>
      </main>

      <footer className="border-t py-6 text-center text-[11px] text-muted-foreground">
        © {new Date().getFullYear()} TaskFlow Tecnologia LTDA · Conforme LGPD
      </footer>
    </div>
  );
}
