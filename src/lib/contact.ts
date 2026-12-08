export const WHATSAPP_NUMBER = "5561998068497";

export const waHref = (msg: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
