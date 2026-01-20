import type {
  Contact,
  Company,
  Deal,
  PaginatedResponse,
  CreateContactInput,
  UpdateContactInput,
  CreateCompanyInput,
  UpdateCompanyInput,
  CreateDealInput,
  UpdateDealInput,
  DealStage,
} from '../types';

const API_BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// Contacts API
export const contactsApi = {
  list: (page = 1, limit = 10, search?: string) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.set('search', search);
    return request<PaginatedResponse<Contact>>(`/contacts?${params}`);
  },

  get: (id: string) => request<Contact>(`/contacts/${id}`),

  create: (data: CreateContactInput) =>
    request<Contact>('/contacts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateContactInput) =>
    request<Contact>(`/contacts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/contacts/${id}`, { method: 'DELETE' }),
};

// Companies API
export const companiesApi = {
  list: (page = 1, limit = 10, search?: string) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.set('search', search);
    return request<PaginatedResponse<Company>>(`/companies?${params}`);
  },

  get: (id: string) => request<Company>(`/companies/${id}`),

  create: (data: CreateCompanyInput) =>
    request<Company>('/companies', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateCompanyInput) =>
    request<Company>(`/companies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/companies/${id}`, { method: 'DELETE' }),
};

// Deals API
export const dealsApi = {
  list: (page = 1, limit = 10, stage?: DealStage, search?: string) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (stage) params.set('stage', stage);
    if (search) params.set('search', search);
    return request<PaginatedResponse<Deal>>(`/deals?${params}`);
  },

  get: (id: string) => request<Deal>(`/deals/${id}`),

  getStages: () => request<{ stages: DealStage[] }>('/deals/stages'),

  create: (data: CreateDealInput) =>
    request<Deal>('/deals', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateDealInput) =>
    request<Deal>(`/deals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/deals/${id}`, { method: 'DELETE' }),
};

// Dashboard API
export const dashboardApi = {
  getStats: async () => {
    const [contacts, companies, deals] = await Promise.all([
      request<PaginatedResponse<Contact>>('/contacts?limit=1'),
      request<PaginatedResponse<Company>>('/companies?limit=1'),
      request<PaginatedResponse<Deal>>('/deals?limit=1000'),
    ]);

    const dealsByStage = deals.data.reduce((acc, deal) => {
      acc[deal.stage] = (acc[deal.stage] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const totalValue = deals.data.reduce((sum, deal) => sum + deal.value, 0);
    const wonValue = deals.data
      .filter(d => d.stage === 'CLOSED_WON')
      .reduce((sum, deal) => sum + deal.value, 0);
    const lostValue = deals.data
      .filter(d => d.stage === 'CLOSED_LOST')
      .reduce((sum, deal) => sum + deal.value, 0);

    return {
      totalContacts: contacts.pagination.total,
      totalCompanies: companies.pagination.total,
      totalDeals: deals.pagination.total,
      dealsByStage,
      totalValue,
      wonValue,
      lostValue,
    };
  },
};
