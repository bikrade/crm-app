import { useEffect, useState } from 'react';
import { dealsApi, contactsApi, companiesApi } from '../services/api';
import type { Deal, Contact, Company, CreateDealInput, DealStage } from '../types';

const STAGES: DealStage[] = ['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST'];

const STAGE_LABELS: Record<DealStage, string> = {
  LEAD: 'Lead',
  QUALIFIED: 'Qualified',
  PROPOSAL: 'Proposal',
  NEGOTIATION: 'Negotiation',
  CLOSED_WON: 'Closed Won',
  CLOSED_LOST: 'Closed Lost',
};

const STAGE_COLORS: Record<DealStage, string> = {
  LEAD: 'bg-gray-100',
  QUALIFIED: 'bg-blue-100',
  PROPOSAL: 'bg-yellow-100',
  NEGOTIATION: 'bg-purple-100',
  CLOSED_WON: 'bg-green-100',
  CLOSED_LOST: 'bg-red-100',
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(value);
}

export default function Deals() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'table' | 'kanban'>('table');
  const [stageFilter, setStageFilter] = useState<DealStage | ''>('');
  const [showModal, setShowModal] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [dealsRes, contactsRes, companiesRes] = await Promise.all([
        dealsApi.list(1, 100),
        contactsApi.list(1, 100),
        companiesApi.list(1, 100),
      ]);
      setDeals(dealsRes.data);
      setContacts(contactsRes.data);
      setCompanies(companiesRes.data);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this deal?')) return;
    try {
      await dealsApi.delete(id);
      loadData();
    } catch (err) {
      console.error('Failed to delete deal:', err);
    }
  }

  async function updateDealStage(id: string, stage: DealStage) {
    try {
      await dealsApi.update(id, { stage });
      loadData();
    } catch (err) {
      console.error('Failed to update deal:', err);
    }
  }

  const filteredDeals = stageFilter
    ? deals.filter((d) => d.stage === stageFilter)
    : deals;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Deals</h1>
        <div className="flex gap-3">
          {/* View Toggle */}
          <div className="flex border rounded-lg overflow-hidden">
            <button
              onClick={() => setView('table')}
              className={`px-3 py-2 ${view === 'table' ? 'bg-gray-200' : 'bg-white'}`}
            >
              Table
            </button>
            <button
              onClick={() => setView('kanban')}
              className={`px-3 py-2 ${view === 'kanban' ? 'bg-gray-200' : 'bg-white'}`}
            >
              Kanban
            </button>
          </div>
          <button
            onClick={() => {
              setEditingDeal(null);
              setShowModal(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Add Deal
          </button>
        </div>
      </div>

      {/* Stage Filter (for table view) */}
      {view === 'table' && (
        <div className="mb-4">
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as DealStage | '')}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Stages</option>
            {STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {STAGE_LABELS[stage]}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : view === 'table' ? (
        <TableView
          deals={filteredDeals}
          onEdit={(deal) => {
            setEditingDeal(deal);
            setShowModal(true);
          }}
          onDelete={handleDelete}
        />
      ) : (
        <KanbanView
          deals={deals}
          onEdit={(deal) => {
            setEditingDeal(deal);
            setShowModal(true);
          }}
          onStageChange={updateDealStage}
        />
      )}

      {/* Modal */}
      {showModal && (
        <DealModal
          deal={editingDeal}
          contacts={contacts}
          companies={companies}
          onClose={() => setShowModal(false)}
          onSave={() => {
            setShowModal(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}

interface TableViewProps {
  deals: Deal[];
  onEdit: (deal: Deal) => void;
  onDelete: (id: string) => void;
}

function TableView({ deals, onEdit, onDelete }: TableViewProps) {
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stage</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {deals.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                No deals found
              </td>
            </tr>
          ) : (
            deals.map((deal) => (
              <tr key={deal.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium">{deal.title}</td>
                <td className="px-6 py-4">{formatCurrency(deal.value)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-sm ${STAGE_COLORS[deal.stage]}`}>
                    {STAGE_LABELS[deal.stage]}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600">
                  {deal.contact ? `${deal.contact.firstName} ${deal.contact.lastName}` : '-'}
                </td>
                <td className="px-6 py-4 text-gray-600">{deal.company?.name || '-'}</td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => onEdit(deal)}
                    className="text-blue-600 hover:text-blue-800 mr-3"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(deal.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

interface KanbanViewProps {
  deals: Deal[];
  onEdit: (deal: Deal) => void;
  onStageChange: (id: string, stage: DealStage) => void;
}

function KanbanView({ deals, onEdit, onStageChange }: KanbanViewProps) {
  const dealsByStage = STAGES.reduce((acc, stage) => {
    acc[stage] = deals.filter((d) => d.stage === stage);
    return acc;
  }, {} as Record<DealStage, Deal[]>);

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {STAGES.map((stage) => (
        <div key={stage} className="flex-shrink-0 w-72">
          <div className={`rounded-lg ${STAGE_COLORS[stage]} p-3 mb-3`}>
            <div className="font-semibold">{STAGE_LABELS[stage]}</div>
            <div className="text-sm text-gray-600">
              {dealsByStage[stage].length} deals •{' '}
              {formatCurrency(dealsByStage[stage].reduce((sum, d) => sum + d.value, 0))}
            </div>
          </div>
          <div className="space-y-3">
            {dealsByStage[stage].map((deal) => (
              <div
                key={deal.id}
                className="bg-white rounded-lg shadow p-4 cursor-pointer hover:shadow-md"
                onClick={() => onEdit(deal)}
              >
                <div className="font-medium mb-1">{deal.title}</div>
                <div className="text-lg font-semibold text-green-600 mb-2">
                  {formatCurrency(deal.value)}
                </div>
                {deal.contact && (
                  <div className="text-sm text-gray-500">
                    {deal.contact.firstName} {deal.contact.lastName}
                  </div>
                )}
                {deal.company && (
                  <div className="text-sm text-gray-500">{deal.company.name}</div>
                )}
                {/* Quick stage change */}
                <div className="mt-3 flex gap-1">
                  {STAGES.filter((s) => s !== stage).slice(0, 3).map((s) => (
                    <button
                      key={s}
                      onClick={(e) => {
                        e.stopPropagation();
                        onStageChange(deal.id, s);
                      }}
                      className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
                      title={`Move to ${STAGE_LABELS[s]}`}
                    >
                      → {STAGE_LABELS[s].split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

interface DealModalProps {
  deal: Deal | null;
  contacts: Contact[];
  companies: Company[];
  onClose: () => void;
  onSave: () => void;
}

function DealModal({ deal, contacts, companies, onClose, onSave }: DealModalProps) {
  const [form, setForm] = useState<CreateDealInput>({
    title: deal?.title || '',
    value: deal?.value || 0,
    stage: deal?.stage || 'LEAD',
    contactId: deal?.contactId || '',
    companyId: deal?.companyId || '',
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const data = {
        ...form,
        contactId: form.contactId || undefined,
        companyId: form.companyId || undefined,
      };
      if (deal) {
        await dealsApi.update(deal.id, data);
      } else {
        await dealsApi.create(data);
      }
      onSave();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <h2 className="text-xl font-bold mb-4">
          {deal ? 'Edit Deal' : 'New Deal'}
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Value</label>
            <input
              type="number"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: parseFloat(e.target.value) || 0 })}
              min="0"
              step="0.01"
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Stage</label>
            <select
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value as DealStage })}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {STAGE_LABELS[stage]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Contact</label>
            <select
              value={form.contactId || ''}
              onChange={(e) => setForm({ ...form, contactId: e.target.value || undefined })}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">No contact</option>
              {contacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.firstName} {contact.lastName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Company</label>
            <select
              value={form.companyId || ''}
              onChange={(e) => setForm({ ...form, companyId: e.target.value || undefined })}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">No company</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
