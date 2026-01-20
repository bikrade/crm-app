import { useEffect, useState } from 'react';
import { dashboardApi } from '../services/api';

interface DashboardStats {
  totalContacts: number;
  totalCompanies: number;
  totalDeals: number;
  dealsByStage: Record<string, number>;
  totalValue: number;
  wonValue: number;
  lostValue: number;
}

const STAGE_LABELS: Record<string, string> = {
  LEAD: 'Lead',
  QUALIFIED: 'Qualified',
  PROPOSAL: 'Proposal',
  NEGOTIATION: 'Negotiation',
  CLOSED_WON: 'Closed Won',
  CLOSED_LOST: 'Closed Lost',
};

const STAGE_COLORS: Record<string, string> = {
  LEAD: 'bg-gray-500',
  QUALIFIED: 'bg-blue-500',
  PROPOSAL: 'bg-yellow-500',
  NEGOTIATION: 'bg-purple-500',
  CLOSED_WON: 'bg-green-500',
  CLOSED_LOST: 'bg-red-500',
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(value);
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      setLoading(true);
      const data = await dashboardApi.getStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load stats');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="text-red-600">Error: {error}</div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm">Total Contacts</div>
          <div className="text-3xl font-bold mt-2">{stats.totalContacts}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm">Total Companies</div>
          <div className="text-3xl font-bold mt-2">{stats.totalCompanies}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm">Total Deals</div>
          <div className="text-3xl font-bold mt-2">{stats.totalDeals}</div>
        </div>
      </div>

      {/* Deal Value Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm">Total Pipeline Value</div>
          <div className="text-2xl font-bold mt-2 text-blue-600">
            {formatCurrency(stats.totalValue)}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm">Won Deals Value</div>
          <div className="text-2xl font-bold mt-2 text-green-600">
            {formatCurrency(stats.wonValue)}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm">Lost Deals Value</div>
          <div className="text-2xl font-bold mt-2 text-red-600">
            {formatCurrency(stats.lostValue)}
          </div>
        </div>
      </div>

      {/* Deals by Stage */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Deals by Stage</h2>
        <div className="space-y-3">
          {Object.entries(STAGE_LABELS).map(([stage, label]) => {
            const count = stats.dealsByStage[stage] || 0;
            const percentage = stats.totalDeals > 0 ? (count / stats.totalDeals) * 100 : 0;
            return (
              <div key={stage}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{label}</span>
                  <span className="font-medium">{count}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${STAGE_COLORS[stage]}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
