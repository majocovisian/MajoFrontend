import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@/types/auth.types";

export type LayoutRole = UserRole;

export interface LayoutUser {
  id?: number;
  name: string;
  shortName: string;
  initials: string;
  role: LayoutRole;
  roleLabel: string;
  avatarUrl: string;
  cargo?: string | null; // ✅ NUEVO
}

export interface LayoutNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: LayoutRole[];
}

export interface LayoutNavSection {
  label: string;
  icon: LucideIcon;
  roles: LayoutRole[];
  items: LayoutNavItem[];
} 