import { z } from "zod";

export const leadSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, { message: "Informe o seu nome completo." })
    .max(120, { message: "Nome demasiado longo." }),
  email: z
    .string()
    .trim()
    .email({ message: "E-mail inválido." })
    .max(255, { message: "E-mail demasiado longo." }),
  telefone: z
    .string()
    .trim()
    .min(8, { message: "Telefone inválido." })
    .max(30, { message: "Telefone inválido." })
    .regex(/^[0-9+()\s-]+$/, { message: "Telefone inválido." }),
  empresa: z
    .string()
    .trim()
    .min(2, { message: "Informe a sua empresa." })
    .max(140, { message: "Nome de empresa demasiado longo." }),
  cargo: z
    .string()
    .trim()
    .min(2, { message: "Informe o seu cargo." })
    .max(140, { message: "Cargo demasiado longo." }),
  faturamento: z
    .string()
    .trim()
    .max(60, { message: "Valor inválido." })
    .optional()
    .or(z.literal("")),
  mensagem: z
    .string()
    .trim()
    .max(1500, { message: "Máximo de 1500 caracteres." })
    .optional()
    .or(z.literal("")),
  trilha: z
    .enum(["PRISMA", "VECTIS", "HELIX", "NR1"])
    .optional(),
  custom_fields: z.record(z.string()).optional(),
});


export type LeadInput = z.infer<typeof leadSchema>;
