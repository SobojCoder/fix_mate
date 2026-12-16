export type Payment = {
  _id: string;
  bookingId?: string;
  transactionId?: string;
  serviceTitle?: string;
  customerName?: string;
  customerEmail?: string;
  technicianName?: string;
  technicianEmail?: string;
  amount?: number;
  currency?: string;
  paymentStatus?: string;
  paidAt?: string;
};
