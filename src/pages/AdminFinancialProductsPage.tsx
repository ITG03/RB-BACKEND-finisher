import { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Card, InputNumber, Drawer, Divider, Row, Col, Tag, Empty, Tooltip, Spin, Alert, Tabs, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined, ClearOutlined, DollarOutlined, TrendingUpOutlined, PiggyBankOutlined, ZapOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';
import Navbar from '../components/Navbar';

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
  { value: 'mutual_fund', label: '📈 Mutual Fund', icon: TrendingUpOutlined, color: 'green' },
  { value: 'savings_plan', label: '🏦 Savings Plan', icon: PiggyBankOutlined, color: 'orange' },
  { value: 'investment', label: '⚡ Investment', icon: ZapOutlined, color: 'purple' }
];

export default function AdminFinancialProductsPage() {
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();

  const [products, setProducts] = useState<FinancialProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<FinancialProduct | null>(null);
  const [productForm] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [filterType, setFilterType] = useState<string | null>(null);
  const [detailDrawer, setDetailDrawer] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<FinancialProduct | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [calculationPreview, setCalculationPreview] = useState<CalculationPreview | null>(null);
  const [previewParams, setPreviewParams] = useState<any>({});
  const [activeProductType, setActiveProductType] = useState<'loan' | 'mutual_fund' | 'savings_plan' | 'investment'>('loan');

  useEffect(() => {
    if (token) {
      loadProducts();
    }
  }, [token, activeProductType]);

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

  const getProductIcon = (type: string) => {
    const productType = PRODUCT_TYPES.find(pt => pt.value === type);
    return productType?.icon;
  };

  const getProductColor = (type: string) => {
    const productType = PRODUCT_TYPES.find(pt => pt.value === type);
    return productType?.color || 'default';
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchText.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchText.toLowerCase());
    const matchesFilter = !filterType || p.product_type === filterType;
    return matchesSearch && matchesFilter;
  });

  const columns: any = [
    {
      title: 'Product Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: FinancialProduct) => (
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
  ];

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
    <>
      <Navbar />
      <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'} p-4 md:p-8`}>
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Financial Products Management
            </h1>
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
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
                        />
                      </Col>
                      <Col xs={24} sm={12}>
                        <Space>
                          {searchText && (
                            <Button
                              type="text"
                              icon={<ClearOutlined />}
                              onClick={() => setSearchText('')}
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
                          columns={columns}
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
    </>
  );
}
