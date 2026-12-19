/**
 * De onde veio o lead: guarda a primeira entrada da visita (UTMs, site de
 * origem, página de entrada) e o último botão de destaque clicado. Vai junto
 * com o lead em custom_fields, então aparece no /painel e no alerta por e-mail
 * sem mudar o banco.
 */
const ENTRY_KEY = "nervvus_entrada";
const CTA_KEY = "nervvus_botao";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

type Entry = Partial<Record<(typeof UTM_KEYS)[number], string>> & {
  pagina?: string;
  site?: string;
  li_fat_id?: string;
};

const cut = (v: string | null | undefined, n = 120) => (v ?? "").trim().slice(0, n);

function store(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

function read<T>(key: string): T | null {
  try {
    const raw = store()?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    store()?.setItem(key, JSON.stringify(value));
  } catch {
    /* modo privado ou armazenamento cheio: segue sem origem */
  }
}

/** Domínio de quem mandou a visita, ignorando o próprio site. */
export function referrerSite(referrer: string, ownHost: string): string {
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (!host || host === ownHost.replace(/^www\./, "")) return "";
    if (/(^|\.)linkedin\.com$|^lnkd\.in$/.test(host)) return "linkedin";
    if (/(^|\.)google\./.test(host)) return "google";
    if (/(^|\.)(instagram|facebook)\.com$|^l\.instagram\.com$/.test(host))
      return "instagram/facebook";
    if (/(^|\.)whatsapp\.com$|^wa\.me$/.test(host)) return "whatsapp";
    return host;
  } catch {
    return "";
  }
}

/** Chamado uma vez ao abrir o site: registra só a primeira entrada da visita. */
export function captureEntry() {
  if (typeof window === "undefined" || read<Entry>(ENTRY_KEY)) return;
  const params = new URLSearchParams(window.location.search);
  const entry: Entry = {
    pagina: cut(window.location.pathname, 80) || "/",
    site: referrerSite(document.referrer, window.location.hostname),
    li_fat_id: params.get("li_fat_id") ? "sim" : undefined,
  };
  for (const k of UTM_KEYS) {
    const v = cut(params.get(k));
    if (v) entry[k] = v;
  }
  write(ENTRY_KEY, entry);
}

/** Guarda o texto do último botão de destaque (CTA) clicado. */
export function trackCtaClicks() {
  if (typeof document === "undefined") return () => {};
  const onClick = (event: MouseEvent) => {
    const el = (event.target as Element | null)?.closest?.("a, button");
    if (!el || (el instanceof HTMLButtonElement && el.type === "submit")) return;
    const isCta = el.hasAttribute("data-cta") || el.classList.contains("neon-glow");
    if (!isCta) return;
    const label = cut(el.getAttribute("data-cta") || el.textContent?.replace(/\s+/g, " "), 80);
    if (label) write(CTA_KEY, { botao: label, pagina: window.location.pathname });
  };
  document.addEventListener("click", onClick, { capture: true });
  return () => document.removeEventListener("click", onClick, { capture: true });
}

/** Campos de origem que vão junto com o lead (só os preenchidos). */
export function attributionFields(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const entry = read<Entry>(ENTRY_KEY) ?? {};
  const cta = read<{ botao?: string; pagina?: string }>(CTA_KEY);
  const canal = entry.utm_source || entry.site || (entry.li_fat_id ? "linkedin" : "") || "direto";
  const fields: Record<string, string> = {
    origem_canal: cut(canal),
    origem_midia: cut(entry.utm_medium),
    origem_campanha: cut(entry.utm_campaign),
    origem_anuncio: cut(entry.utm_content),
    origem_termo: cut(entry.utm_term),
    origem_entrada: cut(entry.pagina, 80),
    origem_envio: cut(window.location.pathname, 80),
    origem_botao: cut(cta?.botao, 80),
  };
  return Object.fromEntries(Object.entries(fields).filter(([, v]) => v));
}
