export type ApprovalStatus = "pending" | "approved" | "rejected";

/* Public services listing (/services) */
export interface IService {
  _id: string;
  title: string;
  category: string;
  image: string;
  serviceMode: "Home Visit" | "Shop Drop-off";
  serviceArea: string;
  basePrice: number;
  technicianName: string;
  estimatedDuration: string;
}

export interface ServicesResponse {
  success: boolean;
  data: IService[];
}

export interface ServicesPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    mode?: string;
    sort?: string;
  }>;
}

/* Featured services section on the home page */
export interface FeaturedService {
  _id: string;
  title: string;
  category: string;
  serviceMode: string;
  basePrice: number;
  technicianName: string;
  image: string;
}

/* Service details page (/services/[id]) */
export interface ServiceDetail {
  _id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  duration: string;
  serviceMode: string;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: ApprovalStatus;
  isAvailable: boolean;
}

/* Technician dashboard: my services */
export interface TechnicianService {
  _id: string;
  title: string;
  category: string;
  image: string;
  basePrice: number;
  duration?: string;
  estimatedDuration?: string;
  serviceMode: string;
  serviceArea: string;
  technicianEmail: string;
  approvalStatus: ApprovalStatus;
  isAvailable: boolean;
}

/* Technician dashboard overview (summary rows) */
export interface TechnicianServiceSummary {
  _id: string;
  title: string;
  approvalStatus: ApprovalStatus;
  isAvailable: boolean;
}

/* Technician dashboard: edit service */
export interface EditableService {
  _id: string;
  title: string;
  category: string;
  description?: string;
  image: string;
  basePrice: number;
  duration?: string;
  estimatedDuration?: string;
  serviceMode: string;
  serviceArea: string;
  technicianEmail: string;
}

export interface NewServicePayload {
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: string;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: string;
  isAvailable: boolean;
  createdAt: string;
}

export interface UpdateServicePayload {
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: string;
  duration: string;
  serviceMode: string;
  serviceArea: string;
}

/* Admin dashboard */
export interface AdminServiceRow {
  _id: string;
  title: string;
  category: string;
  basePrice: number;
  technicianName: string;
  approvalStatus: ApprovalStatus;
}

export interface AdminService {
  _id: string;
  title: string;
  category: string;
  image: string;
  basePrice: number;
  duration?: string;
  estimatedDuration?: string;
  serviceMode: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: ApprovalStatus;
}

/* Saved services (localStorage) */
export interface SavedService {
  _id: string;
  title: string;
  category: string;
  image: string;
  basePrice: number;
  technicianName: string;
  serviceArea: string;
  serviceMode: string;
}
