/* Technician dashboard overview: recent requests */
export interface RepairRequestSummary {
  _id: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  preferredDate: string;
  status: string;
  createdAt: string;
}

/* Technician dashboard: full request list */
export interface RepairRequest {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  technicianEmail: string;
  phone: string;
  address: string;
  preferredDate: string;
  problem: string;
  status: string;
  createdAt: string;
}

/* Customer dashboard overview */
export interface Booking {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  preferredDate: string;
  status: string;
  createdAt: string;
}

/* Customer "My bookings" page */
export interface BookingDetail {
  _id: string;
  serviceTitle: string;
  technicianEmail: string;
  customerEmail: string;
  address: string;
  preferredDate: string;
  problem: string;
  status: string;
  paymentStatus?: string;
  finalAmount?: number;
  createdAt?: string;
}

/* Admin bookings table */
export interface AdminBooking {
  _id: string;
  serviceTitle: string;
  customerName?: string;
  customerEmail?: string;
  technicianEmail?: string;
  technicianName?: string | null;
  preferredDate?: string;
  status?: string;
  paymentStatus?: string;
  amount?: number | null;
  createdAt?: string;
}

export interface CreateBookingPayload {
  serviceId: string;
  serviceTitle: string;
  technicianEmail: string;
  finalAmount: number;
  customerName?: string;
  customerEmail?: string;
  phone: string;
  address: string;
  preferredDate: string;
  problem: string;
}

export interface BookingFormProps {
  serviceId: string;
  serviceTitle: string;
  technicianEmail: string;
  finalAmount: number;
}
