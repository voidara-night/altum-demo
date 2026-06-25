import type {
  AuthUserDTO,
  CreateLeadInput,
  DealerDTO,
  FollowUpStatus,
  LeadDetailDTO,
  LeadSummaryDTO,
} from "@altum/shared";
import { getToken } from "./auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiClientError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      details?: unknown;
    };
    throw new ApiClientError(
      res.status,
      data.error ?? `Error ${res.status}`,
      data.details,
    );
  }
  return res.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: AuthUserDTO }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<AuthUserDTO>("/auth/me"),
  dealers: () => request<DealerDTO[]>("/dealers"),
  createLead: (input: CreateLeadInput) =>
    request<LeadDetailDTO>("/leads", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  listLeads: (query?: string) =>
    request<LeadSummaryDTO[]>(`/leads${query ? `?${query}` : ""}`),
  getLead: (id: string) => request<LeadDetailDTO>(`/leads/${id}`),
  updateStatus: (id: string, status: FollowUpStatus) =>
    request<LeadDetailDTO>(`/leads/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  sendMessage: (id: string, body: string) =>
    request<LeadDetailDTO>(`/leads/${id}/messages`, {
      method: "POST",
      body: JSON.stringify({ body }),
    }),
  simulateReply: (id: string, text?: string) =>
    request<LeadDetailDTO>(`/leads/${id}/simulate-reply`, {
      method: "POST",
      body: JSON.stringify({ text }),
    }),
};
