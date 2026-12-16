import { API_BASE_URL, API_URL } from "@/api/config";
import { authHeaders } from "@/fetch/auth";
import type {
  AdminService,
  AdminServiceRow,
  ApprovalStatus,
  EditableService,
  FeaturedService,
  NewServicePayload,
  ServiceDetail,
  ServicesResponse,
  TechnicianService,
  TechnicianServiceSummary,
  UpdateServicePayload,
} from "@/types/service";

/* Public services listing (with filters/sorting) */
export async function fetchServices(
  query: URLSearchParams
): Promise<ServicesResponse> {
  const response = await fetch(
    `${API_URL}/services?${query.toString()}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch services");
  }

  return response.json();
}

/* Single service details for /services/[id] */
export async function fetchServiceDetails(
  id: string
): Promise<ServiceDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/services/${id}`, {
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data: ServiceDetail = await res.json();

    // Only approved and available services
    if (
      data.approvalStatus !== "approved" ||
      data.isAvailable !== true
    ) {
      return null;
    }

    return data;
  } catch (error) {
    console.error("Service fetch error:", error);
    return null;
  }
}

/* Featured services on the home page */
export async function fetchFeaturedServices(): Promise<FeaturedService[]> {
  const response = await fetch(`${API_URL}/featured-services`);

  if (!response.ok) {
    throw new Error("Failed to fetch services");
  }

  return response.json();
}

/* Technician dashboard overview: services summary */
export async function fetchTechnicianServicesOverview(
  email: string
): Promise<TechnicianServiceSummary[]> {
  const res = await fetch(
    `${API_URL}/services?technicianEmail=${encodeURIComponent(email)}`,
    { headers: await authHeaders() }
  );

  if (!res.ok) throw new Error();

  return res.json();
}

/* Technician dashboard: my services */
export async function fetchTechnicianServices(
  email: string
): Promise<TechnicianService[]> {
  const res = await fetch(
    `${API_URL}/services?technicianEmail=${encodeURIComponent(email)}`,
    { headers: await authHeaders() }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch services");
  }

  return res.json();
}

export async function deleteService(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/services/${id}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });

  if (!res.ok) {
    throw new Error("Failed to delete service");
  }
}

/* Technician dashboard: edit form initial data */
export async function fetchEditableService(
  id: string
): Promise<EditableService> {
  const res = await fetch(`${API_URL}/services/${id}`);

  if (!res.ok) {
    throw new Error("Service not found");
  }

  return res.json();
}

/* Technician dashboard: create a service */
export async function createService(
  service: NewServicePayload
): Promise<void> {
  const res = await fetch(`${API_URL}/services`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(await authHeaders()),
    },
    body: JSON.stringify(service),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);

    throw new Error(
      errorData?.message || "Could not save the service."
    );
  }
}

/* Technician dashboard: update a service */
export async function updateService(
  id: string,
  updated: UpdateServicePayload
): Promise<void> {
  const res = await fetch(`${API_URL}/services/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(await authHeaders()),
    },
    body: JSON.stringify(updated),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);

    throw new Error(
      errorData?.message || "Could not update service."
    );
  }
}

/* Admin dashboard overview */
export async function fetchAdminOverviewServices(): Promise<AdminServiceRow[]> {
  const res = await fetch(`${API_URL}/admin/services?status=all`, {
    headers: await authHeaders(),
  });

  if (!res.ok) throw new Error();

  const list: AdminServiceRow[] = await res.json();
  return list;
}

/* Admin services page */
export async function fetchAdminServices(
  status: string
): Promise<AdminService[]> {
  const res = await fetch(`${API_URL}/admin/services?status=${status}`, {
    headers: await authHeaders(),
  });

  if (!res.ok) throw new Error("Failed to load services");

  const data: AdminService[] = await res.json();
  return data;
}

export async function updateAdminServiceStatus(
  id: string,
  approvalStatus: ApprovalStatus
): Promise<void> {
  const res = await fetch(`${API_URL}/admin/services/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(await authHeaders()),
    },
    body: JSON.stringify({ approvalStatus }),
  });

  if (!res.ok) throw new Error("Failed to update service");
}
