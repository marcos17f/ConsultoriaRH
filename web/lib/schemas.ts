import { z } from "zod";

export const leadSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(120, "Máximo de 120 caracteres"),
  email: z.string().trim().email("Informe um e-mail válido").max(255),
  phone: z.string().trim().max(30, "Máximo de 30 caracteres").optional(),
  company: z.string().trim().max(160, "Máximo de 160 caracteres").optional(),
  serviceId: z.string().optional(),
  message: z.string().trim().min(5, "Conte um pouco sobre o que você precisa").max(2000, "Máximo de 2000 caracteres"),
  consent: z.boolean().refine((v) => v, "É necessário aceitar a política de privacidade"),
  website: z.string().optional(),
});
export type LeadForm = z.infer<typeof leadSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido"),
  password: z.string().min(1, "Informe a senha"),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const serviceSchema = z.object({
  title: z.string().trim().min(1, "Informe o título").max(160),
  slug: z
    .string()
    .trim()
    .min(1, "Informe o slug")
    .max(160)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use letras minúsculas, números e hífens"),
  area: z.enum(["RH", "TELEMARKETING", "BACKOFFICE", "MARKETING", "FINANCEIRO"]),
  summary: z.string().trim().min(1, "Informe o resumo").max(400, "Máximo de 400 caracteres"),
  description: z.string().max(20000),
  benefits: z.array(z.object({ value: z.string().trim().max(200) })).max(20, "Máximo de 20 benefícios"),
  icon: z.string().max(60).optional(),
  coverImageUrl: z.string().max(500).optional(),
  seoTitle: z.string().max(160).optional(),
  seoDescription: z.string().max(300).optional(),
});
export type ServiceForm = z.infer<typeof serviceSchema>;

export const userSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome").max(120),
  email: z.string().trim().email("Informe um e-mail válido"),
  password: z.string().min(8, "Mínimo de 8 caracteres").max(72).optional().or(z.literal("")),
  role: z.enum(["ADMIN", "EDITOR"]),
  active: z.boolean(),
});
export type UserForm = z.infer<typeof userSchema>;
