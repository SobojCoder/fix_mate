import { API_BASE_URL, API_URL } from "@/api/config";
import { authFetch } from "@/lib/core/server";
import type {
  AdminBooking,
  Booking,
  BookingDetail,
  CreateBookingPayload,
  RepairRequest,
  RepairRequestSummary,
} from "@/types/booking";

/* Public booking form (/services/[id]) */
export async function createRepairRequest(
  payload: CreateBookingPayload
): Promise<unknown> {
  const res = await fetch(`${API_BASE_URL}/repair-requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Booking failed");
  }

  return data;
}

/* Customer dashboard overview */
export async function fetchCustomerBookings(
  email: string
): Promise<Booking[]> {
  const res = await fetch(
    `${API_URL}/repair-requests?customerEmail=${encodeURIComponent(email)}`
  );

  if (!res.ok) throw new Error();

  const data = await res.json();
  return data;
}

/* Customer "My bookings" page */
export async function fetchMyBookings(
  email: string
): Promise<BookingDetail[]> {
  const res = await fetch(
    `${API_URL}/repair-requests?customerEmail=${encodeURIComponent(email)}`
  );

  if (!res.ok) {
    throw new Error("Failed to load bookings");
  }

  const data = await res.json();
  return data;
}

export async function deleteBooking(
  id: string,
  email: string
): Promise<void> {
  const res = await fetch(
    `${API_URL}/repair-requests/${id}?email=${encodeURIComponent(email)}`,
    {
      method: "DELETE",
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Could not cancel booking");
  }
}

/* Technician dashboard overview */
export async function fetchTechnicianRequestsOverview(
  email: string
): Promise<RepairRequestSummary[]> {
  const res = await fetch(
    `${API_URL}/repair-requests?technicianEmail=${encodeURIComponent(email)}`
  );

  if (!res.ok) throw new Error();

  return res.json();
}

/* Technician "Service Requests" page */
export async function fetchTechnicianRequests(
  email: string
): Promise<RepairRequest[]> {
  const api= `${API_BASE_URL}/repair-requests?technicianEmail=${encodeURIComponent(email)}`;
  
  const res = await authFetch(api);

  if (!res.ok) {
    throw new Error("Failed to load repair requests");
  }

  return res.json();
}

export async function updateRepairRequestStatus(
  id: string,
  status: string
): Promise<unknown> {
  const res = await fetch(`${API_BASE_URL}/repair-requests/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Status update failed");
  }

  return data;
}

/* Admin bookings page */
export async function fetchAdminBookings(
  status: string
): Promise<AdminBooking[]> {
  const res = await fetch(
    `${API_URL}/admin/bookings?status=${encodeURIComponent(status)}`
  );

  if (!res.ok) throw new Error("Failed to load bookings");

  const data: AdminBooking[] = await res.json();
  return data;
}
