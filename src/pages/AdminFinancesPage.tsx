import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Card, InputNumber, Drawer, Divider, Row, Col, Tag, Empty, Tooltip, Spin, Alert, Tabs } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined, ClearOutlined, DollarOutlined, LineChartOutlined, BankOutlined, ThunderboltOutlined } from '@ant-design/icons';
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

interface FinancialProduct {
  id: string;
  admin_id: string;
  product_type: 'loan' | 'mutual_fund' | 'savings_plan' | 'investment';
  name: string;
  description?: string;
  status: 'active' | 'inactive';
  min_amount: number;
  max_amount: number;
  base_rate: number;
  duration_months: number;
  calculation_params: string;
  created_at: string;
  updated_at: string;
}

interface CalculationPreview {
  product_type: string;
  result?: {
    monthly_payment?: number;
    total_interest?: number;
    maturity_date?: string;
    principal?: number;
    future_value?: number;
    total_return?: number;
    expected_return?: number;
  };
  error?: string;
}

const PRODUCT_TYPES = [
  { value: 'loan', label: '💰 Loan', icon: DollarOutlined, color: 'blue' },
  { value: 'mutual_fund', label: '📈 Mutual Fund', icon: LineChartOutlined, color: 'green' },
  { value: 'savings_plan', label: '🏦 Savings Plan', icon: BankOutlined, color: 'orange' },
  { value: 'investment', label: '⚡ Investment', icon: ThunderboltOutlined, color: 'purple' }
];

export default function AdminFinancesPage() {
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();

  // Transaction states
  const [activeTab, setActiveTab] = useState<'application' | 'payout' | 'cancellation' | 'rejection'>('application');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [payoutData, setPayoutData] = useState({ receipt_url: '', transaction_code: '', notes: '' });

  // Product states
  const [products, setProducts] = useState<FinancialProduct[]>([]);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<FinancialProduct | null>(null);
  const [productForm] = Form.useForm();
  const [productSearchText, setProductSearchText] = useState('');
  const [detailDrawer, setDetailDrawer] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<FinancialProduct | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [calculationPreview, setCalculationPreview] = useState<CalculationPreview | null>(null);
  const [previewParams, setPreviewParams] = useState<any>({});
  const [activeProductType, setActiveProductType] = useState<'loan' | 'mutual_fund' | 'savings_plan' | 'investment'>('loan');
  const [mainTab, setMainTab] = useState<'transactions' | 'products'>('transactions');

  useEffect(() => {
    if (token) {
      loadTransactions();
      loadSummary();
    }
  }, [token, activeTab]);

  useEffect(() => {
    if (token && mainTab === 'products') {
      loadProducts();
    }
  }, [token, activeProductType, mainTab]);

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

  // Product Management Functions
  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/admin/products/${activeProductType}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } else {
        addToast('Failed to load products', 'error');
      }
    } catch (err) {
      addToast('Error loading products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    productForm.resetFields();
    setCalculationPreview(null);
    setPreviewParams({});
    setProductModalOpen(true);
  };

  const handleEditProduct = (product: FinancialProduct) => {
    setEditingProduct(product);
    const params = product.calculation_params ? JSON.parse(product.calculation_params) : {};
    productForm.setFieldsValue({
      name: product.name,
      description: product.description,
      status: product.status,
      min_amount: product.min_amount,
      max_amount: product.max_amount,
      base_rate: product.base_rate,
      duration_months: product.duration_months,
      ...params
    });
    setPreviewParams(params);
    setProductModalOpen(true);
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(`${API}/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        addToast('Product deleted successfully', 'success');
        loadProducts();
      } else {
        addToast('Failed to delete product', 'error');
      }
    } catch (err) {
      addToast('Error deleting product', 'error');
    }
  };

  const handleSaveProduct = async (values: any) => {
    try {
      const calcParams: any = { ...values };
      delete calcParams.name;
      delete calcParams.description;
      delete calcParams.status;
      delete calcParams.min_amount;
      delete calcParams.max_amount;
      delete calcParams.base_rate;
      delete calcParams.duration_months;

      const payload = {
        product_type: activeProductType,
        name: values.name,
        description: values.description,
        status: values.status || 'active',
        min_amount: values.min_amount || 0,
        max_amount: values.max_amount || 1000000,
        base_rate: values.base_rate || 0,
        duration_months: values.duration_months || 12,
        calculation_params: Object.keys(calcParams).length > 0 ? calcParams : {}
      };

      const url = editingProduct
        ? `${API}/api/admin/products/${editingProduct.id}`
        : `${API}/api/admin/products`;
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        addToast(editingProduct ? 'Product updated successfully' : 'Product created successfully', 'success');
        setProductModalOpen(false);
        productForm.resetFields();
        loadProducts();
      } else {
        const error = await res.json();
        addToast(error.message || 'Failed to save product', 'error');
      }
    } catch (err) {
      addToast('Error saving product', 'error');
    }
  };

  const handlePreviewCalculation = async () => {
    const formValues = productForm.getFieldsValue();
    setPreviewLoading(true);
    try {
      const calcPayload: any = { ...formValues };
      delete calcPayload.name;
      delete calcPayload.description;
      delete calcPayload.status;

      const res = await fetch(`${API}/api/admin/products/calculate/${activeProductType}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(calcPayload)
      });

      if (res.ok) {
        const data = await res.json();
        setCalculationPreview(data);
      } else {
        addToast('Failed to calculate preview', 'error');
      }
    } catch (err) {
      addToast('Error calculating preview', 'error');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleShowDetails = (product: FinancialProduct) => {
    setSelectedProduct(product);
    const params = product.calculation_params ? JSON.parse(product.calculation_params) : {};
    setPreviewParams(params);
    setDetailDrawer(true);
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

  const getProductColor = (type: string) => {
    const productType = PRODUCT_TYPES.find(pt => pt.value === type);
    return productType?.color || 'default';
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(productSearchText.toLowerCase()) ||
      p.description?.toLowerCase().includes(productSearchText.toLowerCase());
    return matchesSearch;
  });

  const renderProductForm = () => {
    const commonFields = (
      <>
        <Form.Item label="Product Name" name="name" rules={[{ required: true, message: 'Product name is required' }]}>
          <Input placeholder="e.g., Premium Business Loan" />
        </Form.Item>
        <Form.Item label="Description" name="description">
          <Input.TextArea placeholder="Describe this financial product..." rows={3} />
        </Form.Item>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item label="Status" name="status" initialValue="active">
              <Select options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' }
              ]} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Base Rate (%)" name="base_rate" initialValue={10}>
              <InputNumber min={0} max={100} step={0.1} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item label="Min Amount" name="min_amount" initialValue={0}>
              <InputNumber min={0} step={1000} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Max Amount" name="max_amount" initialValue={1000000}>
              <InputNumber min={0} step={1000} />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="Duration (Months)" name="duration_months" initialValue={12}>
          <InputNumber min={1} max={360} />
        </Form.Item>
      </>
    );

    switch (activeProductType) {
      case 'loan':
        return (
          <>
            {commonFields}
            <Divider />
            <Form.Item label="Interest Type" name="interest_type" initialValue="fixed">
              <Select options={[
                { value: 'fixed', label: 'Fixed Interest' },
                { value: 'floating', label: 'Floating Interest' }
              ]} />
            </Form.Item>
            <Form.Item label="Processing Fee (%)" name="processing_fee" initialValue={2}>
              <InputNumber min={0} max={10} step={0.1} />
            </Form.Item>
          </>
        );
      case 'mutual_fund':
        return (
          <>
            {commonFields}
            <Divider />
            <Form.Item label="Fund Manager" name="fund_manager">
              <Input placeholder="Company or individual managing the fund" />
            </Form.Item>
            <Form.Item label="Annual Return (%)" name="annual_return" initialValue={12}>
              <InputNumber min={0} max={100} step={0.1} />
            </Form.Item>
            <Form.Item label="Expense Ratio (%)" name="expense_ratio" initialValue={1.5}>
              <InputNumber min={0} max={10} step={0.1} />
            </Form.Item>
          </>
        );
      case 'savings_plan':
        return (
          <>
            {commonFields}
            <Divider />
            <Form.Item label="Compounding Frequency" name="compounding_frequency" initialValue="monthly">
              <Select options={[
                { value: 'daily', label: 'Daily' },
                { value: 'monthly', label: 'Monthly' },
                { value: 'quarterly', label: 'Quarterly' },
                { value: 'annual', label: 'Annual' }
              ]} />
            </Form.Item>
            <Form.Item label="Monthly Contribution" name="monthly_contribution" initialValue={100}>
              <InputNumber min={0} step={10} />
            </Form.Item>
            <Form.Item label="Bonus Rate (%)" name="bonus_rate" initialValue={0.5}>
              <InputNumber min={0} max={10} step={0.1} />
            </Form.Item>
          </>
        );
      case 'investment':
        return (
          <>
            {commonFields}
            <Divider />
            <Form.Item label="Investment Type" name="investment_type" initialValue="equity">
              <Select options={[
                { value: 'equity', label: 'Equity' },
                { value: 'debt', label: 'Debt' },
                { value: 'commodity', label: 'Commodity' },
                { value: 'mixed', label: 'Mixed Portfolio' }
              ]} />
            </Form.Item>
            <Form.Item label="Expected Annual Return (%)" name="expected_annual_return" initialValue={15}>
              <InputNumber min={0} max={200} step={0.1} />
            </Form.Item>
            <Form.Item label="Risk Level" name="risk_level" initialValue="medium">
              <Select options={[
                { value: 'low', label: 'Low Risk' },
                { value: 'medium', label: 'Medium Risk' },
                { value: 'high', label: 'High Risk' }
              ]} />
            </Form.Item>
          </>
        );
      default:
        return commonFields;
    }
  };

  const renderCalculationPreview = () => {
    if (!calculationPreview) return null;

    if (calculationPreview.error) {
      return (
        <Alert
          message="Calculation Error"
          description={calculationPreview.error}
          type="error"
          showIcon
          style={{ marginTop: '16px' }}
        />
      );
    }

    const result = calculationPreview.result || {};
    let previewContent = null;

    switch (activeProductType) {
      case 'loan':
        previewContent = (
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Monthly Payment:</span>
              <span className="font-bold">${(result.monthly_payment || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Interest:</span>
              <span className="font-bold">${(result.total_interest || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span>Maturity Date:</span>
              <span className="font-bold">{result.maturity_date || 'N/A'}</span>
            </div>
          </div>
        );
        break;
      case 'mutual_fund':
        previewContent = (
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Investment Amount:</span>
              <span className="font-bold">${(result.principal || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span>Future Value:</span>
              <span className="font-bold">${(result.future_value || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span>Expected Return:</span>
              <span className="font-bold text-green-600">${(result.total_return || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        );
        break;
      case 'savings_plan':
        previewContent = (
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Future Value:</span>
              <span className="font-bold">${(result.future_value || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Principal:</span>
              <span className="font-bold">${(result.principal || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Interest Earned:</span>
              <span className="font-bold text-green-600">${(result.total_return || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        );
        break;
      case 'investment':
        previewContent = (
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Initial Investment:</span>
              <span className="font-bold">${(result.principal || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span>Future Value:</span>
              <span className="font-bold">${(result.future_value || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span>Expected Return:</span>
              <span className="font-bold text-green-600">${(result.expected_return || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        );
        break;
    }

    return (
      <Card title="📊 Calculation Preview" style={{ marginTop: '16px' }} size="small">
        {previewContent}
      </Card>
    );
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
            Manage financial transactions, payouts, repayments, and financial products
          </p>
        </div>

        {/* Main Tabs */}
        <Tabs
          activeKey={mainTab}
          onChange={(key) => setMainTab(key as 'transactions' | 'products')}
          items={[
            {
              key: 'transactions',
              label: 'Transactions',
              children: (
                <div>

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
              )
            },
            {
              key: 'products',
              label: 'Financial Products',
              children: (
                <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
                  <div className="max-w-7xl mx-auto">
                    <div className="flex justify-between items-center mb-8">
                      <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        Financial Products Management
                      </h2>
                      <Button type="primary" icon={<PlusOutlined />} onClick={handleAddProduct}>
                        Create Product
                      </Button>
                    </div>

                    <Tabs
                      activeKey={activeProductType}
                      onChange={(key) => setActiveProductType(key as 'loan' | 'mutual_fund' | 'savings_plan' | 'investment')}
                      items={PRODUCT_TYPES.map(pt => ({
                        key: pt.value,
                        label: pt.label,
                        children: (
                          <div className="space-y-4">
                            <Space direction="vertical" style={{ width: '100%' }}>
                              <Row gutter={16}>
                                <Col xs={24} sm={12}>
                                  <Input
                                    placeholder="Search products..."
                                    prefix={<SearchOutlined />}
                                    value={productSearchText}
                                    onChange={(e) => setProductSearchText(e.target.value)}
                                  />
                                </Col>
                                <Col xs={24} sm={12}>
                                  <Space>
                                    {productSearchText && (
                                      <Button
                                        type="text"
                                        icon={<ClearOutlined />}
                                        onClick={() => setProductSearchText('')}
                                      >
                                        Clear
                                      </Button>
                                    )}
                                  </Space>
                                </Col>
                              </Row>

                              <Spin spinning={loading}>
                                {filteredProducts.length === 0 ? (
                                  <Empty
                                    description="No products found"
                                    style={{ marginTop: '50px' }}
                                  />
                                ) : (
                                  <Table
                                    columns={[
                                      {
                                        title: 'Product Name',
                                        dataIndex: 'name',
                                        key: 'name',
                                        render: (text: string) => (
                                          <div className="font-semibold">{text}</div>
                                        )
                                      },
                                      {
                                        title: 'Amount Range',
                                        key: 'amount_range',
                                        render: (_, record: FinancialProduct) => (
                                          <div className="text-sm">
                                            ${(record.min_amount || 0).toLocaleString()} - ${(record.max_amount || 0).toLocaleString()}
                                          </div>
                                        )
                                      },
                                      {
                                        title: 'Rate',
                                        dataIndex: 'base_rate',
                                        key: 'base_rate',
                                        render: (rate: number) => <span>{(rate * 100).toFixed(2)}%</span>
                                      },
                                      {
                                        title: 'Duration',
                                        dataIndex: 'duration_months',
                                        key: 'duration_months',
                                        render: (months: number) => <span>{months} months</span>
                                      },
                                      {
                                        title: 'Status',
                                        dataIndex: 'status',
                                        key: 'status',
                                        render: (status: string) => (
                                          <Tag color={status === 'active' ? 'green' : 'red'}>
                                            {status}
                                          </Tag>
                                        )
                                      },
                                      {
                                        title: 'Actions',
                                        key: 'actions',
                                        render: (_, record: FinancialProduct) => (
                                          <Space>
                                            <Tooltip title="View Details">
                                              <Button
                                                type="text"
                                                size="small"
                                                icon={<EyeOutlined />}
                                                onClick={() => handleShowDetails(record)}
                                              />
                                            </Tooltip>
                                            <Tooltip title="Edit">
                                              <Button
                                                type="text"
                                                size="small"
                                                icon={<EditOutlined />}
                                                onClick={() => handleEditProduct(record)}
                                              />
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                              <Button
                                                type="text"
                                                danger
                                                size="small"
                                                icon={<DeleteOutlined />}
                                                onClick={() => {
                                                  Modal.confirm({
                                                    title: 'Delete Product',
                                                    content: 'Are you sure you want to delete this product?',
                                                    okText: 'Delete',
                                                    okType: 'danger',
                                                    onOk: () => handleDeleteProduct(record.id)
                                                  });
                                                }}
                                              />
                                            </Tooltip>
                                          </Space>
                                        )
                                      }
                                    ]}
                                    dataSource={filteredProducts}
                                    rowKey="id"
                                    pagination={{ pageSize: 10 }}
                                    scroll={{ x: true }}
                                  />
                                )}
                              </Spin>
                            </Space>
                          </div>
                        )
                      }))}
                    />
                  </div>
                </div>
              )
            }
          ]}
        />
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

      {/* Product Modal */}
      <Modal
        title={editingProduct ? `Edit ${activeProductType.replace('_', ' ')}` : `Create New ${activeProductType.replace('_', ' ')}`}
        open={productModalOpen}
        onOk={() => productForm.submit()}
        onCancel={() => {
          setProductModalOpen(false);
          productForm.resetFields();
          setCalculationPreview(null);
        }}
        width={800}
      >
        <Form
          form={productForm}
          layout="vertical"
          onFinish={handleSaveProduct}
        >
          {renderProductForm()}

          <Divider />

          <div className="flex gap-2 mb-4">
            <Button onClick={handlePreviewCalculation} loading={previewLoading}>
              Preview Calculations
            </Button>
          </div>

          {renderCalculationPreview()}
        </Form>
      </Modal>

      {/* Product Details Drawer */}
      <Drawer
        title={selectedProduct?.name}
        placement="right"
        onClose={() => setDetailDrawer(false)}
        open={detailDrawer}
        width={500}
      >
        {selectedProduct && (
          <div className="space-y-4">
            <Card size="small" title="Product Information">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Type:</span>
                  <Tag color={getProductColor(selectedProduct.product_type)}>
                    {selectedProduct.product_type.replace('_', ' ')}
                  </Tag>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <Tag color={selectedProduct.status === 'active' ? 'green' : 'red'}>
                    {selectedProduct.status}
                  </Tag>
                </div>
                <div><strong>Description:</strong></div>
                <div className="text-sm">{selectedProduct.description || 'N/A'}</div>
              </div>
            </Card>

            <Card size="small" title="Financial Terms">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Min Amount:</span>
                  <span>${(selectedProduct.min_amount || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Max Amount:</span>
                  <span>${(selectedProduct.max_amount || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Base Rate:</span>
                  <span>{(selectedProduct.base_rate * 100).toFixed(2)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span>{selectedProduct.duration_months} months</span>
                </div>
              </div>
            </Card>

            {previewParams && Object.keys(previewParams).length > 0 && (
              <Card size="small" title="Additional Parameters">
                <div className="space-y-2">
                  {Object.entries(previewParams).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span>{key.replace(/_/g, ' ')}:</span>
                      <span className="font-mono">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <Card size="small" title="Timestamps">
              <div className="space-y-2 text-xs text-gray-500">
                <div>Created: {new Date(selectedProduct.created_at).toLocaleString()}</div>
                <div>Updated: {new Date(selectedProduct.updated_at).toLocaleString()}</div>
              </div>
            </Card>
          </div>
        )}
      </Drawer>
    </div>
  );
}
