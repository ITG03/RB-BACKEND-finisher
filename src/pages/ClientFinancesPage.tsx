import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  TrendingUp,
  Briefcase,
  PieChart,
  PiggyBank,
  DollarSign,
  Plus,
  Zap,
  Clock,
} from 'lucide-react';

interface Investment {
  id: string;
  name: string;
  service_type: string;
  amount_invested: number;
  expected_return: number;
  maturity_date: string;
  duration_months: number;
  approval_status: string;
  rejection_reason?: string;
  status: string;
}

interface MutualFund {
  id: string;
  fund_name: string;
  shares_held: number;
  purchase_price: number;
  current_value: number;
  annual_return: number;
  approval_status: string;
  rejection_reason?: string;
}

interface Loan {
  id: string;
  loan_type: string;
  principal_amount: number;
  monthly_payment: number;
  maturity_date: string;
  remaining_balance: number;
  repayment_period_months: number;
  payments_made: number;
  approval_status: string;
  rejection_reason?: string;
}

interface SavingsPlan {
  id: string;
  plan_name: string;
  plan_type: string;
  principal_amount: number;
  interest_rate: number;
  maturity_date: string;
  tenor_months: number;
  expected_value: number;
  current_balance: number;
  approval_status: string;
  rejection_reason?: string;
}

interface AvailableService {
  id: string;
  name: string;
  description: string;
  minimum_amount?: number;
  interest_rate?: number;
  tenor?: string;
}

export default function ClientFinancesPage() {
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const { user, token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [funds, setFunds] = useState<MutualFund[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [savingsPlans, setSavingsPlans] = useState<SavingsPlan[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [formData, setFormData] = useState({
    amount: '',
    tenure: '',
    serviceId: '',
    purchasePrice: '',
  });

  // Available services
  const [availableInvestments, setAvailableInvestments] = useState<AvailableService[]>([]);
  const [availableSavings, setAvailableSavings] = useState<AvailableService[]>([]);
  const [availableFunds, setAvailableFunds] = useState<AvailableService[]>([]);
  const [availableLoans, setAvailableLoans] = useState<AvailableService[]>([]);
  const [pendingApplications, setPendingApplications] = useState<any[]>([]);
  const [allApplications, setAllApplications] = useState<any[]>([]);

  useEffect(() => {
    if (user && token) {
      fetchData();
    }
  }, [user, token]);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      // Fetch user data
      const [invRes, fundsRes, loansRes, savingsRes, summaryRes, servicesRes, fundsRes2, loansRes2, savingsRes2, pendingRes, allAppRes] = await Promise.all([
        fetch(`${API}/api/user/investments`, { headers }),
        fetch(`${API}/api/user/mutual-funds`, { headers }),
        fetch(`${API}/api/user/loans`, { headers }),
        fetch(`${API}/api/user/savings-plans`, { headers }),
        fetch(`${API}/api/user/financial-summary`, { headers }),
        fetch(`${API}/api/finances/investment-services`),
        fetch(`${API}/api/finances/mutual-funds`),
        fetch(`${API}/api/finances/loans`),
        fetch(`${API}/api/finances/savings-plans`),
        fetch(`${API}/api/user/applications/pending`, { headers }),
        fetch(`${API}/api/user/applications`, { headers }),
      ]);

      const investmentsData = invRes.ok ? await invRes.json() : null;
      const fundsData = fundsRes.ok ? await fundsRes.json() : null;
      const loansData = loansRes.ok ? await loansRes.json() : null;
      const savingsData = savingsRes.ok ? await savingsRes.json() : null;
      const summaryData = summaryRes.ok ? await summaryRes.json() : null;
      const servicesData = servicesRes.ok ? await servicesRes.json() : null;
      const availableFundsData = fundsRes2.ok ? await fundsRes2.json() : null;
      const availableLoansData = loansRes2.ok ? await loansRes2.json() : null;
      const savingsServices = savingsRes2.ok ? await savingsRes2.json() : null;
      const pendingData = pendingRes.ok ? await pendingRes.json() : null;
      const allAppData = allAppRes.ok ? await allAppRes.json() : null;

      setInvestments(Array.isArray(investmentsData) ? investmentsData : []);
      setFunds(Array.isArray(fundsData) ? fundsData : []);
      setLoans(Array.isArray(loansData) ? loansData : []);
      setSavingsPlans(Array.isArray(savingsData) ? savingsData : []);
      setSummary(summaryData || {});
      setAvailableInvestments(Array.isArray(servicesData) ? servicesData : []);
      setAvailableSavings(Array.isArray(savingsServices) ? savingsServices : []);
      setAvailableFunds(Array.isArray(availableFundsData) ? availableFundsData : []);
      setAvailableLoans(Array.isArray(availableLoansData) ? availableLoansData : []);
      setPendingApplications(Array.isArray(pendingData) ? pendingData : []);
      setAllApplications(Array.isArray(allAppData) ? allAppData : []);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleAddLoan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !formData.amount) {
      addToast('Please select a loan type and enter an amount', 'error');
      return;
    }

    try {
      const res = await fetch(`${API}/api/user/loans`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          loan_id: selectedService.id,
          loan_type: selectedService.name,
          principal_amount: parseFloat(formData.amount),
          interest_rate: parseFloat(selectedService.interest_rate || 0),
          repayment_period_months: parseInt(formData.tenure) || 12,
        }),
      });

      if (res.ok) {
        addToast('Loan application submitted successfully', 'success');
        setFormData({ amount: '', tenure: '', serviceId: '', purchasePrice: '' });
        setShowAddForm(null);
        setSelectedService(null);
        fetchData();
      } else {
        const error = await res.json();
        addToast(error.error || 'Failed to submit loan application', 'error');
      }
    } catch (error) {
      console.error('Failed to add loan:', error);
      addToast('Error submitting loan application', 'error');
    }
  };

  const calculateDaysRemaining = (maturityDate: string) => {
    if (!maturityDate) return 0;
    const today = new Date();
    const maturity = new Date(maturityDate);
    const diffTime = maturity.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const calculateProgress = (maturityDate: string, durationMonths: number) => {
    if (!maturityDate || !durationMonths) return 0;
    const today = new Date();
    const maturity = new Date(maturityDate);
    const start = new Date(maturity);
    start.setMonth(start.getMonth() - durationMonths);
    
    const totalTime = maturity.getTime() - start.getTime();
    const elapsedTime = today.getTime() - start.getTime();
    return Math.min(100, Math.max(0, (elapsedTime / totalTime) * 100));
  };

  const handleAddInvestment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !formData.amount) {
      addToast('Please select a service and enter an amount', 'error');
      return;
    }

    try {
      const res = await fetch(`${API}/api/user/investments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          investment_service_id: selectedService.id,
          name: selectedService.name,
          service_type: selectedService.service_type,
          amount_invested: parseFloat(formData.amount),
          expected_return: selectedService.expected_return,
          duration_months: parseInt(formData.tenure) || 12,
        }),
      });

      if (res.ok) {
        addToast('Investment application submitted successfully', 'success');
        setFormData({ amount: '', tenure: '', serviceId: '', purchasePrice: '' });
        setShowAddForm(null);
        setSelectedService(null);
        fetchData();
      } else {
        const error = await res.json();
        addToast(error.error || 'Failed to submit investment application', 'error');
      }
    } catch (error) {
      console.error('Failed to add investment:', error);
      addToast('Error submitting investment application', 'error');
    }
  };

  const handleAddSavingsPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !formData.amount) return;

    try {
      const res = await fetch(`${API}/api/user/savings-plans`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          savings_plan_id: selectedService.id,
          plan_name: selectedService.name,
          plan_type: selectedService.plan_type,
          principal_amount: parseFloat(formData.amount),
          interest_rate: selectedService.interest_rate || 0,
          tenor_months: parseInt(formData.tenure) || 12,
        }),
      });

      if (res.ok) {
        setFormData({ amount: '', tenure: '', serviceId: '', purchasePrice: '' });
        setShowAddForm(null);
        setSelectedService(null);
        fetchData();
      }
    } catch (error) {
      console.error('Failed to add savings plan:', error);
    }
  };

  const handleAddMutualFund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !formData.amount) return;

    try {
      const res = await fetch(`${API}/api/user/mutual-funds`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mutual_fund_id: selectedService.id,
          fund_name: selectedService.name || selectedService.fund_name || '',
          shares_held: parseFloat(formData.amount),
          purchase_price: parseFloat(formData.purchasePrice || selectedService.nav || 0),
        }),
      });

      if (res.ok) {
        setFormData({ amount: '', tenure: '', serviceId: '', purchasePrice: '' });
        setShowAddForm(null);
        setSelectedService(null);
        fetchData();
      }
    } catch (error) {
      console.error('Failed to add mutual fund:', error);
    }
  };

  const handleAddLoan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !formData.amount) return;

    try {
      const res = await fetch(`${API}/api/user/loans`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          loan_id: selectedService.id,
          loan_type: selectedService.loan_type,
          principal_amount: parseFloat(formData.amount),
          interest_rate: selectedService.interest_rate,
          repayment_period_months: parseInt(formData.tenure) || 12,
        }),
      });

      if (res.ok) {
        setFormData({ amount: '', tenure: '', serviceId: '', purchasePrice: '' });
        setShowAddForm(null);
        setSelectedService(null);
        fetchData();
      }
    } catch (error) {
      console.error('Failed to add loan:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-orange"></div>
      </div>
    );
  }

  const bgClass = isDark ? 'bg-slate-950' : 'bg-slate-50';
  const cardBgClass = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';

  return (
    <div className={`min-h-screen ${bgClass}`}>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                My Finances
              </h1>
              <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                View and manage your investments, loans, and savings
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className={`flex gap-2 mb-8 p-1 rounded-lg ${cardBgClass}`}>
          {[
            { id: 'overview', label: 'Overview', icon: Briefcase },
            { id: 'investments', label: 'Investments', icon: TrendingUp },
            { id: 'funds', label: 'Mutual Funds', icon: PieChart },
            { id: 'loans', label: 'Loans', icon: Zap },
            { id: 'savings', label: 'Savings Plans', icon: PiggyBank },
            { id: 'status', label: 'Application Status', icon: Clock },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition ${
                activeTab === id
                  ? isDark
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white'
                    : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                  : isDark
                  ? 'text-slate-400 hover:text-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm font-medium">{label}</span>
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className={`p-6 ${cardBgClass}`}>
              <div className="flex items-center justify-between mb-4">
                <span className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Total Invested
                </span>
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                ${summary?.investments?.total_invested?.toLocaleString() || '0'}
              </h3>
              <p className={`text-xs mt-2 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                {summary?.investments?.count || 0} active investments
              </p>
            </Card>

            <Card className={`p-6 ${cardBgClass}`}>
              <div className="flex items-center justify-between mb-4">
                <span className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Fund Value
                </span>
                <PieChart className="w-5 h-5 text-purple-500" />
              </div>
              <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                ${summary?.mutual_funds?.total_value?.toLocaleString() || '0'}
              </h3>
              <p className={`text-xs mt-2 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                {summary?.mutual_funds?.count || 0} active funds
              </p>
            </Card>

            <Card className={`p-6 ${cardBgClass}`}>
              <div className="flex items-center justify-between mb-4">
                <span className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Outstanding Loans
                </span>
                <Zap className="w-5 h-5 text-red-500" />
              </div>
              <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                ${summary?.loans?.total_outstanding?.toLocaleString() || '0'}
              </h3>
              <p className={`text-xs mt-2 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                {summary?.loans?.count || 0} active loans
              </p>
            </Card>

            <Card className={`p-6 ${cardBgClass}`}>
              <div className="flex items-center justify-between mb-4">
                <span className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Total Saved
                </span>
                <PiggyBank className="w-5 h-5 text-green-600" />
              </div>
              <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                ${summary?.savings?.total_saved?.toLocaleString() || '0'}
              </h3>
              <p className={`text-xs mt-2 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                {summary?.savings?.count || 0} active savings plans
              </p>
            </Card>
          </div>
        )}

        {/* Investments Tab */}
        {activeTab === 'investments' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                My Investments
              </h2>
              <Button
                onClick={() => {
                  setShowAddForm('investment');
                  setSelectedService(null);
                }}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Investment
              </Button>
            </div>

            {showAddForm === 'investment' && (
              <Card className={`p-6 mb-6 ${cardBgClass}`}>
                <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Add New Investment
                </h3>
                <form onSubmit={handleAddInvestment}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Select Investment Service
                      </label>
                      <select
                        value={selectedService?.id || ''}
                        onChange={(e) => {
                          const service = availableInvestments.find(s => s.id === e.target.value);
                          setSelectedService(service);
                        }}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark
                            ? 'bg-slate-800 border-slate-700 text-white'
                            : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-green-500`}
                      >
                        <option value="">Choose a service...</option>
                        {availableInvestments.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Amount to Invest ($)
                      </label>
                      <input
                        type="number"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark
                            ? 'bg-slate-800 border-slate-700 text-white'
                            : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-green-500`}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Duration (Months)
                      </label>
                      <input
                        type="number"
                        value={formData.tenure}
                        onChange={(e) => setFormData({ ...formData, tenure: e.target.value })}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark
                            ? 'bg-slate-800 border-slate-700 text-white'
                            : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-green-500`}
                        placeholder="12"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      type="submit"
                      className="bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700"
                    >
                      Add Investment
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        setShowAddForm(null);
                        setSelectedService(null);
                      }}
                      className={`${isDark ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-300 hover:bg-slate-400'}`}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {investments.map((inv) => {
                const daysRemaining = calculateDaysRemaining(inv.maturity_date);
                const progress = calculateProgress(inv.maturity_date, inv.duration_months);
                return (
                  <Card key={inv.id} className={`p-6 ${cardBgClass} relative overflow-hidden`}>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-green-500 to-emerald-600 opacity-10 rounded-full -mr-16 -mt-16"></div>
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {inv.name}
                          </h3>
                          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            {inv.service_type}
                          </p>
                        </div>
                        <TrendingUp className="w-6 h-6 text-green-500" />
                      </div>

                      <div className="space-y-3 mb-4">
                        <div>
                          <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            Amount Invested
                          </p>
                          <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            ${inv.amount_invested.toLocaleString()}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                              Expected Return
                            </p>
                            <p className={`font-semibold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                              {inv.expected_return}%
                            </p>
                          </div>
                          <div>
                            <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                              Days Remaining
                            </p>
                            <p className={`font-semibold flex items-center gap-1 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                              <Clock className="w-4 h-4" />
                              {daysRemaining}
                            </p>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Progress</span>
                            <span className={`font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                              {progress.toFixed(0)}%
                            </span>
                          </div>
                          <div className={`w-full h-2 rounded-full ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-600"
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                        </div>

                        <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                          Matures: {new Date(inv.maturity_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {investments.length === 0 && (
              <Card className={`p-12 text-center ${cardBgClass}`}>
                <TrendingUp className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  No investments yet. Start growing your wealth!
                </p>
              </Card>
            )}
          </div>
        )}

        {/* Funds Tab */}
        {activeTab === 'funds' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                My Mutual Funds
              </h2>
              <Button
                onClick={() => {
                  setShowAddForm('fund');
                  setSelectedService(null);
                }}
                className="bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Apply to Fund
              </Button>
            </div>

            {showAddForm === 'fund' && (
              <Card className={`p-6 mb-6 ${cardBgClass}`}>
                <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Apply for Mutual Fund
                </h3>
                <form onSubmit={handleAddMutualFund}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Select Fund
                      </label>
                      <select
                        value={selectedService?.id || ''}
                        onChange={(e) => {
                          const service = availableFunds.find((s) => s.id === e.target.value);
                          setSelectedService(service);
                        }}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                      >
                        <option value="">Choose a fund...</option>
                        {availableFunds.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Shares to Purchase
                      </label>
                      <input
                        type="number"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Purchase Price (optional)
                      </label>
                      <input
                        type="number"
                        value={formData.purchasePrice || ''}
                        onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                        placeholder="Optional - default NAV"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button type="submit" className="bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700">
                      Apply
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        setShowAddForm(null);
                        setSelectedService(null);
                      }}
                      className={`${isDark ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-300 hover:bg-slate-400'}`}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {funds.map((fund) => (
                <Card key={fund.id} className={`p-6 ${cardBgClass}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {fund.fund_name}
                      </h3>
                    </div>
                    <PieChart className="w-6 h-6 text-purple-500" />
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          Shares Held
                        </p>
                        <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {fund.shares_held.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          Current Value
                        </p>
                        <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          ${fund.current_value.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          Purchase Price
                        </p>
                        <p className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                          ${fund.purchase_price.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          Annual Return
                        </p>
                        <p className={`font-semibold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                          {fund.annual_return}%
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {funds.length === 0 && (
              <Card className={`p-12 text-center ${cardBgClass}`}>
                <PieChart className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  No mutual funds yet.
                </p>
              </Card>
            )}
          </div>
        )}

        {/* Loans Tab */}
        {activeTab === 'loans' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                My Loans
              </h2>
              <Button
                onClick={() => {
                  setShowAddForm('loan');
                  setSelectedService(null);
                }}
                className="bg-gradient-to-r from-red-500 to-orange-600 text-white hover:from-red-600 hover:to-orange-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Apply for Loan
              </Button>
            </div>

            {showAddForm === 'loan' && (
              <Card className={`p-6 mb-6 ${cardBgClass}`}>
                <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Apply for a Loan
                </h3>
                <form onSubmit={handleAddLoan}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Select Loan Type
                      </label>
                      <select
                        value={selectedService?.id || ''}
                        onChange={(e) => {
                          const service = availableLoans.find(s => s.id === e.target.value);
                          setSelectedService(service);
                        }}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark
                            ? 'bg-slate-800 border-slate-700 text-white'
                            : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-red-500`}
                      >
                        <option value="">Choose a loan type...</option>
                        {availableLoans.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Loan Amount ($)
                      </label>
                      <input
                        type="number"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark
                            ? 'bg-slate-800 border-slate-700 text-white'
                            : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-red-500`}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Repayment Period (Months)
                      </label>
                      <input
                        type="number"
                        value={formData.tenure}
                        onChange={(e) => setFormData({ ...formData, tenure: e.target.value })}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark
                            ? 'bg-slate-800 border-slate-700 text-white'
                            : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-red-500`}
                        placeholder="12"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      type="submit"
                      className="bg-gradient-to-r from-red-500 to-orange-600 text-white hover:from-red-600 hover:to-orange-700"
                    >
                      Apply for Loan
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        setShowAddForm(null);
                        setSelectedService(null);
                      }}
                      className={`${isDark ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-300 hover:bg-slate-400'}`}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            )}
              {loans.map((loan) => {
                const daysRemaining = calculateDaysRemaining(loan.maturity_date);
                const totalPayments = loan.repayment_period_months;
                const paymentProgress = (loan.payments_made / totalPayments) * 100;
                return (
                  <Card key={loan.id} className={`p-6 ${cardBgClass}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {loan.loan_type}
                        </h3>
                      </div>
                      <Zap className="w-6 h-6 text-red-500" />
                    </div>

                    <div className="space-y-3">
                      <div>
                        <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          Principal Amount
                        </p>
                        <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          ${loan.principal_amount.toLocaleString()}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            Remaining Balance
                          </p>
                          <p className={`font-bold text-red-600`}>
                            ${loan.remaining_balance.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            Monthly Payment
                          </p>
                          <p className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                            ${loan.monthly_payment.toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Repayment Progress</span>
                          <span className={`font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                            {loan.payments_made}/{totalPayments}
                          </span>
                        </div>
                        <div className={`w-full h-2 rounded-full ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-red-500 to-orange-600"
                            style={{ width: `${paymentProgress}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <Clock className="w-4 h-4 text-blue-500" />
                        <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          {daysRemaining} days remaining
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {loans.length === 0 && (
              <Card className={`p-12 text-center ${cardBgClass}`}>
                <Zap className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  No loans currently.
                </p>
              </Card>
            )}
          </div>
        )}

        {/* Savings Tab */}
        {activeTab === 'savings' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                My Savings Plans
              </h2>
              <Button
                onClick={() => {
                  setShowAddForm('savings');
                  setSelectedService(null);
                }}
                className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white hover:from-blue-600 hover:to-cyan-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Savings Plan
              </Button>
            </div>

            {showAddForm === 'savings' && (
              <Card className={`p-6 mb-6 ${cardBgClass}`}>
                <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Add New Savings Plan
                </h3>
                <form onSubmit={handleAddSavingsPlan}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Select Savings Plan
                      </label>
                      <select
                        value={selectedService?.id || ''}
                        onChange={(e) => {
                          const service = availableSavings.find(s => s.id === e.target.value);
                          setSelectedService(service);
                        }}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark
                            ? 'bg-slate-800 border-slate-700 text-white'
                            : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                      >
                        <option value="">Choose a plan...</option>
                        {availableSavings.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Amount to Save ($)
                      </label>
                      <input
                        type="number"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark
                            ? 'bg-slate-800 border-slate-700 text-white'
                            : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Duration (Months)
                      </label>
                      <input
                        type="number"
                        value={formData.tenure}
                        onChange={(e) => setFormData({ ...formData, tenure: e.target.value })}
                        className={`w-full px-4 py-2 rounded-lg border ${
                          isDark
                            ? 'bg-slate-800 border-slate-700 text-white'
                            : 'bg-white border-slate-300 text-slate-900'
                        } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        placeholder="12"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      type="submit"
                      className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white hover:from-blue-600 hover:to-cyan-700"
                    >
                      Add Savings Plan
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        setShowAddForm(null);
                        setSelectedService(null);
                      }}
                      className={`${isDark ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-300 hover:bg-slate-400'}`}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {savingsPlans.map((plan) => {
                const daysRemaining = calculateDaysRemaining(plan.maturity_date);
                const progress = calculateProgress(plan.maturity_date, plan.tenor_months);
                const projectedGain = plan.expected_value - plan.principal_amount;
                return (
                  <Card key={plan.id} className={`p-6 ${cardBgClass} relative overflow-hidden`}>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-500 to-cyan-600 opacity-10 rounded-full -mr-16 -mt-16"></div>
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {plan.plan_name}
                          </h3>
                          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            {plan.plan_type}
                          </p>
                        </div>
                        <PiggyBank className="w-6 h-6 text-blue-500" />
                      </div>

                      <div className="space-y-3 mb-4">
                        <div>
                          <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            Current Balance
                          </p>
                          <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            ${plan.current_balance.toLocaleString()}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                              Interest Rate
                            </p>
                            <p className={`font-semibold ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>
                              {plan.interest_rate}%
                            </p>
                          </div>
                          <div>
                            <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                              Days Remaining
                            </p>
                            <p className={`font-semibold flex items-center gap-1 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                              <Clock className="w-4 h-4" />
                              {daysRemaining}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                              Expected Value
                            </p>
                            <p className={`font-semibold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                              ${plan.expected_value.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className={`text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                              Projected Gain
                            </p>
                            <p className={`font-semibold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                              ${projectedGain.toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Maturity Progress</span>
                            <span className={`font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                              {progress.toFixed(0)}%
                            </span>
                          </div>
                          <div className={`w-full h-2 rounded-full ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-600"
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                        </div>

                        <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                          Matures: {new Date(plan.maturity_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {savingsPlans.length === 0 && (
              <Card className={`p-12 text-center ${cardBgClass}`}>
                <PiggyBank className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  No savings plans yet. Start saving for your future!
                </p>
              </Card>
            )}
          </div>
        )}

        {/* Application Status Tab */}
        {activeTab === 'status' && (
          <div>
            <h2 className={`text-xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Application Status
            </h2>

            {allApplications && allApplications.length > 0 ? (
              <div className="space-y-4">
                {allApplications.map((app) => {
                  const statusColor = 
                    app.approval_status === 'approved' ? 'text-green-500' :
                    app.approval_status === 'pending' ? 'text-yellow-500' :
                    app.approval_status === 'rejected' ? 'text-red-500' : 'text-slate-500';

                  const statusBgColor =
                    app.approval_status === 'approved' ? 'bg-green-500/10' :
                    app.approval_status === 'pending' ? 'bg-yellow-500/10' :
                    app.approval_status === 'rejected' ? 'bg-red-500/10' : 'bg-slate-500/10';

                  const typeName = 
                    app.type === 'investment' ? app.name :
                    app.type === 'mutual_fund' ? app.fund_name :
                    app.type === 'loan' ? app.loan_type :
                    app.type === 'savings_plan' ? app.plan_name : 'Application';

                  const amount =
                    app.type === 'investment' ? app.amount_invested :
                    app.type === 'mutual_fund' ? app.shares_held :
                    app.type === 'loan' ? app.principal_amount :
                    app.type === 'savings_plan' ? app.principal_amount : 0;

                  return (
                    <Card key={app.id} className={`p-4 ${cardBgClass}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className={`capitalize font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                              {app.type.replace('_', ' ')}
                            </span>
                            <Badge className={`${statusBgColor} ${statusColor}`}>
                              {app.approval_status}
                            </Badge>
                          </div>
                          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            {typeName}
                          </p>
                          <div className="mt-2 text-sm">
                            <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                              Amount: ${typeof amount === 'number' ? amount.toLocaleString() : amount}
                            </p>
                            <p className={isDark ? 'text-slate-500' : 'text-slate-500'}>
                              Submitted: {new Date(app.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          {app.rejection_reason && (
                            <p className="mt-2 text-sm text-red-500">
                              Reason: {app.rejection_reason}
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className={`p-12 text-center ${cardBgClass}`}>
                <Clock className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  No applications yet. Apply for financial products to get started!
                </p>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
