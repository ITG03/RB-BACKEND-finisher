import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Trash2, Award, FileText, DollarSign, TrendingUp, PieChart, Briefcase, PiggyBank, Edit2, Save, X, Lock, Unlock, AlertCircle } from 'lucide-react';
import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import Navbar from '../components/Navbar';

interface UserDetails {
  user: {
    id: string;
    email: string;
    full_name: string;
    is_admin: boolean;
    created_at: string;
  };
  documents: Array<{
    id: string;
    filename: string;
    file_size: number;
    file_type: string;
    uploaded_at: string;
  }>;
  transactions: Array<{
    id: string;
    transaction_type: string;
    amount: number;
    notes: string;
    created_at: string;
  }>;
  completedCourses: Array<{
    id: string;
    title: string;
    description: string;
    progress: number;
    completed_at: string;
  }>;
}

export default function AdminUserDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editFormData, setEditFormData] = useState({ full_name: '', email: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [financialData, setFinancialData] = useState<any>({
    applications: [],
    payouts: [],
    cancellations: [],
    rejections: [],
  });
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    if (id) loadUserDetails(id);
  }, [id]);

  const loadUserDetails = async (userId: string) => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/users/${userId}/details`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setUserDetails(data);
      setEditFormData({ full_name: data.user.full_name, email: data.user.email });
      
      // Load financial data
      loadFinancialData(userId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load user details';
      addToast(message, 'error');
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  };

  const loadFinancialData = async (userId: string) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch(`${API}/api/finances/transactions/${userId}`, { headers });
      const transactions = res.ok ? await res.json() : [];

      // Group transactions by type
      const grouped = {
        applications: transactions.filter((t: any) => t.transaction_type === 'application'),
        payouts: transactions.filter((t: any) => t.transaction_type === 'payout'),
        cancellations: transactions.filter((t: any) => t.transaction_type === 'cancellation'),
        rejections: transactions.filter((t: any) => t.transaction_type === 'rejection'),
      };

      setFinancialData(grouped);
    } catch (err) {
      // Financial endpoints might fail, just set empty data
      console.error('Failed to load financial data:', err);
      setFinancialData({
        applications: [],
        payouts: [],
        cancellations: [],
        rejections: [],
      });
    }
  };

  const startEditingProfile = () => {
    if (userDetails) {
      setEditFormData({ full_name: userDetails.user.full_name, email: userDetails.user.email });
      setIsEditingProfile(true);
    }
  };

  const cancelEditingProfile = () => {
    setIsEditingProfile(false);
  };

  const saveProfileChanges = async () => {
    if (!userDetails || !token) return;
    setSavingProfile(true);
    try {
      const res = await fetch(`${API}/api/users/${userDetails.user.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          full_name: editFormData.full_name,
          email: editFormData.email
        })
      });
      if (!res.ok) throw new Error(await res.text());
      
      setUserDetails({
        ...userDetails,
        user: { ...userDetails.user, full_name: editFormData.full_name, email: editFormData.email }
      });
      setIsEditingProfile(false);
      addToast('User profile updated successfully', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update profile';
      addToast(message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const promoteUserToAdmin = async () => {
    if (!userDetails || !token) return;
    if (userDetails.user.is_admin) {
      addToast('User is already an admin', 'info');
      return;
    }
    try {
      const res = await fetch(`${API}/api/users/${userDetails.user.id}/make-admin`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error(await res.text());
      
      setUserDetails({
        ...userDetails,
        user: { ...userDetails.user, is_admin: true }
      });
      addToast('User promoted to admin', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to promote user';
      addToast(message, 'error');
    }
  };

  const demoteUserFromAdmin = async () => {
    if (!userDetails || !token) return;
    if (!userDetails.user.is_admin) {
      addToast('User is not an admin', 'info');
      return;
    }
    try {
      const res = await fetch(`${API}/api/users/${userDetails.user.id}/remove-admin`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error(await res.text());
      
      setUserDetails({
        ...userDetails,
        user: { ...userDetails.user, is_admin: false }
      });
      addToast('User demoted from admin', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to demote user';
      addToast(message, 'error');
    }
  };

  const deleteUser = async () => {
    if (!userDetails || !token) return;
    if (!confirm('Are you sure you want to delete this user and all their data? This action cannot be undone.')) return;
    
    try {
      const res = await fetch(`${API}/api/users/${userDetails.user.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error(await res.text());
      
      addToast('User deleted successfully', 'success');
      navigate('/admin');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete user';
      addToast(message, 'error');
    }
  };

  const downloadDocument = async (docId: string, filename: string) => {
    try {
      const res = await fetch(`${API}/api/documents/${docId}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast('Downloaded successfully', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Download failed';
      addToast(message, 'error');
    }
  };

  const deleteDocument = async (docId: string, filename: string) => {
    if (!confirm(`Delete "${filename}"?`)) return;
    try {
      const res = await fetch(`${API}/api/documents/${docId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      if (userDetails) {
        setUserDetails({
          ...userDetails,
          documents: userDetails.documents.filter((d) => d.id !== docId),
        });
      }
      addToast('Document deleted', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Delete failed';
      addToast(message, 'error');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-brand-black' : 'bg-brand-alabaster'}`}>
        <Navbar />
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-orange"></div>
        </div>
      </div>
    );
  }

  if (!userDetails) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-brand-black' : 'bg-brand-alabaster'}`}>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className={isDark ? 'text-brand-white' : 'text-brand-prussian'}>User not found</p>
        </main>
      </div>
    );
  }

  const { user, documents, transactions, completedCourses } = userDetails;

  return (
    <div className={`min-h-screen ${isDark ? 'bg-brand-black' : 'bg-brand-alabaster'}`}>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/admin')}
          className={`flex items-center gap-2 mb-6 text-sm font-medium transition-colors ${
            isDark
              ? 'text-brand-orange hover:text-brand-white'
              : 'text-brand-orange hover:text-brand-prussian'
          }`}
        >
          <ArrowLeft size={18} />
          Back to Users
        </button>

        {/* User Profile Header */}
        <div className={`rounded-lg border p-8 mb-8 ${
          isDark
            ? 'bg-gradient-to-r from-brand-prussian/40 to-brand-prussian/20 border-brand-prussian/60'
            : 'bg-gradient-to-r from-brand-white to-brand-alabaster/50 border-brand-alabaster'
        }`}>
          <div className="flex items-start gap-6 flex-wrap">
            {/* Avatar */}
            <div className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl font-bold ${
              isDark
                ? 'bg-gradient-to-br from-brand-orange to-brand-orange/70 text-brand-black'
                : 'bg-gradient-to-br from-brand-prussian to-brand-prussian/70 text-brand-white'
            }`}>
              {getInitials(user.full_name)}
            </div>

            {/* User Info */}
            <div className="flex-1">
              {isEditingProfile ? (
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-brand-alabaster' : 'text-brand-prussian'}`}>Full Name</label>
                    <input
                      type="text"
                      value={editFormData.full_name}
                      onChange={(e) => setEditFormData({ ...editFormData, full_name: e.target.value })}
                      className={`w-full px-3 py-2 rounded-lg border ${
                        isDark
                          ? 'bg-brand-prussian border-brand-prussian/60 text-brand-white'
                          : 'bg-white border-brand-alabaster text-brand-prussian'
                      } focus:ring-2 focus:ring-brand-orange outline-none`}
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-brand-alabaster' : 'text-brand-prussian'}`}>Email</label>
                    <input
                      type="email"
                      value={editFormData.email}
                      onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                      className={`w-full px-3 py-2 rounded-lg border ${
                        isDark
                          ? 'bg-brand-prussian border-brand-prussian/60 text-brand-white'
                          : 'bg-white border-brand-alabaster text-brand-prussian'
                      } focus:ring-2 focus:ring-brand-orange outline-none`}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={saveProfileChanges}
                      disabled={savingProfile}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                        isDark
                          ? 'bg-brand-orange text-brand-black hover:bg-brand-orange/90'
                          : 'bg-brand-orange text-brand-white hover:bg-brand-orange/90'
                      } disabled:opacity-50`}
                    >
                      <Save size={16} />
                      {savingProfile ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      onClick={cancelEditingProfile}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                        isDark
                          ? 'bg-brand-prussian/60 text-brand-white hover:bg-brand-prussian'
                          : 'bg-brand-alabaster text-brand-prussian hover:bg-brand-alabaster/80'
                      }`}
                    >
                      <X size={16} />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                    {user.full_name}
                  </h1>
                  <p className={`text-sm mb-4 ${isDark ? 'text-brand-alabaster/70' : 'text-brand-prussian/70'}`}>
                    {user.email}
                  </p>
                  <div className="flex items-center gap-3 flex-wrap mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      isDark
                        ? 'bg-brand-prussian/60 text-brand-white'
                        : 'bg-brand-alabaster text-brand-prussian'
                    }`}>
                      {user.is_admin ? 'Administrator' : 'User'}
                    </span>
                    <span className={`text-xs ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
                      Joined {new Date(user.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={startEditingProfile}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        isDark
                          ? 'bg-brand-orange/20 text-brand-orange hover:bg-brand-orange/30'
                          : 'bg-brand-orange/10 text-brand-orange hover:bg-brand-orange/20'
                      }`}
                    >
                      <Edit2 size={14} />
                      Edit Profile
                    </button>
                    
                    {user.is_admin ? (
                      <button
                        onClick={demoteUserFromAdmin}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          isDark
                            ? 'bg-brand-black/40 text-brand-alabaster hover:bg-brand-black'
                            : 'bg-brand-alabaster text-brand-prussian hover:bg-brand-alabaster/80'
                        }`}
                      >
                        <Unlock size={14} />
                        Demote from Admin
                      </button>
                    ) : (
                      <button
                        onClick={promoteUserToAdmin}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          isDark
                            ? 'bg-brand-orange text-brand-black hover:bg-brand-orange/90'
                            : 'bg-brand-prussian text-brand-white hover:bg-brand-black'
                        }`}
                      >
                        <Lock size={14} />
                        Make Admin
                      </button>
                    )}
                    
                    <button
                      onClick={deleteUser}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        isDark
                          ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                          : 'bg-red-100 text-red-600 hover:bg-red-200'
                      }`}
                    >
                      <Trash2 size={14} />
                      Delete User
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Documents', value: documents.length, icon: FileText },
            { label: 'Transactions', value: transactions.length, icon: DollarSign },
            { label: 'Courses Completed', value: completedCourses.length, icon: Award },
            { label: 'Financial Transactions', value: (financialData?.applications?.length || 0) + (financialData?.payouts?.length || 0) + (financialData?.cancellations?.length || 0) + (financialData?.rejections?.length || 0), icon: TrendingUp },
          ].map((stat, idx) => {
            const IconComponent = stat.icon;
            return (
            <div
              key={idx}
              className={`rounded-lg border p-4 ${
                isDark
                  ? 'bg-brand-prussian/20 border-brand-prussian/60'
                  : 'bg-brand-white border-brand-alabaster'
              }`}
            >
              <div className="flex items-center gap-3">
                {IconComponent && (
                  <div className={`p-2.5 rounded-lg ${isDark ? 'bg-brand-orange/20' : 'bg-brand-orange/10'}`}>
                    <IconComponent className="w-5 h-5 text-brand-orange" />
                  </div>
                )}
                <div>
                  <p className={`text-xs font-medium ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
                    {stat.label}
                  </p>
                  <p className={`text-2xl font-bold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          );
          })}
        </div>

        {/* Documents Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-6 h-6 text-brand-orange" />
            <h2 className={`text-2xl font-bold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
              Documents ({documents.length})
            </h2>
          </div>

          {documents.length === 0 ? (
            <div className={`p-8 rounded-lg text-center ${
              isDark ? 'bg-brand-prussian/20 text-brand-alabaster/70' : 'bg-brand-white text-brand-prussian/70'
            }`}>
              No documents uploaded
            </div>
          ) : (
            <div className={`rounded-lg border overflow-hidden ${
              isDark
                ? 'bg-brand-prussian/20 border-brand-prussian/60'
                : 'bg-brand-white border-brand-alabaster'
            }`}>
              <table className="w-full text-sm">
                <thead className={`${isDark ? 'bg-brand-prussian' : 'bg-brand-alabaster'}`}>
                  <tr>
                    <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      Filename
                    </th>
                    <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      Type
                    </th>
                    <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      Size
                    </th>
                    <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      Uploaded
                    </th>
                    <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-brand-prussian/40' : 'divide-brand-alabaster'}`}>
                  {documents.map((doc) => (
                    <tr key={doc.id} className={isDark ? 'hover:bg-brand-prussian/40' : 'hover:bg-brand-alabaster/30'}>
                      <td className={`px-4 py-3 truncate max-w-xs ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                        {doc.filename}
                      </td>
                      <td className={`px-4 py-3 opacity-70`}>
                        {doc.file_type.split('/')[1]?.toUpperCase() || 'FILE'}
                      </td>
                      <td className={`px-4 py-3 opacity-70`}>{formatFileSize(doc.file_size)}</td>
                      <td className={`px-4 py-3 opacity-70`}>
                        {new Date(doc.uploaded_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 flex items-center gap-2">
                        <button
                          onClick={() => downloadDocument(doc.id, doc.filename)}
                          className={`p-1 rounded transition-colors ${
                            isDark ? 'text-brand-orange hover:bg-brand-orange/20' : 'text-brand-orange hover:bg-brand-orange/10'
                          }`}
                          title="Download"
                        >
                          <Download size={16} />
                        </button>
                        <button
                          onClick={() => deleteDocument(doc.id, doc.filename)}
                          className={`p-1 rounded transition-colors ${
                            isDark ? 'text-brand-red hover:bg-brand-red/20' : 'text-brand-red hover:bg-brand-red/10'
                          }`}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Transactions Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <DollarSign className="w-6 h-6 text-brand-orange" />
            <h2 className={`text-2xl font-bold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
              Transactions ({transactions.length})
            </h2>
          </div>

          {transactions.length === 0 ? (
            <div className={`p-8 rounded-lg text-center ${
              isDark ? 'bg-brand-prussian/20 text-brand-alabaster/70' : 'bg-brand-white text-brand-prussian/70'
            }`}>
              No transactions found
            </div>
          ) : (
            <div className={`rounded-lg border overflow-hidden ${
              isDark
                ? 'bg-brand-prussian/20 border-brand-prussian/60'
                : 'bg-brand-white border-brand-alabaster'
            }`}>
              <table className="w-full text-sm">
                <thead className={`${isDark ? 'bg-brand-prussian' : 'bg-brand-alabaster'}`}>
                  <tr>
                    <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      Type
                    </th>
                    <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      Amount
                    </th>
                    <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      Notes
                    </th>
                    <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-brand-prussian/40' : 'divide-brand-alabaster'}`}>
                  {transactions.map((txn) => (
                    <tr key={txn.id} className={isDark ? 'hover:bg-brand-prussian/40' : 'hover:bg-brand-alabaster/30'}>
                      <td className={`px-4 py-3 ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                        {txn.transaction_type}
                      </td>
                      <td className={`px-4 py-3 font-semibold ${txn.amount >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        ${Math.abs(txn.amount).toFixed(2)}
                      </td>
                      <td className={`px-4 py-3 opacity-70`}>{txn.notes}</td>
                      <td className={`px-4 py-3 opacity-70`}>
                        {new Date(txn.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Courses Section */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <Award className="w-6 h-6 text-brand-orange" />
            <h2 className={`text-2xl font-bold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
              Completed Courses ({completedCourses.length})
            </h2>
          </div>

          {completedCourses.length === 0 ? (
            <div className={`p-8 rounded-lg text-center ${
              isDark ? 'bg-brand-prussian/20 text-brand-alabaster/70' : 'bg-brand-white text-brand-prussian/70'
            }`}>
              No courses completed yet
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {completedCourses.map((course) => (
                <div
                  key={course.id}
                  className={`rounded-lg border p-6 ${
                    isDark
                      ? 'bg-brand-prussian/20 border-brand-prussian/60'
                      : 'bg-brand-white border-brand-alabaster'
                  }`}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <Award className="w-5 h-5 text-brand-orange flex-shrink-0 mt-0.5" />
                    <h3 className={`font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      {course.title}
                    </h3>
                  </div>
                  {course.description && (
                    <p className={`text-xs mb-3 ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
                      {course.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="w-full h-2 rounded-full bg-brand-prussian/20 overflow-hidden mr-3">
                      <div
                        className="h-full bg-gradient-to-r from-brand-orange to-brand-orange/70"
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                    <span className={`text-xs font-bold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      {course.progress}%
                    </span>
                  </div>
                  <p className={`text-xs mt-2 ${isDark ? 'text-brand-alabaster/50' : 'text-brand-prussian/50'}`}>
                    Completed {new Date(course.completed_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Financial Products Section */}
        {financialData && (
          <div className="mt-8">
            <div className="flex items-center gap-3 mb-4">
              <DollarSign className="w-6 h-6 text-brand-orange" />
              <h2 className={`text-2xl font-bold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                Financial Products
              </h2>
            </div>

            {/* Financial Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <FinancialSummaryCard
                icon={TrendingUp}
                label="Applications"
                count={financialData?.applications?.length || 0}
                total={financialData?.applications?.reduce((sum: number, txn: any) => sum + (txn.amount || 0), 0) || 0}
                isDark={isDark}
              />
              <FinancialSummaryCard
                icon={PieChart}
                label="Payouts"
                count={financialData?.payouts?.length || 0}
                total={financialData?.payouts?.reduce((sum: number, txn: any) => sum + (txn.amount || 0), 0) || 0}
                isDark={isDark}
              />
              <FinancialSummaryCard
                icon={Briefcase}
                label="Cancellations"
                count={financialData?.cancellations?.length || 0}
                total={financialData?.cancellations?.reduce((sum: number, txn: any) => sum + (txn.amount || 0), 0) || 0}
                isDark={isDark}
              />
              <FinancialSummaryCard
                icon={PiggyBank}
                label="Rejections"
                count={financialData?.rejections?.length || 0}
                total={financialData?.rejections?.reduce((sum: number, txn: any) => sum + (txn.amount || 0), 0) || 0}
                isDark={isDark}
              />
            </div>

            {/* Applications */}
            {financialData.applications?.length > 0 && (
              <FinancialProductTable
                title="Applications"
                icon={TrendingUp}
                items={financialData.applications}
                columns={['service_name', 'amount', 'status', 'created_at']}
                isDark={isDark}
              />
            )}

            {/* Payouts */}
            {financialData.payouts?.length > 0 && (
              <FinancialProductTable
                title="Payouts"
                icon={PieChart}
                items={financialData.payouts}
                columns={['service_name', 'amount', 'status', 'payout_code', 'marked_at']}
                isDark={isDark}
              />
            )}

            {/* Cancellations */}
            {financialData.cancellations?.length > 0 && (
              <FinancialProductTable
                title="Cancellations"
                icon={Briefcase}
                items={financialData.cancellations}
                columns={['service_name', 'amount', 'status', 'created_at']}
                isDark={isDark}
              />
            )}

            {/* Rejections */}
            {financialData.rejections?.length > 0 && (
              <FinancialProductTable
                title="Rejections"
                icon={PiggyBank}
                items={financialData.rejections}
                columns={['service_name', 'amount', 'status', 'notes', 'created_at']}
                isDark={isDark}
              />
            )}

            {!financialData.applications?.length && !financialData.payouts?.length &&
              !financialData.cancellations?.length && !financialData.rejections?.length && (
              <div className={`p-8 rounded-lg text-center ${
                isDark ? 'bg-brand-prussian/20 text-brand-alabaster/70' : 'bg-brand-white text-brand-prussian/70'
              }`}>
                No financial transactions
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function FinancialSummaryCard({ icon: Icon, label, count, total, isDark }: any) {
  return (
    <div className={`rounded-lg border p-4 ${
      isDark
        ? 'bg-brand-prussian/20 border-brand-prussian/60'
        : 'bg-brand-white border-brand-alabaster'
    }`}>
      <div className="flex items-start gap-3 mb-3">
        {Icon && (
          <div className={`p-2 rounded-lg ${isDark ? 'bg-brand-orange/20' : 'bg-brand-orange/10'}`}>
            <Icon className="w-4 h-4 text-brand-orange" />
          </div>
        )}
        <div>
          <p className={`text-xs font-medium ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
            {label}
          </p>
          <p className={`text-lg font-bold mt-1 ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
            ${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className={`text-xs mt-1 ${isDark ? 'text-brand-alabaster/50' : 'text-brand-prussian/50'}`}>
            {count} product{count !== 1 ? 's' : ''}
          </p>
        </div>
      </div>
    </div>
  );
}

function FinancialProductTable({ title, icon: Icon, items, columns, isDark }: any) {
  const formatValue = (col: string, value: any) => {
    if (value === null || value === undefined) return '-';
    const isAmount = col.includes('amount') || col.includes('price') || col.includes('return') || col.includes('value') || col.includes('balance') || col.includes('payment');
    const isRate = col.includes('interest_rate');
    const isDate = col.includes('date');
    
    if (isAmount && typeof value === 'number') {
      return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    if (isRate && typeof value === 'number') {
      return `${value.toFixed(2)}%`;
    }
    if (isDate && typeof value === 'string') {
      return new Date(value).toLocaleDateString();
    }
    return value;
  };

  return (
    <div className="mb-6">
      <div className="flex items-center gap-3 mb-3">
        {Icon && <Icon className="w-5 h-5 text-brand-orange" />}
        <h3 className={`font-semibold text-lg ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
          {title}
        </h3>
      </div>
      <div className={`rounded-lg border overflow-hidden ${
        isDark
          ? 'bg-brand-prussian/20 border-brand-prussian/60'
          : 'bg-brand-white border-brand-alabaster'
      }`}>
        <table className="w-full text-sm">
          <thead className={`${isDark ? 'bg-brand-prussian' : 'bg-brand-alabaster'}`}>
            <tr>
              {columns.map((col: string) => (
                <th key={col} className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                  {col
                    .split('_')
                    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                    .join(' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={`divide-y ${isDark ? 'divide-brand-prussian/40' : 'divide-brand-alabaster'}`}>
            {items.map((item: any, idx: number) => (
              <tr key={idx} className={isDark ? 'hover:bg-brand-prussian/40' : 'hover:bg-brand-alabaster/30'}>
                {columns.map((col: string) => (
                  <td key={col} className={`px-4 py-3 ${isDark ? 'text-brand-alabaster' : 'text-brand-prussian'}`}>
                    {formatValue(col, item[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
