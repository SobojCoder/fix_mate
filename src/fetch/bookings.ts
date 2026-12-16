import { API_BASE_URL, API_URL } from "@/api/config";
import { auth } from "@/lib/auth/auth";
import type {
  AdminBooking,
  Booking,
  BookingDetail,
  CreateBookingPayload,
  RepairRequest,
  RepairRequestSummary,
} from "@/types/booking";
import { getTokenFromClient } from "./getTokenFromClient";
import { authHeaders } from "./auth";

/* Public booking form (/services/[id]) */
export async function createRepairRequest(
  payload: CreateBookingPayload
): Promise<unknown> {
  const token = await getTokenFromClient();
  if (!token) {
    throw new Error("No session found");
  }

  const res = await fetch(`${API_BASE_URL}/repair-requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "authorization": `Bearer ${token}`,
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
  const token = await getTokenFromClient()
  if(!token){

    throw new Error("No session found");
  }
  console.log("JWT Token:", token); 
  const res = await fetch(
    `${API_URL}/bookings?customerEmail=${encodeURIComponent(email)}`,{
      headers: {
        "Content-Type": "application/json",
        "authorization": `Bearer ${token}`,
      },
    }
  );

  if (!res.ok) throw new Error();

  const data = await res.json();
  return data;
}

/* Customer "My bookings" page */
export async function fetchMyBookings(
  email: string
): Promise<BookingDetail[]> {
   const token = await getTokenFromClient()
  if(!token){

    throw new Error("No session found");
  }
  console.log("JWT Token:", token); 
  const res = await fetch(
    `${API_URL}/bookings?customerEmail=${encodeURIComponent(email)}`,{
      headers: {
        "Content-Type": "application/json",
        "authorization": `Bearer ${token}`,
      },
    }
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
      headers: await authHeaders()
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
  const token = await getTokenFromClient()
  if(!token){

    throw new Error("No session found");
  }

  const res = await fetch(
    `${API_URL}/repair-requests?technicianEmail=${encodeURIComponent(email)}`,{
      headers: {
        "Content-Type": "application/json",
        "authorization": `Bearer ${token}`,
      },
    }
  );

  if (!res.ok) throw new Error();

  return res.json();
}

/* Technician "Service Requests" page */
export async function fetchTechnicianRequests(
  email: string
): Promise<RepairRequest[]> {

  const token = await getTokenFromClient()
  if(!token){

    throw new Error("No session found");
  }
  console.log("JWT Token:", token); // Log the token for debugging

  const res = await fetch(
    `${API_BASE_URL}/repair-requests?technicianEmail=${encodeURIComponent(email)}`,{
      headers: {
        "Content-Type": "application/json",
        "authorization": `Bearer ${token}`,
      },
    }
  );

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
      ... (await authHeaders())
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
    `${API_URL}/admin/bookings?status=${encodeURIComponent(status)}`,{
      headers: {
        "Content-Type": "application/json",
        ...(await authHeaders()),
      },
    }
  );

  if (!res.ok) throw new Error("Failed to load bookings");

  const data: AdminBooking[] = await res.json();
  return data;
}
