import type { LucideIcon } from "lucide-react";

export type AccountType = "Customer" | "Technician" | "admin";

export type DashboardRole = "customer" | "technician" | "admin";

export type MenuItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export type SessionUser = {
  name?: string;
  email?: string;
  image?: string | null;
  accountType?: string;
  role?: string;
};

/* Admin overview: raw listUsers rows */
export type UserRow = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  accountType?: string | null;
  role?: string | null;
  createdAt: string | Date;
};

/* Admin technicians page: rows with a known account type */
export type ManagedUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
  accountType?: AccountType;
  createdAt: string | Date;
};

/* Sign-up form */
export type SignUpRole = "Customer" | "Technician";

export type SignUpData = {
  name: string;
  email: string;
  role: SignUpRole;
  password: string;
  confirmPassword: string;
};

/* Profile edit form */
export type ProfileFormState = {
  name: string;
  image: string;
  phone: string;
  area: string;
  bio: string;
};
