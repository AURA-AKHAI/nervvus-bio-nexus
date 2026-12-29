import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import type { Session } from "@supabase/supabase-js";
import { toast } from "sonner";

import { syncLeadAlertStatus } from "@/lib/lead-alert.functions";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export const Route = createFileRoute("/painel")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Painel de leads — NERVVUS" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PainelPage,
});

type Status =
  "novo" | "em_analise" | "qualificado" | "agendado" | "recusado" | "fechado" | "cancelado";

type Lead = {
  id: string;
  nome: string;
  email: string;
  telefone: string | null;
  empresa: string | null;
  cargo: string | null;
  faturamento: string | null;
  mensagem: string | null;
  trilha: string | null;
  custom_fields: Record<string, string> | null;
  status: Status;
  agendado_em: string | null;
  created_at: string;
  updated_at: string;
};

const STATUS: { key: Status; label: string; tone: string }[] = [
  { key: "novo", label: "Novo", tone: "bg-primary/15 text-primary border-primary/40" },
  { key: "em_analise", label: "Em conversa", tone: "bg-sky-400/10 text-sky-300 border-sky-400/40" },
  {
    key: "qualificado",
    label: "Qualificado",
    tone: "bg-violet-400/10 text-violet-300 border-violet-400/40",
  },
  {
    key: "agendado",
    label: "Agendado",
    tone: "bg-amber-400/10 text-amber-300 border-amber-400/40",
  },
  {
    key: "fechado",
    label: "Fechado",
    tone: "bg-emerald-400/10 text-emerald-300 border-emerald-400/40",
  },
  { key: "recusado", label: "Recusado", tone: "bg-white/5 text-muted-foreground border-white/15" },
  {
    key: "cancelado",
    label: "Cancelado",
    tone: "bg-white/5 text-muted-foreground border-white/15",
  },
];
const statusInfo = (s: Status) => STATUS.find((x) => x.key === s) ?? STATUS[0];

const TRILHA: Record<string, string> = {
  PRISMA: "Mentoria PRISMA",
  VECTIS: "Trilha VECTIS",
  HELIX: "Mentoria HÉLIX",
  NR1: "Programa NR-1",
};

const COLUMNS =
  "id, nome, email, telefone, empresa, cargo, faturamento, mensagem, trilha, custom_fields, status, agendado_em, created_at, updated_at";

async function getClient() {
  const { supabase } = await import("@/integrations/supabase/client");
  return supabase;
}

/* ---------- helpers ---------- */

function hoursSince(iso: string) {
  return (Date.now() - new Date(iso).getTime()) / 36e5;
}

function ago(iso: string) {
  const h = hoursSince(iso);
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} min`;
  if (h < 24) return `${Math.round(h)} h`;
  const d = Math.round(h / 24);
  return `${d} ${d === 1 ? "dia" : "dias"}`;
}

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function waPhone(raw: string | null) {
  const d = (raw ?? "").replace(/\D/g, "");
  if (!d) return null;
  if (d.startsWith("55") && d.length >= 12) return d;
  if (d.length === 10 || d.length === 11) return `55${d}`;
  return d;
}

function waLink(lead: Lead) {
  const phone = waPhone(lead.telefone);
  if (!phone) return null;
  const first = lead.nome.trim().split(/\s+/)[0];
  const trilha = lead.trilha && TRILHA[lead.trilha] ? ` para a ${TRILHA[lead.trilha]}` : "";
  const text =
    `Olá, ${first}! Aqui é o Geovane, da NERVVUS. Recebi a sua aplicação${trilha}` +
    `${lead.empresa ? ` pela ${lead.empresa}` : ""} e quero entender melhor o seu momento. ` +
    `Qual o melhor dia desta semana para conversarmos 20 minutos?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/** Score simples e explicável: quem mais provavelmente vira cliente. */
function heat(lead: Lead) {
  let s = 0;
  const fat = (lead.faturamento ?? "").toLowerCase();
  if (/(\d{2,}\s*m|milh|bi|100|50|20)/.test(fat)) s += 2;
  else if (fat) s += 1;
  if (
    /(ceo|fundador|founder|s[óo]ci|diretor|presidente|owner|c-level|cfo|coo|cto)/i.test(
      lead.cargo ?? "",
    )
  )
    s += 2;
  if ((lead.mensagem ?? "").length > 80) s += 1;
  if (lead.trilha) s += 1;
  // NR-1: porte da empresa (abaixo de 20 funcionários raramente fecha o piloto).
  const porte = lead.custom_fields?.["funcionarios"] ?? "";
  if (/^(20 a 50|51 a 100|101 a 300|Mais de 300)$/.test(porte)) s += 2;
  return s >= 4 ? "Quente" : s >= 2 ? "Morno" : "Frio";
}

function toCSV(leads: Lead[]) {
  const cols: (keyof Lead)[] = [
    "created_at",
    "nome",
    "email",
    "telefone",
    "empresa",
    "cargo",
    "faturamento",
    "trilha",
    "status",
    "mensagem",
  ];
  const extra = ["funcionarios", "origem_canal", "origem_campanha", "origem_botao"];
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [
    [...cols, ...extra].join(","),
    ...leads.map((l) =>
      [...cols.map((c) => esc(l[c])), ...extra.map((k) => esc(l.custom_fields?.[k]))].join(","),
    ),
  ].join("\n");
}

/* ---------- page ---------- */

type Gate = "loading" | "signed_out" | "not_admin" | "admin" | "offline";

function PainelPage() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [gate, setGate] = useState<Gate>("loading");

  useEffect(() => {
    let unsub: (() => void) | undefined;
    (async () => {
      try {
        const supabase = await getClient();
        const { data } = await supabase.auth.getSession();
        setSession(data.session);
        const sub = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
        unsub = () => sub.data.subscription.unsubscribe();
      } catch {
        setGate("offline");
      }
    })();
    return () => unsub?.();
  }, []);

  useEffect(() => {
    if (session === undefined) return;
    if (!session) {
      setGate((g) => (g === "offline" ? g : "signed_out"));
      return;
    }
    setGate("loading");
    (async () => {
      const supabase = await getClient();
      const { data, error } = await (
        supabase.rpc as unknown as (
          fn: string,
        ) => Promise<{ data: boolean | null; error: { message: string } | null }>
      )("is_panel_admin");
      setGate(!error && data ? "admin" : "not_admin");
    })();
  }, [session]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] tracking-[0.28em] text-primary uppercase">
              Nervvus · área privada
            </p>
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">Painel de leads</h1>
          </div>
          {session && (
            <button
              onClick={async () => (await getClient()).auth.signOut()}
              className="rounded-full border border-white/15 px-4 py-2 text-xs text-muted-foreground hover:text-foreground"
            >
              Sair
            </button>
          )}
        </header>

        {gate === "loading" && <p className="text-sm text-muted-foreground">Carregando…</p>}
        {gate === "offline" && (
          <Notice title="Banco indisponível">
            O site não encontrou a conexão com o banco de dados. Confira as variáveis do Supabase na
            hospedagem.
          </Notice>
        )}
        {gate === "signed_out" && <Login />}
        {gate === "not_admin" && session && <NotAdmin userId={session.user.id} />}
        {gate === "admin" && <Leads />}
      </div>
    </main>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass-panel mx-auto max-w-lg rounded-2xl p-8">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

/* ---------- login ---------- */

function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const supabase = await getClient();
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) toast.error("Não foi possível entrar", { description: error.message });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/painel` },
        });
        if (error) toast.error("Não foi possível criar o acesso", { description: error.message });
        else if (!data.session)
          toast.success("Confira o seu e-mail", {
            description: "Clique no link de confirmação e depois entre aqui.",
          });
      }
    } finally {
      setBusy(false);
    }
  }

  const input =
    "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary/60";

  return (
    <form onSubmit={submit} className="glass-panel mx-auto max-w-sm space-y-4 rounded-2xl p-8">
      <h2 className="font-display text-lg font-semibold">
        {mode === "in" ? "Entrar" : "Criar acesso"}
      </h2>
      <input
        className={input}
        type="email"
        required
        autoComplete="email"
        placeholder="E-mail"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className={input}
        type="password"
        required
        minLength={8}
        autoComplete={mode === "in" ? "current-password" : "new-password"}
        placeholder="Senha (mín. 8 caracteres)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button
        disabled={busy}
        className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
      >
        {busy ? "Aguarde…" : mode === "in" ? "Entrar" : "Criar acesso"}
      </button>
      <button
        type="button"
        onClick={() => setMode(mode === "in" ? "up" : "in")}
        className="w-full text-xs text-muted-foreground hover:text-foreground"
      >
        {mode === "in" ? "Primeiro acesso? Criar conta" : "Já tenho conta"}
      </button>
    </form>
  );
}

function NotAdmin({ userId }: { userId: string }) {
  const sql = `insert into public.panel_admins (user_id) values ('${userId}');`;
  return (
    <Notice title="Acesso ainda não liberado">
      <p>
        Você entrou, mas esta conta ainda não tem permissão para ver os leads. Para liberar, rode
        este comando uma única vez no banco (no Lovable: “execute este SQL”):
      </p>
      <pre className="overflow-x-auto rounded-lg bg-black/40 p-3 text-xs text-foreground">
        {sql}
      </pre>
      <button
        onClick={() =>
          navigator.clipboard.writeText(sql).then(() => toast.success("Comando copiado"))
        }
        className="rounded-full border border-primary/40 px-4 py-2 text-xs text-primary"
      >
        Copiar comando
      </button>
    </Notice>
  );
}

/* ---------- leads ---------- */

function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Status | "todos" | "esperando">("esperando");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = await getClient();
    const { data, error } = await supabase
      .from("lead_requests")
      .select(COLUMNS)
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) toast.error("Erro ao carregar leads", { description: error.message });
    else setLeads((data ?? []) as unknown as Lead[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
    const poll = window.setInterval(load, 60_000);
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const supabase = await getClient();
      if (cancelled) return;
      const ch = supabase
        .channel(`painel-leads-${Math.random().toString(36).slice(2)}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "lead_requests" }, (p) => {
          if (p.eventType === "INSERT") {
            const nome = (p.new as Lead).nome;
            toast.success("Novo lead chegou", { description: nome });
            if (typeof Notification !== "undefined" && Notification.permission === "granted")
              new Notification("Novo lead — NERVVUS", { body: nome });
          }
          void load();
        })
        .subscribe();
      cleanup = () => void supabase.removeChannel(ch);
    })();
    return () => {
      cancelled = true;
      window.clearInterval(poll);
      cleanup?.();
    };
  }, [load]);

  async function setStatus(id: string, status: Status) {
    const prev = leads;
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, status } : l)));
    const supabase = await getClient();
    const { error } = await supabase
      .from("lead_requests")
      .update({ status } as never)
      .eq("id", id);
    if (error) {
      setLeads(prev);
      toast.error("Não foi possível mudar o status", { description: error.message });
    } else {
      toast.success(`Status: ${statusInfo(status).label}`);
      // Mark the lead's alert email in contato@ as answered, so the Radar agrees.
      syncLeadAlertStatus({ data: { leadId: id } })
        .then(({ result }) => {
          if (result === "failed")
            toast.warning("Status salvo, mas o Radar não foi avisado", {
              description: "Tente mudar o status de novo em alguns minutos.",
            });
        })
        .catch(() =>
          toast.warning("Status salvo, mas o Radar não foi avisado", {
            description: "Tente mudar o status de novo em alguns minutos.",
          }),
        );
    }
  }

  const kpi = useMemo(() => {
    const waiting = leads.filter((l) => l.status === "novo");
    return {
      waiting: waiting.length,
      late: waiting.filter((l) => hoursSince(l.created_at) > 24).length,
      scheduled: leads.filter((l) => l.status === "agendado").length,
      month: leads.filter((l) => hoursSince(l.created_at) <= 24 * 30).length,
    };
  }, [leads]);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return leads
      .filter((l) =>
        filter === "todos"
          ? true
          : filter === "esperando"
            ? l.status === "novo"
            : l.status === filter,
      )
      .filter((l) =>
        !term
          ? true
          : [l.nome, l.email, l.empresa, l.cargo, l.telefone, l.trilha]
              .join(" ")
              .toLowerCase()
              .includes(term),
      )
      .sort((a, b) =>
        filter === "esperando"
          ? new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          : 0,
      );
  }, [leads, filter, q]);

  const open = leads.find((l) => l.id === openId) ?? null;

  function exportCSV() {
    const blob = new Blob(["\ufeff" + toCSV(shown)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `leads-nervvus-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const [importing, setImporting] = useState(false);

  async function importLinkedIn(file: File) {
    setImporting(true);
    try {
      const { leadsFromLinkedInCSV, leadKeys } = await import("@/lib/linkedin-csv");
      const rows = leadsFromLinkedInCSV(await file.text());
      if (!rows.length) {
        toast.error("Planilha vazia", { description: "Nenhuma linha de lead foi encontrada." });
        return;
      }
      const seen = new Set(leads.flatMap((l) => leadKeys(l)));
      const supabase = await getClient();
      let added = 0;
      let repeated = 0;
      const problems: string[] = [];
      for (const row of rows) {
        if (!row.ok) {
          problems.push(`linha ${row.line}: ${row.error}`);
          continue;
        }
        const keys = leadKeys(row.lead);
        if (keys.some((k) => seen.has(k))) {
          repeated++;
          continue;
        }
        const { lead } = row;
        const { error } = await supabase.from("lead_requests").insert({
          nome: lead.nome,
          email: lead.email.toLowerCase(),
          telefone: lead.telefone,
          empresa: lead.empresa,
          cargo: lead.cargo,
          faturamento: null,
          mensagem: lead.mensagem || null,
          trilha: lead.trilha ?? "NR1",
          custom_fields: lead.custom_fields || {},
          origem: "landing_page",
        } as never);
        if (error) problems.push(`linha ${row.line}: ${error.message}`);
        else {
          added++;
          keys.forEach((k) => seen.add(k));
        }
      }
      const summary = `${added} ${added === 1 ? "lead novo" : "leads novos"}, ${repeated} já ${
        repeated === 1 ? "estava" : "estavam"
      } no painel${problems.length ? `, ${problems.length} com problema` : ""}.`;
      if (problems.length)
        toast.warning(summary, { description: problems.slice(0, 4).join(" · "), duration: 15000 });
      else toast.success(summary);
      void load();
    } catch (err) {
      toast.error("Não foi possível ler a planilha", {
        description: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setImporting(false);
    }
  }

  const headline =
    kpi.waiting === 0
      ? "Nenhum lead esperando resposta."
      : `${kpi.waiting} ${kpi.waiting === 1 ? "lead esperando" : "leads esperando"} resposta${
          kpi.late ? ` — ${kpi.late} há mais de 24 h` : ""
        }.`;

  return (
    <section>
      <p className="mb-5 text-lg">{headline}</p>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Kpi label="Esperando resposta" value={kpi.waiting} accent />
        <Kpi label="Há mais de 24 h" value={kpi.late} warn={kpi.late > 0} />
        <Kpi label="Agendados" value={kpi.scheduled} />
        <Kpi label="Últimos 30 dias" value={kpi.month} />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(
          [
            ["esperando", "Esperando"],
            ["todos", "Todos"],
          ] as const
        ).map(([k, label]) => (
          <Chip key={k} active={filter === k} onClick={() => setFilter(k)}>
            {label}
          </Chip>
        ))}
        {STATUS.filter((s) => s.key !== "novo").map((s) => (
          <Chip key={s.key} active={filter === s.key} onClick={() => setFilter(s.key)}>
            {s.label}
          </Chip>
        ))}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar nome, empresa, e-mail…"
          className="ml-auto min-w-[200px] flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm outline-none focus:border-primary/60 sm:flex-none"
        />
        <button
          onClick={exportCSV}
          className="rounded-full border border-white/15 px-4 py-2 text-xs text-muted-foreground hover:text-foreground"
        >
          Exportar CSV
        </button>
        <label
          title="No Campaign Manager: Formulários de geração de leads → Baixar leads (.csv)"
          className={`cursor-pointer rounded-full border border-primary/40 px-4 py-2 text-xs text-primary hover:bg-primary/10 ${
            importing ? "pointer-events-none opacity-50" : ""
          }`}
        >
          {importing ? "Importando…" : "Importar do LinkedIn"}
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void importLinkedIn(f);
            }}
          />
        </label>
        {typeof Notification !== "undefined" && Notification.permission === "default" && (
          <button
            onClick={() => Notification.requestPermission()}
            className="rounded-full border border-primary/40 px-4 py-2 text-xs text-primary"
          >
            Avisar lead novo
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Carregando leads…</p>
      ) : shown.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground">
          {leads.length === 0
            ? "Ainda não há leads no banco. Eles aparecem aqui assim que alguém enviar o formulário do site."
            : "Nenhum lead neste filtro."}
        </div>
      ) : (
        <ul className="space-y-2">
          {shown.map((l) => {
            const st = statusInfo(l.status);
            const late = l.status === "novo" && hoursSince(l.created_at) > 24;
            const h = heat(l);
            return (
              <li key={l.id}>
                <button
                  onClick={() => setOpenId(l.id)}
                  className="glass-panel flex w-full flex-wrap items-center gap-x-4 gap-y-1 rounded-xl px-4 py-3 text-left transition hover:border-primary/40"
                >
                  <span className="min-w-0 flex-1 basis-full sm:basis-0">
                    <span className="block truncate font-medium">{l.nome}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {[l.cargo, l.empresa].filter(Boolean).join(" · ") || l.email}
                    </span>
                  </span>
                  {l.trilha && (
                    <span className="text-xs text-muted-foreground">
                      {TRILHA[l.trilha] ?? l.trilha}
                    </span>
                  )}
                  <span
                    className={`text-xs ${h === "Quente" ? "text-primary" : "text-muted-foreground"}`}
                  >
                    {h}
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${st.tone}`}>
                    {st.label}
                  </span>
                  <span
                    className={`text-xs sm:w-28 sm:text-right ${late ? "text-amber-300" : "text-muted-foreground"}`}
                  >
                    {l.status === "novo" ? `esperando ${ago(l.created_at)}` : fmtDate(l.created_at)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Sheet open={!!open} onOpenChange={(v) => !v && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto bg-background text-foreground sm:max-w-md">
          {open && <Detail lead={open} onStatus={(s) => setStatus(open.id, s)} />}
        </SheetContent>
      </Sheet>
    </section>
  );
}

function Kpi({
  label,
  value,
  accent,
  warn,
}: {
  label: string;
  value: number;
  accent?: boolean;
  warn?: boolean;
}) {
  return (
    <div className="glass-panel rounded-xl p-4">
      <div
        className={`font-display text-3xl font-semibold ${warn ? "text-amber-300" : accent ? "text-primary" : ""}`}
      >
        {value}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs transition ${
        active
          ? "border-primary/60 bg-primary/15 text-primary"
          : "border-white/10 text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Detail({ lead, onStatus }: { lead: Lead; onStatus: (s: Status) => void }) {
  const wa = waLink(lead);
  const rows: [string, string | null][] = [
    ["E-mail", lead.email],
    ["Telefone", lead.telefone],
    ["Empresa", lead.empresa],
    ["Cargo", lead.cargo],
    ["Faturamento", lead.faturamento],
    ["Trilha", lead.trilha ? (TRILHA[lead.trilha] ?? lead.trilha) : null],
    ["Chegou em", fmtDate(lead.created_at)],
    ["Agendado para", lead.agendado_em ? fmtDate(lead.agendado_em) : null],
  ];
  const custom = Object.entries(lead.custom_fields ?? {}).filter(([, v]) => v);

  return (
    <div className="space-y-6">
      <SheetHeader>
        <SheetTitle className="font-display text-xl text-foreground">{lead.nome}</SheetTitle>
        <p className="text-xs text-muted-foreground">
          {heat(lead)} ·{" "}
          {lead.status === "novo"
            ? `esperando há ${ago(lead.created_at)}`
            : statusInfo(lead.status).label}
        </p>
      </SheetHeader>

      <div className="flex flex-wrap gap-2">
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
          >
            Abrir no WhatsApp
          </a>
        )}
        <a
          href={`mailto:${lead.email}`}
          className="rounded-full border border-white/15 px-4 py-2 text-xs text-muted-foreground hover:text-foreground"
        >
          Enviar e-mail
        </a>
        {lead.status === "novo" && (
          <button
            onClick={() => onStatus("em_analise")}
            className="rounded-full border border-primary/40 px-4 py-2 text-xs text-primary"
          >
            Marcar como respondido
          </button>
        )}
      </div>
      <p className="-mt-3 text-[11px] text-muted-foreground">
        O WhatsApp abre com uma mensagem pronta para você revisar. Nada é enviado sem você apertar
        enviar.
      </p>

      <label className="block text-xs text-muted-foreground">
        Status
        <select
          value={lead.status}
          onChange={(e) => onStatus(e.target.value as Status)}
          className="mt-1 w-full rounded-xl border border-white/10 bg-background px-3 py-2 text-sm text-foreground"
        >
          {STATUS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </label>

      <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-2 text-sm">
        {rows
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="break-words">{v}</dd>
            </div>
          ))}
      </dl>

      {lead.mensagem && (
        <div>
          <h3 className="mb-1 text-xs text-muted-foreground">Mensagem</h3>
          <p className="whitespace-pre-wrap rounded-xl bg-white/5 p-3 text-sm">{lead.mensagem}</p>
        </div>
      )}

      {custom.length > 0 && (
        <div>
          <h3 className="mb-1 text-xs text-muted-foreground">Respostas da trilha</h3>
          <dl className="space-y-2 rounded-xl bg-white/5 p-3 text-sm">
            {custom.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted-foreground">{k.replace(/_/g, " ")}</dt>
                <dd className="whitespace-pre-wrap">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
