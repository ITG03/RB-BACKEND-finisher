import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';
import Navbar from '../components/Navbar';
import { Eye, Search, Filter, Check, X } from 'lucide-react';

interface Transaction {
  id: string;
  user_id: string;
  transaction_type: 'application' | 'payout' | 'cancellation' | 'rejection';
  service_name: string;
  amount: number;
  currency: string;
  status: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  payout_id?: string;
  receipt_photo_url?: string;
  payout_code?: string;
  marked_at?: string;
  repayment_id?: string;
  repayment_photo?: string;
  repayment_code?: string;
  repayment_status?: string;
  full_name?: string;
  email?: string;
}

interface SummaryData {
  total_transactions: number;
  pending_count: number;
  paid_out_count: number;
  rejected_count: number;
  total_paid_out: number;
  total_pending: number;
}

export default function AdminFinancesPage() {
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<'application' | 'payout' | 'cancellation' | 'rejection'>('application');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [payoutData, setPayoutData] = useState({ receipt_url: '', transaction_code: '', notes: '' });

  useEffect(() => {
    if (token) {
      loadTransactions();
      loadSummary();
    }
  }, [token, activeTab]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/finances/transactions-by-type/${activeTab}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      addToast('Failed to load transactions', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async () => {
    try {
      const res = await fetch(`${API}/api/finances/dashboard-summary`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error('Failed to load summary');
    }
  };

  const handleMarkPaidOut = async () => {
    if (!selectedTxn) return;
    if (!payoutData.receipt_url || !payoutData.transaction_code) {
      addToast('Receipt URL and transaction code are required', 'error');
      return;
    }

    try {
      const res = await fetch(`${API}/api/finances/transactions/${selectedTxn.id}/mark-payout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          payout_type: 'manual_transfer',
          amount: selectedTxn.amount,
          receipt_photo_url: payoutData.receipt_url,
          transaction_code: payoutData.transaction_code,
          notes: payoutData.notes
        })
      });

      if (res.ok) {
        addToast('Transaction marked as paid out', 'success');
        setShowPayoutModal(false);
        loadTransactions();
        loadSummary();
      } else {
        addToast('Failed to mark transaction', 'error');
      }
    } catch (err) {
      addToast('Error marking transaction', 'error');
    }
  };

  const handleReject = async (txnId: string) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      const res = await fetch(`${API}/api/finances/transactions/${txnId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ reason })
      });

      if (res.ok) {
        addToast('Transaction rejected', 'success');
        loadTransactions();
        loadSummary();
      }
    } catch (err) {
      addToast('Failed to reject transaction', 'error');
    }
  };

  const filteredTransactions = transactions.filter(t => {
    const matchesStatus = filterStatus === 'all' || t.status === filterStatus;
    const matchesSearch = searchTerm === '' || 
      t.service_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.full_name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getStatusBadgeColor = (status: string) => {
    const baseClasses = 'px-3 py-1 rounded-full text-sm font-medium';
    switch (status) {
      case 'pending': return `${baseClasses} ${isDark ? 'bg-yellow-500/20 text-yellow-400' : 'bg-yellow-100 text-yellow-800'}`;
      case 'paid_out': return `${baseClasses} ${isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-800'}`;
      case 'rejected': return `${baseClasses} ${isDark ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-800'}`;
      case 'submitted': return `${baseClasses} ${isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-800'}`;
      case 'confirmed': return `${baseClasses} ${isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-800'}`;
      default: return `${baseClasses} ${isDark ? 'bg-gray-500/20 text-gray-400' : 'bg-gray-100 text-gray-800'}`;
    }
  };

  const getTabColor = (_tab: string, isActive: boolean) => {
    if (isActive) {
      return `text-orange-500 border-b-2 border-orange-500 ${isDark ? 'text-orange-400' : ''}`;
    }
    return isDark ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700';
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <Navbar title="Admin • Finances" />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Financial Management
          </h1>
          <p className={`mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Manage all financial transactions, payouts, and repayments
          </p>
        </div>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} shadow`}>
              <div className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Total Transactions
              </div>
              <div className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {summary.total_transactions}
              </div>
              <div className={`text-xs mt-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                Pending: {summary.pending_count} | Paid Out: {summary.paid_out_count}
              </div>
            </div>

            <div className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} shadow`}>
              <div className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Total Paid Out
              </div>
              <div className={`text-3xl font-bold mt-2 text-green-500`}>
                {formatCurrency(summary.total_paid_out || 0)}
              </div>
              <div className={`text-xs mt-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                Successfully disbursed
              </div>
            </div>

            <div className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} shadow`}>
              <div className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Pending Amount
              </div>
              <div className={`text-3xl font-bold mt-2 text-yellow-500`}>
                {formatCurrency(summary.total_pending || 0)}
              </div>
              <div className={`text-xs mt-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                Awaiting disbursal
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className={`mb-6 border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
          <div className="flex space-x-8">
            {(['application', 'payout', 'cancellation', 'rejection'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 px-1 font-medium transition-colors ${getTabColor(tab, activeTab === tab)}`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}s
              </button>
            ))}
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className={`absolute left-3 top-3 w-5 h-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
            <input
              type="text"
              placeholder="Search by service, user name, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-white placeholder-gray-500'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
              }`}
            />
          </div>

          <div className="flex gap-2">
            <Filter className={`w-5 h-5 mt-2.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className={`px-4 py-2 rounded-lg border ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="paid_out">Paid Out</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Transactions Table */}
        <div className={`rounded-lg shadow overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
          {loading ? (
            <div className="p-8 text-center">
              <div className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading transactions...</div>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="p-8 text-center">
              <div className={isDark ? 'text-gray-400' : 'text-gray-600'}>No transactions found</div>
            </div>
          ) : (
            <table className="w-full">
              <thead className={isDark ? 'bg-slate-700' : 'bg-gray-50'}>
                <tr>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>User</th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>Service</th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>Amount</th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>Status</th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>Details</th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>Date</th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-slate-700' : 'divide-gray-200'}`}>
                {filteredTransactions.map(txn => (
                  <tr key={txn.id} className={isDark ? 'hover:bg-slate-700' : 'hover:bg-gray-50'}>
                    <td className={`px-6 py-4 text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      <div className="font-medium">{txn.full_name || 'N/A'}</div>
                      <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{txn.email}</div>
                    </td>
                    <td className={`px-6 py-4 text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {txn.service_name}
                    </td>
                    <td className={`px-6 py-4 text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {formatCurrency(txn.amount)}
                    </td>
                    <td className={`px-6 py-4 text-sm`}>
                      <span className={getStatusBadgeColor(txn.status)}>
                        {txn.status}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {txn.payout_code && (
                        <div className="text-xs">Code: {txn.payout_code.substring(0, 8)}...</div>
                      )}
                      {txn.repayment_code && (
                        <div className="text-xs">Repay: {txn.repayment_code.substring(0, 8)}...</div>
                      )}
                      {!txn.payout_code && !txn.repayment_code && (
                        <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>—</span>
                      )}
                    </td>
                    <td className={`px-6 py-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      {formatDate(txn.created_at)}
                    </td>
                    <td className={`px-6 py-4 text-sm`}>
                      <div className="flex gap-2">
                        {txn.status === 'pending' && activeTab === 'application' && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedTxn(txn);
                                setShowPayoutModal(true);
                              }}
                              className="p-1 hover:bg-green-500/20 rounded text-green-500 transition"
                              title="Mark as Paid Out"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleReject(txn.id)}
                              className="p-1 hover:bg-red-500/20 rounded text-red-500 transition"
                              title="Reject"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {txn.repayment_status === 'submitted' && (
                          <button
                            onClick={() => handleReject(txn.id)}
                            className="p-1 hover:bg-gray-500/20 rounded text-gray-500 transition"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Payout Modal */}
      {showPayoutModal && selectedTxn && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className={`rounded-lg p-6 max-w-md w-full ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
            <h3 className={`text-lg font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Mark as Paid Out
            </h3>

            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Receipt Photo URL
                </label>
                <input
                  type="url"
                  value={payoutData.receipt_url}
                  onChange={(e) => setPayoutData({ ...payoutData, receipt_url: e.target.value })}
                  placeholder="https://..."
                  className={`w-full px-3 py-2 rounded-lg border ${
                    isDark
                      ? 'bg-slate-700 border-slate-600 text-white'
                      : 'bg-white border-gray-300'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Transaction Code
                </label>
                <input
                  type="text"
                  value={payoutData.transaction_code}
                  onChange={(e) => setPayoutData({ ...payoutData, transaction_code: e.target.value })}
                  placeholder="e.g., TXN123456789"
                  className={`w-full px-3 py-2 rounded-lg border ${
                    isDark
                      ? 'bg-slate-700 border-slate-600 text-white'
                      : 'bg-white border-gray-300'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Notes (Optional)
                </label>
                <textarea
                  value={payoutData.notes}
                  onChange={(e) => setPayoutData({ ...payoutData, notes: e.target.value })}
                  placeholder="Any additional notes..."
                  className={`w-full px-3 py-2 rounded-lg border ${
                    isDark
                      ? 'bg-slate-700 border-slate-600 text-white'
                      : 'bg-white border-gray-300'
                  }`}
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowPayoutModal(false)}
                  className={`flex-1 px-4 py-2 rounded-lg border transition ${
                    isDark
                      ? 'border-slate-600 text-gray-300 hover:bg-slate-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleMarkPaidOut}
                  className="flex-1 px-4 py-2 rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition font-medium"
                >
                  Mark as Paid Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
