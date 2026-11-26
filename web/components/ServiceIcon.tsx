import {
  Briefcase,
  Building2,
  ClipboardList,
  Handshake,
  Headset,
  Megaphone,
  PhoneCall,
  Sparkles,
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
};

export function ServiceIcon({ name, className }: { name: string | null; className?: string }) {
  const Icon = (name && ICONS[name]) || Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
