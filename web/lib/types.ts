export const AREAS = ["RH", "TELEMARKETING", "BACKOFFICE", "MARKETING", "FINANCEIRO"] as const;
export type Area = (typeof AREAS)[number];

export const AREA_LABEL: Record<Area, string> = {
  RH: "Recursos Humanos",
  TELEMARKETING: "Telemarketing",
  BACKOFFICE: "Back office",
  MARKETING: "Marketing",
  FINANCEIRO: "Financeiro",
};

export const CONTRACT_TYPES = ["CLT", "PJ", "Temporário", "Estágio", "Jovem aprendiz"] as const;

export interface Service {
  id: string;
  slug: string;
  area: Area;
  title: string;
  summary: string;
  description: string;
  benefits: string[];
  icon: string | null;
  coverImageUrl: string | null;
  sortOrder: number;
  published: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
}

export type ServiceInput = Pick<
  Service,
  "slug" | "area" | "title" | "summary" | "description" | "benefits" | "icon" | "coverImageUrl" | "seoTitle" | "seoDescription"
>;

export const SETTING_KEYS = [
  "brand_name",
  "owner_name",
  "tagline",
  "whatsapp_number",
  "whatsapp_default_message",
  "contact_email",
  "phone",
  "instagram",
  "linkedin",
  "home_hero_title",
  "home_hero_subtitle",
  "home_about_text",
  "about_history",
  "about_values",
  "privacy_policy",
  "default_seo_title",
  "default_seo_description",
  "og_image_url",
] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];
export type Settings = Record<SettingKey, string>;

export type LeadStatus = "NEW" | "CONTACTED" | "PROPOSAL_SENT" | "WON" | "LOST";
export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  NEW: "Novo",
  CONTACTED: "Contatado",
  PROPOSAL_SENT: "Proposta enviada",
  WON: "Ganho",
  LOST: "Perdido",
};

export type Role = "ADMIN" | "EDITOR";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
}

export interface LeadRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  serviceId: string | null;
  serviceTitle: string | null;
  status: LeadStatus;
  source: string | null;
  createdAt: string;
}

export interface LeadNote {
  id: string;
  author: string;
  note: string;
  createdAt: string;
}

export interface LeadDetail extends Omit<LeadRow, "serviceTitle"> {
  serviceTitle: string | null;
  message: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  landingPage: string | null;
  consentAt: string;
  notes: LeadNote[];
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface Dashboard {
  total: number;
  byStatus: Record<LeadStatus, number>;
  daily: { date: string; count: number }[];
  bySource: { name: string; count: number }[];
  byService: { name: string; count: number }[];
  conversionRate: number;
  candidates: number;
  candidatesByArea: { name: string; count: number }[];
  jobsPublished: number;
}

export interface ApiErrorBody {
  status: number;
  message: string;
  fieldErrors: { field: string; message: string }[];
}

export const JOB_AREAS = ["ADMINISTRATIVA", "OPERACIONAL"] as const;
export type JobArea = (typeof JOB_AREAS)[number];
export const JOB_AREA_LABEL: Record<JobArea, string> = { ADMINISTRATIVA: "Administrativa", OPERACIONAL: "Operacional" };

export type CandidateStatus = "NEW" | "REVIEWING" | "ARCHIVED";
export const CANDIDATE_STATUS_LABEL: Record<CandidateStatus, string> = { NEW: "Novo", REVIEWING: "Em análise", ARCHIVED: "Arquivado" };

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  area: JobArea | null;
  jobId: string | null;
  jobTitle: string | null;
  message: string | null;
  status: CandidateStatus;
  consentAt: string;
  createdAt: string;
}

export interface Job {
  area: JobArea | null;
  id: string;
  title: string;
  location: string | null;
  contractType: string | null;
  description: string;
  published: boolean;
  sortOrder: number;
}

export interface Testimonial {
  id: string;
  author: string;
  role: string | null;
  text: string;
  published: boolean;
  sortOrder: number;
}
