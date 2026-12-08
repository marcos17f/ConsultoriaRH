import {
  Briefcase,
  Building2,
  ClipboardList,
  Database,
  Handshake,
  Headset,
  ListChecks,
  Megaphone,
  MessagesSquare,
  PhoneCall,
  Sparkles,
  Timer,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export const ICONS: Record<string, LucideIcon> = {
  users: Users,
  briefcase: Briefcase,
  "phone-call": PhoneCall,
  headset: Headset,
  megaphone: Megaphone,
  "trending-up": TrendingUp,
  wallet: Wallet,
  building: Building2,
  "clipboard-list": ClipboardList,
  handshake: Handshake,
  sparkles: Sparkles,
  messages: MessagesSquare,
  "list-checks": ListChecks,
  database: Database,
  timer: Timer,
};

export function ServiceIcon({ name, className }: { name: string | null; className?: string }) {
  const Icon = (name && ICONS[name]) || Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
