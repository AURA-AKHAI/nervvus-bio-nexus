// LinkedIn Insight Tag (Campaign Manager da NERVVUS).
export const LINKEDIN_PARTNER_ID = "11518881";

// IDs das conversões criadas no Campaign Manager (Avaliar → Acompanhamento de
// conversões → "Evento específico"). Vazio = conversão ainda não criada: nada é
// enviado ao LinkedIn.
export const LINKEDIN_CONVERSIONS = {
  // Qualquer clique que abre conversa no WhatsApp (todos os links wa.me do
  // site e o envio do formulário de aplicação).
  whatsapp: "",
};

type Lintrk = (action: "track", data: { conversion_id: number }) => void;

/** Envia uma conversão ao LinkedIn, se ela já tiver ID configurado. */
export function trackLinkedInConversion(key: keyof typeof LINKEDIN_CONVERSIONS) {
  const id = LINKEDIN_CONVERSIONS[key];
  if (!id || typeof window === "undefined") return;
  const lintrk = (window as unknown as { lintrk?: Lintrk }).lintrk;
  if (typeof lintrk === "function") lintrk("track", { conversion_id: Number(id) });
}
