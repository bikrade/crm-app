export interface Company {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
  contacts?: Contact[];
  deals?: Deal[];
  _count?: {
    contacts: number;
    deals: number;
  };
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  companyId: string | null;
  company?: Company | null;
  createdAt: string;
  updatedAt: string;
  deals?: Deal[];
}

export type DealStage = 'LEAD' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED_WON' | 'CLOSED_LOST';

export interface Deal {
  id: string;
  title: string;
  value: number;
  stage: DealStage;
  contactId: string | null;
  contact?: Contact | null;
  companyId: string | null;
  company?: Company | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateContactInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  companyId?: string;
}

export interface UpdateContactInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string | null;
  companyId?: string | null;
}

export interface CreateCompanyInput {
  name: string;
  industry?: string;
  website?: string;
  address?: string;
}

export interface UpdateCompanyInput {
  name?: string;
  industry?: string | null;
  website?: string | null;
  address?: string | null;
}

export interface CreateDealInput {
  title: string;
  value?: number;
  stage?: DealStage;
  contactId?: string;
  companyId?: string;
}

export interface UpdateDealInput {
  title?: string;
  value?: number;
  stage?: DealStage;
  contactId?: string | null;
  companyId?: string | null;
}
