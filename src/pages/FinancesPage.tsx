import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { 
  Plus, Trash2, Edit2, DollarSign, TrendingUp, Percent, Clock, 
  Briefcase, PieChart, Banknote, PiggyBank, Zap, ArrowUp, ArrowDown,
  Calendar, Filter, Search
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import { useTheme } from '../contexts/ThemeContext';
import Navbar from '../components/Navbar';

type ServiceType = 'investment_services' | 'mutual_funds' | 'loans' | 'savings_plans';

interface InvestmentService {
  id: string;
  name: string;
  service_type: string;
  description: string;
  minimum_amount: number;
  expected_return: string;
  duration: string;
}

interface MutualFund {
  id: string;
  name: string;
  fund_type: string;
  nav: number;
  annual_return: string;
  description: string;
  expense_ratio: string;
}

interface Loan {
  id: string;
  name: string;
  loan_type: string;
  interest_rate: string;
  tenure: number;
  max_amount: number;
  description: string;
}

interface SavingsPlan {
  id: string;
  name: string;
  plan_type: string;
  interest_rate: string;
  minimum_investment: number;
  maturity_period: number;
  description: string;
}

interface Transaction {
  id: string;
  user_id: string;
  type: string;
  service_type: string;
  amount: number;
  status: string;
  created_at: string;
}

export default function FinancesPage() {
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const { token } = useAuth();
  const { addToast } = useToast();
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<ServiceType>('investment_services');
  const [services, setServices] = useState<InvestmentService[]>([]);
  const [funds, setFunds] = useState<MutualFund[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [savingsPlans, setSavingsPlans] = useState<SavingsPlan[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showTransactionsPanel, setShowTransactionsPanel] = useState(false);
  const [clients, setClients] = useState<{id:string;email:string;full_name:string}[]>([]);
  const [createForClient, setCreateForClient] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    if (!token) return;
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const [servicesRes, fundsRes, loansRes, plansRes, transRes, clientsRes] = await Promise.all([
        fetch(`${API}/api/finances/investment-services`, { headers }),
        fetch(`${API}/api/finances/mutual-funds`, { headers }),
        fetch(`${API}/api/finances/loans`, { headers }),
        fetch(`${API}/api/finances/savings-plans`, { headers }),
        fetch(`${API}/api/finances/transactions`, { headers }),
        fetch(`${API}/api/admin/clients`, { headers }).catch(() => null),
      ]);
      const servicesData = await servicesRes.json();
      const fundsData = await fundsRes.json();
      const loansData = await loansRes.json();
      const plansData = await plansRes.json();
      const transData = await transRes.json();
      setServices(servicesData || []);
      setFunds(fundsData || []);
      setLoans(loansData || []);
      setSavingsPlans(plansData || []);
      setTransactions(transData || []);
      
      // fetch clients list for admin actions (only if user is admin)
      if (clientsRes && clientsRes.ok) {
        const clientsData = await clientsRes.json();
        setClients(clientsData || []);
      }
    } catch (err) {
      console.error('Failed to fetch finances:', err);
      addToast('Failed to load finances data', 'error');
    }
  };

  const handleApproveTransaction = async (txnId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/api/finances/transactions/${txnId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' }),
      });
      if (res.ok) {
        addToast('Transaction approved', 'success');
        fetchData();
      } else {
        addToast('Failed to approve transaction', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Error approving transaction', 'error');
    }
  };

  const handleRejectTransaction = async (txnId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/api/finances/transactions/${txnId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected' }),
      });
      if (res.ok) {
        addToast('Transaction rejected', 'success');
        fetchData();
      } else {
        addToast('Failed to reject transaction', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Error rejecting transaction', 'error');
    }
  };

  const handleDeleteTransaction = async (txnId: string) => {
    if (!token) return;
    if (!confirm('Delete this transaction?')) return;
    try {
      const res = await fetch(`${API}/api/finances/transactions/${txnId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        addToast('Transaction deleted', 'success');
        fetchData();
      } else {
        addToast('Failed to delete transaction', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Error deleting transaction', 'error');
    }
  };

  const handleAddService = async () => {
    if (!token || !formData.name) {
      addToast('Please fill in required fields', 'error');
      return;
    }
    if (createForClient && selectedClientId) {
      // Admin creating a user investment application for a client
      try {
        const investmentPayload = {
          investment_service_id: formData.id || formData.name,
          name: formData.name,
          service_type: formData.service_type,
          amount_invested: parseFloat(formData.minimum_amount) || 0,
          expected_return: formData.expected_return || 0,
          duration_months: 12,
        };
        const response = await fetch(`${API}/api/admin/client/${selectedClientId}/investments`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(investmentPayload),
        });
        if (response.ok) {
          addToast('Investment application created for client', 'success');
          setFormData({});
          setShowForm(false);
          fetchData();
        } else {
          addToast('Failed to create investment for client', 'error');
        }
      } catch (error) {
        console.error('Error creating client investment:', error);
        addToast('Error creating investment for client', 'error');
      }
      return;
    }
    try {
      const response = await fetch(`${API}/api/finances/investment-services`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        addToast('Investment service created successfully', 'success');
        setFormData({});
        setShowForm(false);
        fetchData();
      } else {
        addToast('Failed to create investment service', 'error');
      }
    } catch (error) {
      console.error('Error creating service:', error);
      addToast('Error creating investment service', 'error');
    }
  };

  const handleAddFund = async () => {
    if (!token || !formData.name) {
      addToast('Please fill in required fields', 'error');
      return;
    }
    if (createForClient && selectedClientId) {
      try {
        const fundPayload = {
          mutual_fund_id: formData.id || formData.name,
          fund_name: formData.name,
          shares_held: 1,
          purchase_price: parseFloat(formData.nav) || 0,
          current_value: parseFloat(formData.nav) || 0,
          annual_return: parseFloat(formData.annual_return) || 0,
        };
        const response = await fetch(`${API}/api/admin/client/${selectedClientId}/mutual-funds`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(fundPayload),
        });
        if (response.ok) {
          addToast('Mutual fund application created for client', 'success');
          setFormData({});
          setShowForm(false);
          fetchData();
        } else {
          addToast('Failed to create mutual fund for client', 'error');
        }
      } catch (error) {
        console.error('Error creating client mutual fund:', error);
        addToast('Error creating mutual fund for client', 'error');
      }
      return;
    }
    try {
      const fundPayload = {
        name: formData.name,
        risk_level: formData.fund_type,
        current_value: parseFloat(formData.nav) || 0,
        annual_return: parseFloat(formData.annual_return) || 0,
        description: formData.description,
        allocation: formData.allocation || null,
      };
      const response = await fetch(`${API}/api/finances/mutual-funds`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(fundPayload),
      });
      if (response.ok) {
        addToast('Mutual fund created successfully', 'success');
        setFormData({});
        setShowForm(false);
        fetchData();
      } else {
        addToast('Failed to create mutual fund', 'error');
      }
    } catch (error) {
      console.error('Error creating fund:', error);
      addToast('Error creating mutual fund', 'error');
    }
  };

  const handleAddLoan = async () => {
        if (createForClient && selectedClientId) {
          try {
            const loanPayload = {
              loan_id: formData.id || formData.name,
              loan_type: formData.loan_type,
              principal_amount: parseFloat(formData.max_amount) || 0,
              interest_rate: parseFloat(formData.interest_rate) || 0,
              repayment_period_months: parseInt(formData.tenure) || 12,
              monthly_payment: 0,
            };
            const response = await fetch(`${API}/api/admin/client/${selectedClientId}/loans`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(loanPayload),
            });
            if (response.ok) {
              addToast('Loan application created for client', 'success');
              setFormData({});
              setShowForm(false);
              fetchData();
            } else {
              addToast('Failed to create loan for client', 'error');
            }
          } catch (error) {
            console.error('Error creating client loan:', error);
            addToast('Error creating loan for client', 'error');
          }
          return;
        }
    if (!token || !formData.name) {
      addToast('Please fill in required fields', 'error');
      return;
    }
    try {
      const loanPayload = {
        loan_type: formData.loan_type,
        minimum_amount: 0,
        maximum_amount: parseFloat(formData.max_amount) || 0,
        interest_rate: parseFloat(formData.interest_rate) || 0,
        repayment_period: parseInt(formData.tenure) || 12,
        description: formData.description,
      };
      const response = await fetch(`${API}/api/finances/loans`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loanPayload),
      });
      if (response.ok) {
        addToast('Loan product created successfully', 'success');
        setFormData({});
        setShowForm(false);
        fetchData();
      } else {
        addToast('Failed to create loan', 'error');
      }
    } catch (error) {
      console.error('Error creating loan:', error);
      addToast('Error creating loan', 'error');
    }
  };

  const handleAddSavingsPlan = async () => {
        if (createForClient && selectedClientId) {
          try {
            const savingsPayload = {
              savings_plan_id: formData.id || formData.name,
              plan_name: formData.name,
              plan_type: formData.plan_type,
              principal_amount: parseFloat(formData.minimum_investment) || 0,
              interest_rate: parseFloat(formData.interest_rate) || 0,
              tenor_months: parseInt(formData.maturity_period) || 12,
            };
            const response = await fetch(`${API}/api/admin/client/${selectedClientId}/savings-plans`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(savingsPayload),
            });
            if (response.ok) {
              addToast('Savings plan application created for client', 'success');
              setFormData({});
              setShowForm(false);
              fetchData();
            } else {
              addToast('Failed to create savings plan for client', 'error');
            }
          } catch (error) {
            console.error('Error creating client savings plan:', error);
            addToast('Error creating savings plan for client', 'error');
          }
          return;
        }
    if (!token || !formData.name) {
      addToast('Please fill in required fields', 'error');
      return;
    }
    try {
      const savingsPayload = {
        name: formData.name,
        plan_type: formData.plan_type,
        interest_rate: parseFloat(formData.interest_rate) || 0,
        minimum_deposit: parseFloat(formData.minimum_investment) || 0,
        tenor: parseInt(formData.maturity_period) || 12,
        benefits: formData.benefits || null,
      };
      const response = await fetch(`${API}/api/finances/savings-plans`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(savingsPayload),
      });
      if (response.ok) {
        addToast('Savings plan created successfully', 'success');
        setFormData({});
        setShowForm(false);
        fetchData();
      } else {
        addToast('Failed to create savings plan', 'error');
      }
    } catch (error) {
      console.error('Error creating plan:', error);
      addToast('Error creating savings plan', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    try {
      const response = await fetch(`${API}/api/finances/investment-services/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        addToast('Investment service deleted', 'success');
        fetchData();
      } else {
        addToast('Failed to delete', 'error');
      }
    } catch (error) {
      console.error('Error deleting:', error);
      addToast('Error deleting investment service', 'error');
    }
  };

  const handleDeleteFund = async (id: string) => {
    if (!token) return;
    try {
      const response = await fetch(`${API}/api/finances/mutual-funds/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        addToast('Mutual fund deleted', 'success');
        fetchData();
      } else {
        addToast('Failed to delete', 'error');
      }
    } catch (error) {
      console.error('Error deleting:', error);
      addToast('Error deleting mutual fund', 'error');
    }
  };

  const handleDeleteLoan = async (id: string) => {
    if (!token) return;
    try {
      const response = await fetch(`${API}/api/finances/loans/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        addToast('Loan deleted', 'success');
        fetchData();
      } else {
        addToast('Failed to delete', 'error');
      }
    } catch (error) {
      console.error('Error deleting:', error);
      addToast('Error deleting loan', 'error');
    }
  };

  const handleDeleteSavingsPlan = async (id: string) => {
    if (!token) return;
    try {
      const response = await fetch(`${API}/api/finances/savings-plans/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        addToast('Savings plan deleted', 'success');
        fetchData();
      } else {
        addToast('Failed to delete', 'error');
      }
    } catch (error) {
      console.error('Error deleting:', error);
      addToast('Error deleting savings plan', 'error');
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-brand-black' : 'bg-brand-white'}`}>
      <Navbar title="Financial Services" showSearch={false} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Section */}
        <div className="mb-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 shadow-lg">
              <DollarSign className="w-8 h-8 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">Financial Services</h1>
              <p className="text-zinc-400 mt-2">Manage investment services, funds, loans, and savings plans</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end mb-6">
          <Button onClick={() => setShowTransactionsPanel(!showTransactionsPanel)} className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white">
            {showTransactionsPanel ? 'Hide Transactions' : 'View Transactions'}
          </Button>
        </div>

        {/* Navigation Tabs - Enhanced */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-3">
            {[
              { id: 'investment_services', label: ' Investment Services', icon: Briefcase },
              { id: 'mutual_funds', label: ' Mutual Funds', icon: PieChart },
              { id: 'loans', label: ' Loans', icon: Banknote },
              { id: 'savings_plans', label: ' Savings Plans', icon: PiggyBank }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as ServiceType);
                  setShowForm(false);
                }}
                className={`px-5 py-2.5 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg scale-105'
                    : isDark
                    ? 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white border border-zinc-800'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 border border-zinc-300'
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Investment Services Section */}
        {activeTab === 'investment_services' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-white">Investment Services</h2>
                <p className="text-zinc-400 mt-1">Create and manage professional investment advisory services</p>
              </div>
              <Button
                onClick={() => setShowForm(!showForm)}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2 shadow-lg"
              >
                <Plus size={20} /> Add Service
              </Button>
            </div>

            {showForm && (
              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 shadow-xl">
                <CardHeader className="border-b border-zinc-800">
                  <CardTitle className="text-white text-xl">Create Investment Service</CardTitle>
                  <CardDescription className="text-zinc-400">Add a new investment advisory service</CardDescription>
                </CardHeader>
                <CardContent className="pt-8">
                  <div className="flex items-center gap-4 mb-4">
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={createForClient} onChange={(e) => setCreateForClient(e.target.checked)} className="rounded" />
                      <span className="text-sm text-zinc-300">Create for client</span>
                    </label>
                    {createForClient && (
                      <select value={selectedClientId || ''} onChange={(e) => setSelectedClientId(e.target.value)} className="px-3 py-2 rounded bg-zinc-800 text-white border border-zinc-700">
                        <option value="">Select client...</option>
                        {clients.map(c => (
                          <option key={c.id} value={c.id}>{c.full_name || c.email}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      placeholder="Service Name"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <select
                      value={formData.service_type || ''}
                      onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                      className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="">Select Type</option>
                      <option value="advisory">Advisory</option>
                      <option value="diversification">Diversification</option>
                      <option value="portfolio_management">Portfolio Management</option>
                    </select>
                    <Input
                      placeholder="Description"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="md:col-span-2 bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="Minimum Amount"
                      type="number"
                      value={formData.minimum_amount || ''}
                      onChange={(e) => setFormData({ ...formData, minimum_amount: parseFloat(e.target.value) })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="Expected Return"
                      value={formData.expected_return || ''}
                      onChange={(e) => setFormData({ ...formData, expected_return: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="Duration"
                      value={formData.duration || ''}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                  </div>
                  <div className="flex gap-3 mt-8">
                    <Button onClick={handleAddService} className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold px-6">
                      <Zap size={18} className="mr-2" /> Create
                    </Button>
                    <Button onClick={() => setShowForm(false)} className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold px-6">
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-5">
              {services.map(service => (
                <Card key={service.id} className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 hover:border-blue-600/50 transition-all shadow-lg hover:shadow-xl">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-3 rounded-lg bg-blue-600/20 border border-blue-600/30">
                          <Briefcase className="w-6 h-6 text-blue-400" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-white text-lg">{service.name}</CardTitle>
                          <CardDescription className="text-zinc-400 mt-2">{service.description}</CardDescription>
                        </div>
                      </div>
                      <Badge className="bg-blue-600/20 text-blue-400 capitalize border border-blue-600/30 font-semibold">
                        {service.service_type}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-600/20">
                          <DollarSign size={18} className="text-blue-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">Minimum</p>
                          <p className="text-white font-bold text-lg">${(service.minimum_amount || 0).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-600/20">
                          <TrendingUp size={18} className="text-green-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">Expected Return</p>
                          <p className="text-white font-bold text-lg">{service.expected_return}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-orange-600/20">
                          <Clock size={18} className="text-orange-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">Duration</p>
                          <p className="text-white font-bold text-lg">{service.duration}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="border-zinc-700 hover:bg-zinc-800 text-white flex-1">
                        <Edit2 size={14} className="mr-2" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(service.id)}
                        className="bg-red-900/50 hover:bg-red-900/70 text-white flex-1"
                      >
                        <Trash2 size={14} className="mr-2" /> Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {services.length === 0 && !showForm && (
                <Card className="bg-zinc-900 border-zinc-800">
                  <CardContent className="pt-12 pb-12 text-center">
                    <Briefcase className="w-12 h-12 text-zinc-500 mx-auto mb-4 opacity-50" />
                    <p className="text-zinc-400">No investment services created yet</p>
                    <p className="text-zinc-500 text-sm mt-1">Click "Add Service" to get started</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Mutual Funds Section */}
        {activeTab === 'mutual_funds' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-white">Mutual Funds</h2>
                <p className="text-zinc-400 mt-1">Create and manage diversified mutual fund portfolios</p>
              </div>
              <Button
                onClick={() => setShowForm(!showForm)}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2 shadow-lg"
              >
                <Plus size={20} /> Add Fund
              </Button>
            </div>

            {showForm && (
              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 shadow-xl">
                <CardHeader className="border-b border-zinc-800">
                  <CardTitle className="text-white text-xl">Create Mutual Fund</CardTitle>
                  <CardDescription className="text-zinc-400">Add a new mutual fund investment option</CardDescription>
                </CardHeader>
                <CardContent className="pt-8">
                  <div className="flex items-center gap-4 mb-4">
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={createForClient} onChange={(e) => setCreateForClient(e.target.checked)} className="rounded" />
                      <span className="text-sm text-zinc-300">Create for client</span>
                    </label>
                    {createForClient && (
                      <select value={selectedClientId || ''} onChange={(e) => setSelectedClientId(e.target.value)} className="px-3 py-2 rounded bg-zinc-800 text-white border border-zinc-700">
                        <option value="">Select client...</option>
                        {clients.map(c => (
                          <option key={c.id} value={c.id}>{c.full_name || c.email}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      placeholder="Fund Name"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <select
                      value={formData.fund_type || ''}
                      onChange={(e) => setFormData({ ...formData, fund_type: e.target.value })}
                      className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                    >
                      <option value="">Select Type</option>
                      <option value="equity">Equity</option>
                      <option value="debt">Debt</option>
                      <option value="balanced">Balanced</option>
                    </select>
                    <Input
                      placeholder="Fund Description"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="md:col-span-2 bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="NAV (Net Asset Value)"
                      type="number"
                      value={formData.nav || ''}
                      onChange={(e) => setFormData({ ...formData, nav: parseFloat(e.target.value) })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="Annual Return %"
                      value={formData.annual_return || ''}
                      onChange={(e) => setFormData({ ...formData, annual_return: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="Expense Ratio %"
                      value={formData.expense_ratio || ''}
                      onChange={(e) => setFormData({ ...formData, expense_ratio: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                  </div>
                  <div className="flex gap-3 mt-8">
                    <Button onClick={handleAddFund} className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold px-6">
                      <Zap size={18} className="mr-2" /> Create
                    </Button>
                    <Button onClick={() => setShowForm(false)} className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold px-6">
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-5">
              {funds.map(fund => (
                <Card key={fund.id} className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 hover:border-purple-600/50 transition-all shadow-lg hover:shadow-xl">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-3 rounded-lg bg-purple-600/20 border border-purple-600/30">
                          <PieChart className="w-6 h-6 text-purple-400" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-white text-lg">{fund.name}</CardTitle>
                          <CardDescription className="text-zinc-400 mt-2">{fund.description}</CardDescription>
                        </div>
                      </div>
                      <Badge className="bg-purple-600/20 text-purple-400 capitalize border border-purple-600/30 font-semibold">
                        {fund.fund_type}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-purple-600/20">
                          <DollarSign size={18} className="text-purple-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">NAV</p>
                          <p className="text-white font-bold text-lg">₹{fund.nav}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-600/20">
                          <ArrowUp size={18} className="text-green-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">Annual Return</p>
                          <p className="text-white font-bold text-lg">{fund.annual_return}%</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-orange-600/20">
                          <Percent size={18} className="text-orange-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">Expense Ratio</p>
                          <p className="text-white font-bold text-lg">{fund.expense_ratio}%</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="border-zinc-700 hover:bg-zinc-800 text-white flex-1">
                        <Edit2 size={14} className="mr-2" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteFund(fund.id)}
                        className="bg-red-900/50 hover:bg-red-900/70 text-white flex-1"
                      >
                        <Trash2 size={14} className="mr-2" /> Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {funds.length === 0 && !showForm && (
                <Card className="bg-zinc-900 border-zinc-800">
                  <CardContent className="pt-12 pb-12 text-center">
                    <PieChart className="w-12 h-12 text-zinc-500 mx-auto mb-4 opacity-50" />
                    <p className="text-zinc-400">No mutual funds created yet</p>
                    <p className="text-zinc-500 text-sm mt-1">Click "Add Fund" to get started</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Loans Section */}
        {activeTab === 'loans' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-white">Loans</h2>
                <p className="text-zinc-400 mt-1">Manage loan products and lending options</p>
              </div>
              <Button
                onClick={() => setShowForm(!showForm)}
                className="bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2 shadow-lg"
              >
                <Plus size={20} /> Add Loan
              </Button>
            </div>

            {showForm && (
              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 shadow-xl">
                <CardHeader className="border-b border-zinc-800">
                  <CardTitle className="text-white text-xl">Create Loan Product</CardTitle>
                  <CardDescription className="text-zinc-400">Add a new loan product offering</CardDescription>
                </CardHeader>
                <CardContent className="pt-8">
                  <div className="flex items-center gap-4 mb-4">
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={createForClient} onChange={(e) => setCreateForClient(e.target.checked)} className="rounded" />
                      <span className="text-sm text-zinc-300">Create for client</span>
                    </label>
                    {createForClient && (
                      <select value={selectedClientId || ''} onChange={(e) => setSelectedClientId(e.target.value)} className="px-3 py-2 rounded bg-zinc-800 text-white border border-zinc-700">
                        <option value="">Select client...</option>
                        {clients.map(c => (
                          <option key={c.id} value={c.id}>{c.full_name || c.email}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      placeholder="Loan Name"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <select
                      value={formData.loan_type || ''}
                      onChange={(e) => setFormData({ ...formData, loan_type: e.target.value })}
                      className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-600"
                    >
                      <option value="">Select Type</option>
                      <option value="personal">Personal</option>
                      <option value="home">Home</option>
                      <option value="auto">Auto</option>
                      <option value="education">Education</option>
                    </select>
                    <Input
                      placeholder="Description"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="md:col-span-2 bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="Interest Rate %"
                      value={formData.interest_rate || ''}
                      onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="Tenure (months)"
                      type="number"
                      value={formData.tenure || ''}
                      onChange={(e) => setFormData({ ...formData, tenure: parseInt(e.target.value) })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="Maximum Amount"
                      type="number"
                      value={formData.max_amount || ''}
                      onChange={(e) => setFormData({ ...formData, max_amount: parseFloat(e.target.value) })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                  </div>
                  <div className="flex gap-3 mt-8">
                    <Button onClick={handleAddLoan} className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold px-6">
                      <Zap size={18} className="mr-2" /> Create
                    </Button>
                    <Button onClick={() => setShowForm(false)} className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold px-6">
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-5">
              {loans.map(loan => (
                <Card key={loan.id} className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 hover:border-cyan-600/50 transition-all shadow-lg hover:shadow-xl">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-3 rounded-lg bg-cyan-600/20 border border-cyan-600/30">
                          <Banknote className="w-6 h-6 text-cyan-400" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-white text-lg">{loan.name}</CardTitle>
                          <CardDescription className="text-zinc-400 mt-2">{loan.description}</CardDescription>
                        </div>
                      </div>
                      <Badge className="bg-cyan-600/20 text-cyan-400 capitalize border border-cyan-600/30 font-semibold">
                        {loan.loan_type}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-cyan-600/20">
                          <Percent size={18} className="text-cyan-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">Interest Rate</p>
                          <p className="text-white font-bold text-lg">{loan.interest_rate}%</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-600/20">
                          <Calendar size={18} className="text-blue-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">Tenure</p>
                          <p className="text-white font-bold text-lg">{loan.tenure} months</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-purple-600/20">
                          <DollarSign size={18} className="text-purple-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">Max Amount</p>
                          <p className="text-white font-bold text-lg">${(loan.max_amount || 0).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="border-zinc-700 hover:bg-zinc-800 text-white flex-1">
                        <Edit2 size={14} className="mr-2" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteLoan(loan.id)}
                        className="bg-red-900/50 hover:bg-red-900/70 text-white flex-1"
                      >
                        <Trash2 size={14} className="mr-2" /> Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {loans.length === 0 && !showForm && (
                <Card className="bg-zinc-900 border-zinc-800">
                  <CardContent className="pt-12 pb-12 text-center">
                    <Banknote className="w-12 h-12 text-zinc-500 mx-auto mb-4 opacity-50" />
                    <p className="text-zinc-400">No loans created yet</p>
                    <p className="text-zinc-500 text-sm mt-1">Click "Add Loan" to get started</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Savings Plans Section */}
        {activeTab === 'savings_plans' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-white">Savings Plans</h2>
                <p className="text-zinc-400 mt-1">Create and manage savings and investment plans</p>
              </div>
              <Button
                onClick={() => setShowForm(!showForm)}
                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2 shadow-lg"
              >
                <Plus size={20} /> Add Plan
              </Button>
            </div>

            {showForm && (
              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 shadow-xl">
                <CardHeader className="border-b border-zinc-800">
                  <CardTitle className="text-white text-xl">Create Savings Plan</CardTitle>
                  <CardDescription className="text-zinc-400">Add a new savings plan product</CardDescription>
                </CardHeader>
                <CardContent className="pt-8">
                  <div className="flex items-center gap-4 mb-4">
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={createForClient} onChange={(e) => setCreateForClient(e.target.checked)} className="rounded" />
                      <span className="text-sm text-zinc-300">Create for client</span>
                    </label>
                    {createForClient && (
                      <select value={selectedClientId || ''} onChange={(e) => setSelectedClientId(e.target.value)} className="px-3 py-2 rounded bg-zinc-800 text-white border border-zinc-700">
                        <option value="">Select client...</option>
                        {clients.map(c => (
                          <option key={c.id} value={c.id}>{c.full_name || c.email}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      placeholder="Plan Name"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <select
                      value={formData.plan_type || ''}
                      onChange={(e) => setFormData({ ...formData, plan_type: e.target.value })}
                      className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-green-600"
                    >
                      <option value="">Select Type</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                    <Input
                      placeholder="Description"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="md:col-span-2 bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="Minimum Investment"
                      type="number"
                      value={formData.minimum_investment || ''}
                      onChange={(e) => setFormData({ ...formData, minimum_investment: parseFloat(e.target.value) })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="Interest Rate %"
                      value={formData.interest_rate || ''}
                      onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                    <Input
                      placeholder="Maturity Period (years)"
                      type="number"
                      value={formData.maturity_period || ''}
                      onChange={(e) => setFormData({ ...formData, maturity_period: parseInt(e.target.value) })}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 h-11"
                    />
                  </div>
                  <div className="flex gap-3 mt-8">
                    <Button onClick={handleAddSavingsPlan} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold px-6">
                      <Zap size={18} className="mr-2" /> Create
                    </Button>
                    <Button onClick={() => setShowForm(false)} className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold px-6">
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-5">
              {savingsPlans.map(plan => (
                <Card key={plan.id} className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 hover:border-green-600/50 transition-all shadow-lg hover:shadow-xl">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-3 rounded-lg bg-green-600/20 border border-green-600/30">
                          <PiggyBank className="w-6 h-6 text-green-400" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-white text-lg">{plan.name}</CardTitle>
                          <CardDescription className="text-zinc-400 mt-2">{plan.description}</CardDescription>
                        </div>
                      </div>
                      <Badge className="bg-green-600/20 text-green-400 capitalize border border-green-600/30 font-semibold">
                        {plan.plan_type}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-600/20">
                          <DollarSign size={18} className="text-green-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">Min Investment</p>
                          <p className="text-white font-bold text-lg">${(plan.minimum_investment || 0).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-yellow-600/20">
                          <Percent size={18} className="text-yellow-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">Interest Rate</p>
                          <p className="text-white font-bold text-lg">{plan.interest_rate}%</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-orange-600/20">
                          <Calendar size={18} className="text-orange-400" />
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 uppercase font-semibold">Maturity Period</p>
                          <p className="text-white font-bold text-lg">{plan.maturity_period} years</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="border-zinc-700 hover:bg-zinc-800 text-white flex-1">
                        <Edit2 size={14} className="mr-2" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteSavingsPlan(plan.id)}
                        className="bg-red-900/50 hover:bg-red-900/70 text-white flex-1"
                      >
                        <Trash2 size={14} className="mr-2" /> Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {savingsPlans.length === 0 && !showForm && (
                <Card className="bg-zinc-900 border-zinc-800">
                  <CardContent className="pt-12 pb-12 text-center">
                    <PiggyBank className="w-12 h-12 text-zinc-500 mx-auto mb-4 opacity-50" />
                    <p className="text-zinc-400">No savings plans created yet</p>
                    <p className="text-zinc-500 text-sm mt-1">Click "Add Plan" to get started</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Transactions Dashboard */}
        {showTransactionsPanel ? (
        <div className="mt-12">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 shadow-lg">
              <Filter className="w-8 h-8 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Transaction History</h2>
              <p className="text-zinc-400 mt-1">View all financial transactions</p>
            </div>
          </div>

          <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 shadow-xl">
            <CardHeader className="border-b border-zinc-800 pb-6">
              <CardTitle className="text-white text-xl">Recent Transactions</CardTitle>
              <div className="flex gap-3 mt-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 text-zinc-500 w-5 h-5" />
                  <Input
                    placeholder="Search transactions..."
                    className="pl-10 bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500"
                  />
                </div>
                <Button className="bg-zinc-800 hover:bg-zinc-700 text-white px-6">
                  <Filter size={18} className="mr-2" /> Filter
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {transactions.length > 0 ? (
                  transactions.slice(0, 10).map(transaction => (
                    <div key={transaction.id} className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/50 border border-zinc-700 hover:border-zinc-600 transition-all">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="p-2 rounded-lg bg-blue-600/20">
                          {transaction.type === 'investment' ? (
                            <ArrowUp className="w-5 h-5 text-blue-400" />
                          ) : (
                            <ArrowDown className="w-5 h-5 text-red-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-semibold capitalize">{transaction.type} - {transaction.service_type}</p>
                          <p className="text-zinc-400 text-sm">{new Date(transaction.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end gap-2">
                        <p className={`text-lg font-bold ${transaction.type === 'investment' ? 'text-green-400' : 'text-red-400'}`}>
                          {transaction.type === 'investment' ? '+' : '-'}₹{(transaction.amount || 0).toLocaleString()}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge className={`mt-2 ${
                            transaction.status === 'completed'
                              ? 'bg-green-600/20 text-green-400 border-green-600/30'
                              : transaction.status === 'approved'
                                ? 'bg-green-600/10 text-green-300 border-green-600/20'
                                : transaction.status === 'rejected'
                                  ? 'bg-red-600/10 text-red-300 border-red-600/20'
                                  : 'bg-yellow-600/20 text-yellow-400 border-yellow-600/30'
                          } border capitalize font-semibold`}>
                            {transaction.status}
                          </Badge>
                          {transaction.status === 'pending' && (
                            <>
                              <Button size="sm" onClick={() => handleApproveTransaction(transaction.id)} className="bg-green-600 text-white">
                                Approve
                              </Button>
                              <Button size="sm" onClick={() => handleRejectTransaction(transaction.id)} className="bg-red-600 text-white">
                                Reject
                              </Button>
                            </>
                          )}
                          <Button size="sm" onClick={() => handleDeleteTransaction(transaction.id)} className="bg-zinc-700 text-white">
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <DollarSign className="w-12 h-12 text-zinc-500 mx-auto mb-4 opacity-50" />
                    <p className="text-zinc-400">No transactions yet</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        ) : null}
      </div>
    </div>
  );
}
