const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request(path: string, options: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("atlas_token") : null;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

export const api = {
  auth: {
    login: async (email: string, password: string) => {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`API error ${res.status}: ${text}`);
      }
      return res.json();
    },
    register: async (email: string, password: string, name?: string) => {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`API error ${res.status}: ${text}`);
      }
      return res.json();
    },
  },
  portfolios: {
    list: () => request("/portfolios"),
    get: (id: string) => request(`/portfolios/${id}`),
    detail: (id: string) => request(`/portfolios/${id}/detail`),
    create: (data: { name: string; description?: string }) =>
      request("/portfolios", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: { name?: string; description?: string }) =>
      request(`/portfolios/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) =>
      request(`/portfolios/${id}`, { method: "DELETE" }),
    companies: {
      list: (id: string) => request(`/portfolios/${id}/companies`),
      add: (id: string, companyId: string) =>
        request(`/portfolios/${id}/companies`, { method: "POST", body: JSON.stringify({ company_id: companyId }) }),
      remove: (id: string, companyId: string) =>
        request(`/portfolios/${id}/companies/${companyId}`, { method: "DELETE" }),
    },
  },
  companies: {
    list: () => request("/companies"),
    search: (q: string) => request(`/companies/search?q=${encodeURIComponent(q)}`),
    get: (id: string) => request(`/companies/${id}`),
    profile: (symbol: string) => request(`/companies/profile/${symbol.toUpperCase()}`),
    timeline: (id: string) => request(`/companies/${id}/timeline`),
  },
  evidence: {
    list: (companyId?: string) => {
      const qs = companyId ? `?company_id=${companyId}` : "";
      return request(`/evidence${qs}`);
    },
    get: (id: string) => request(`/evidence/${id}`),
    create: (data: any) =>
      request("/evidence", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: any) =>
      request(`/evidence/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) =>
      request(`/evidence/${id}`, { method: "DELETE" }),
    versions: (id: string) => request(`/evidence/${id}/versions`),
  },
  attention: {
    list: (companyId: string) => request(`/watchpoints/attention/${companyId}`),
    history: (companyId: string) => request(`/watchpoints/attention/history/${companyId}`),
  },
  watchpoints: {
    list: (companyId?: string) => {
      const qs = companyId ? `?company_id=${companyId}` : "";
      return request(`/watchpoints${qs}`);
    },
    get: (id: string) => request(`/watchpoints/${id}`),
    create: (data: any) =>
      request("/watchpoints", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: any) =>
      request(`/watchpoints/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) =>
      request(`/watchpoints/${id}`, { method: "DELETE" }),
  },
  reasoning: {
    latest: async (symbol: string) => {
      const res = await fetch(`${API_URL}/reasoning/latest/${symbol.toUpperCase()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("atlas_token") || ""}` },
      });
      if (!res.ok) {
        if (res.status === 404) return { session: null, answers: null };
        const text = await res.text();
        throw new Error(`API error ${res.status}: ${text}`);
      }
      return res.json();
    },
    deliberate: async (symbol: string, token: string) => {
      const res = await fetch(`${API_URL}/reasoning/deliberate/${symbol.toUpperCase()}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`API error ${res.status}: ${text}`);
      }
      return res.json();
    },
    sessions: () => request("/reasoning/sessions"),
    doctrine: () => request("/reasoning/doctrine"),
  },
  prices: {
    refresh: () => request("/prices/refresh", { method: "POST" }),
  },
};
