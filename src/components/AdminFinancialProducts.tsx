import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  product_type: string;
  description?: string;
  min_amount?: number;
  max_amount?: number;
  base_rate?: number;
  duration_months?: number;
  calculation_params?: any;
}

interface CalculationParams {
  [key: string]: any;
}

const PRODUCT_TYPES = ['loan', 'mutual_fund', 'savings_plan', 'investment'];

const AdminFinancialProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedType, setSelectedType] = useState<string>('loan');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCalculation, setShowCalculation] = useState<string | null>(null);
  const [calculationResult, setCalculationResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    min_amount: '',
    max_amount: '',
    base_rate: '',
    duration_months: '',
    calculation_params: {} as CalculationParams,
  });

  useEffect(() => {
    loadProducts();
  }, [selectedType]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3001/api/admin/products/${selectedType}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const payload = {
        product_type: selectedType,
        name: formData.name,
        description: formData.description || null,
        min_amount: formData.min_amount ? parseFloat(formData.min_amount) : null,
        max_amount: formData.max_amount ? parseFloat(formData.max_amount) : null,
        base_rate: formData.base_rate ? parseFloat(formData.base_rate) : 0,
        duration_months: formData.duration_months ? parseInt(formData.duration_months) : null,
        calculation_params: formData.calculation_params,
      };

      const url = editingId
        ? `http://localhost:3001/api/admin/products/${editingId}`
        : 'http://localhost:3001/api/admin/products';
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setShowForm(false);
        setEditingId(null);
        setFormData({
          name: '',
          description: '',
          min_amount: '',
          max_amount: '',
          base_rate: '',
          duration_months: '',
          calculation_params: {},
        });
        loadProducts();
      } else {
        const err = await response.json();
        setError(err.error || 'Failed to save product');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3001/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        loadProducts();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCalculate = async (product: Product) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = formData.calculation_params;

      const response = await fetch(`http://localhost:3001/api/admin/products/calculate/${selectedType}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(params),
      });

      if (response.ok) {
        const result = await response.json();
        setCalculationResult(result);
        setShowCalculation(product.id);
      }
    } catch (err) {
      setError('Failed to calculate');
    } finally {
      setLoading(false);
    }
  };

  const renderCalculationForm = () => {
    switch (selectedType) {
      case 'loan':
        return (
          <>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Principal Amount</label>
              <input
                type="number"
                value={formData.calculation_params.principal || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, principal: parseFloat(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Loan amount"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Annual Interest Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={formData.calculation_params.annual_rate || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, annual_rate: parseFloat(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Interest rate"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Duration (months)</label>
              <input
                type="number"
                value={formData.calculation_params.months || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, months: parseInt(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Loan duration"
              />
            </div>
          </>
        );
      case 'mutual_fund':
        return (
          <>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Number of Shares</label>
              <input
                type="number"
                value={formData.calculation_params.shares || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, shares: parseFloat(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Shares"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Purchase Price per Share</label>
              <input
                type="number"
                step="0.01"
                value={formData.calculation_params.purchase_price || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, purchase_price: parseFloat(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Price per share"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Expected Annual Return (%)</label>
              <input
                type="number"
                step="0.1"
                value={formData.calculation_params.annual_return || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, annual_return: parseFloat(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Annual return (default: 8%)"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Investment Period (years)</label>
              <input
                type="number"
                value={formData.calculation_params.years || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, years: parseInt(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Years (default: 5)"
              />
            </div>
          </>
        );
      case 'savings_plan':
        return (
          <>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Principal Amount</label>
              <input
                type="number"
                step="0.01"
                value={formData.calculation_params.principal || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, principal: parseFloat(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Initial savings"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Monthly Contribution</label>
              <input
                type="number"
                step="0.01"
                value={formData.calculation_params.monthly_contribution || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, monthly_contribution: parseFloat(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Monthly contribution"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Annual Interest Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={formData.calculation_params.annual_rate || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, annual_rate: parseFloat(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Annual rate (default: 5%)"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Duration (months)</label>
              <input
                type="number"
                value={formData.calculation_params.months || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, months: parseInt(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Duration in months"
              />
            </div>
          </>
        );
      case 'investment':
        return (
          <>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Investment Amount</label>
              <input
                type="number"
                step="0.01"
                value={formData.calculation_params.principal || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, principal: parseFloat(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Amount to invest"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Expected Annual Return (%)</label>
              <input
                type="number"
                step="0.1"
                value={formData.calculation_params.expected_return_percent || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, expected_return_percent: parseFloat(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Expected return (default: 10%)"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Duration (months)</label>
              <input
                type="number"
                value={formData.calculation_params.months || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    calculation_params: { ...formData.calculation_params, months: parseInt(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Investment duration in months"
              />
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Financial Products</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({
              name: '',
              description: '',
              min_amount: '',
              max_amount: '',
              base_rate: '',
              duration_months: '',
              calculation_params: {},
            });
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus size={20} /> Create Product
        </button>
      </div>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">{error}</div>}

      {/* Product Type Selector */}
      <div className="flex gap-2 flex-wrap">
        {PRODUCT_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={`px-4 py-2 rounded-lg capitalize transition ${
              selectedType === type
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {type.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Create/Edit Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4">
            {editingId ? 'Edit' : 'Create'} {selectedType.replace('_', ' ')} Product
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder="e.g., Premium Loan, Growth Fund"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium">Base Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.base_rate}
                  onChange={(e) => setFormData({ ...formData, base_rate: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder="Interest or return rate"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Product description"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium">Min Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.min_amount}
                  onChange={(e) => setFormData({ ...formData, min_amount: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium">Max Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.max_amount}
                  onChange={(e) => setFormData({ ...formData, max_amount: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium">Duration (months)</label>
                <input
                  type="number"
                  value={formData.duration_months}
                  onChange={(e) => setFormData({ ...formData, duration_months: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-semibold mb-4">Calculation Parameters</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{renderCalculationForm()}</div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : editingId ? 'Update' : 'Create'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Products List */}
      <div className="space-y-3">
        {loading && !showForm ? (
          <p className="text-center text-gray-500">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-center text-gray-500">No products created yet</p>
        ) : (
          products.map((product) => (
            <div key={product.id} className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-lg">{product.name}</h4>
                  {product.description && <p className="text-gray-600 text-sm">{product.description}</p>}
                  <div className="flex gap-4 mt-2 text-sm text-gray-600">
                    {product.min_amount && <span>Min: ${product.min_amount.toFixed(2)}</span>}
                    {product.max_amount && <span>Max: ${product.max_amount.toFixed(2)}</span>}
                    {product.base_rate && <span>Rate: {product.base_rate}%</span>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleCalculate(product)}
                    title="Preview calculation"
                    className="p-2 hover:bg-blue-100 rounded"
                  >
                    <Eye size={18} className="text-blue-600" />
                  </button>
                  <button
                    onClick={() => {
                      setEditingId(product.id);
                      setFormData({
                        name: product.name,
                        description: product.description || '',
                        min_amount: product.min_amount?.toString() || '',
                        max_amount: product.max_amount?.toString() || '',
                        base_rate: product.base_rate?.toString() || '',
                        duration_months: product.duration_months?.toString() || '',
                        calculation_params: product.calculation_params || {},
                      });
                      setShowForm(true);
                    }}
                    className="p-2 hover:bg-yellow-100 rounded"
                  >
                    <Edit size={18} className="text-yellow-600" />
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="p-2 hover:bg-red-100 rounded"
                  >
                    <Trash2 size={18} className="text-red-600" />
                  </button>
                </div>
              </div>

              {showCalculation === product.id && calculationResult && (
                <div className="mt-4 p-4 bg-blue-50 rounded border border-blue-200">
                  <h5 className="font-semibold text-blue-900 mb-3">Calculation Preview</h5>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                    {Object.entries(calculationResult).map(([key, value]) => (
                      <div key={key} className="bg-white p-2 rounded">
                        <p className="text-gray-600">{key.replace(/_/g, ' ')}</p>
                        <p className="font-semibold">
                          {typeof value === 'number' ? value.toFixed(2) : value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setShowCalculation(null)}
                    className="mt-3 text-sm text-blue-600 hover:underline"
                  >
                    Hide
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminFinancialProducts;
