import { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Card, Tabs, Upload, Popconfirm, Tag, Empty, Image, Progress, Badge, Tooltip, Drawer, Divider, Row, Col, Checkbox } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined, BookOutlined, FileOutlined, ArrowUpOutlined, CopyOutlined, EyeOutlined, SearchOutlined, LinkOutlined, ClearOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';
import Navbar from '../components/Navbar';

interface Course {
  id: string;
  title: string;
  description?: string;
  category?: string;
  thumbnail_url?: string;
  created_at: string;
}

interface Material {
  id: string;
  course_id: string;
  type: string;
  title: string;
  content?: string;
  file_url?: string;
  order_index: number;
}

export default function AdminLearningPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [courseSearchText, setCourseSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [courseDetailDrawer, setCourseDetailDrawer] = useState(false);
  const [courseDetailRecord, setCourseDetailRecord] = useState<Course | null>(null);
  const [materialSearchText, setMaterialSearchText] = useState('');
  const [materialTypeFilter, setMaterialTypeFilter] = useState<string | null>(null);
  const [selectedMaterialIds, setSelectedMaterialIds] = useState<string[]>([]);
  const [courseForm] = Form.useForm();
  const [materialForm] = Form.useForm();
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/learning/courses`);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setCourses(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load courses';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMaterials = async (courseId: string) => {
    try {
      const res = await fetch(`${API}/api/learning/courses/${courseId}`);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setMaterials(data.materials || []);
      setSelectedCourse(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load materials';
      addToast(message, 'error');
    }
  };

  const handleCreateCourse = async (values: any) => {
    try {
      const res = await fetch(`${API}/api/learning/courses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error(await res.text());
      addToast('Course created successfully!', 'success');
      setCourseModalOpen(false);
      courseForm.resetFields();
      loadCourses();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create course';
      addToast(message, 'error');
    }
  };

  const handleUpdateCourse = async (values: any) => {
    if (!editingCourse) return;
    try {
      const res = await fetch(`${API}/api/learning/courses/${editingCourse.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error(await res.text());
      addToast('Course updated!', 'success');
      setCourseModalOpen(false);
      courseForm.resetFields();
      setEditingCourse(null);
      loadCourses();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update course';
      addToast(message, 'error');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    try {
      const res = await fetch(`${API}/api/learning/courses/${courseId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      addToast('Course deleted successfully!', 'success');
      loadCourses();
      setSelectedCourse(null);
      setMaterials([]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete course';
      addToast(message, 'error');
    }
  };

  const handleDuplicateCourse = async (course: Course) => {
    try {
      const duplicatedCourse = {
        ...course,
        title: `${course.title} (Copy)`,
      };
      delete (duplicatedCourse as any).id;
      delete (duplicatedCourse as any).created_at;

      const res = await fetch(`${API}/api/learning/courses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(duplicatedCourse),
      });
      if (!res.ok) throw new Error(await res.text());
      addToast('Course duplicated successfully!', 'success');
      loadCourses();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to duplicate course';
      addToast(message, 'error');
    }
  };

  const showCourseDetails = (course: Course) => {
    setCourseDetailRecord(course);
    setCourseDetailDrawer(true);
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(courseSearchText.toLowerCase()) ||
                         (course.description?.toLowerCase().includes(courseSearchText.toLowerCase()) || false);
    const matchesCategory = !categoryFilter || course.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleThumbnailUpload = async (file: File) => {
    setUploadingThumbnail(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${API}/api/learning/upload-thumbnail`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      courseForm.setFieldsValue({ thumbnail_url: data.url });
      addToast('Thumbnail uploaded!', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      addToast(message, 'error');
    } finally {
      setUploadingThumbnail(false);
    }
    return false; // Prevent default upload
  };

  const handleAddMaterial = async (values: any) => {
    if (!selectedCourse) return;
    try {
      const res = await fetch(`${API}/api/learning/courses/${selectedCourse.id}/materials`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error(await res.text());
      addToast('Material added!', 'success');
      setMaterialModalOpen(false);
      materialForm.resetFields();
      loadMaterials(selectedCourse.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add material';
      addToast(message, 'error');
    }
  };

  const handleUpdateMaterial = async (values: any) => {
    if (!editingMaterial) return;
    try {
      const res = await fetch(`${API}/api/learning/materials/${editingMaterial.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error(await res.text());
      addToast('Material updated!', 'success');
      setMaterialModalOpen(false);
      materialForm.resetFields();
      setEditingMaterial(null);
      if (selectedCourse) loadMaterials(selectedCourse.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update material';
      addToast(message, 'error');
    }
  };

  const handleDeleteMaterial = async (materialId: string) => {
    try {
      const res = await fetch(`${API}/api/learning/materials/${materialId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      addToast('Material deleted!', 'success');
      if (selectedCourse) loadMaterials(selectedCourse.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete material';
      addToast(message, 'error');
    }
  };

  const handleReorderMaterial = async (materialId: string, direction: 'up' | 'down') => {
    if (!selectedCourse) return;
    const courseMaterials = materials.filter(m => m.course_id === selectedCourse.id).sort((a, b) => a.order_index - b.order_index);
    const index = courseMaterials.findIndex(m => m.id === materialId);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === courseMaterials.length - 1)) {
      addToast('Cannot move material further', 'info');
      return;
    }
    const otherIndex = direction === 'up' ? index - 1 : index + 1;
    const material = courseMaterials[index];
    const otherMaterial = courseMaterials[otherIndex];
    try {
      await Promise.all([
        fetch(`${API}/api/learning/materials/${material.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ ...material, order_index: otherMaterial.order_index }),
        }),
        fetch(`${API}/api/learning/materials/${otherMaterial.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ ...otherMaterial, order_index: material.order_index }),
        }),
      ]);
      addToast(`Material moved ${direction === 'up' ? 'up' : 'down'}!`, 'success');
      loadMaterials(selectedCourse.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reorder material';
      addToast(message, 'error');
    }
  };

  const handleBulkDeleteMaterials = async () => {
    try {
      await Promise.all(selectedMaterialIds.map(id =>
        fetch(`${API}/api/learning/materials/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        })
      ));
      addToast(`${selectedMaterialIds.length} material(s) deleted!`, 'success');
      setSelectedMaterialIds([]);
      if (selectedCourse) loadMaterials(selectedCourse.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete materials';
      addToast(message, 'error');
    }
  };

  const filteredMaterials = materials
    .filter(m => selectedCourse && m.course_id === selectedCourse.id)
    .filter(m => materialSearchText === '' || m.title.toLowerCase().includes(materialSearchText.toLowerCase()))
    .filter(m => materialTypeFilter === null || m.type === materialTypeFilter)
    .sort((a, b) => a.order_index - b.order_index);

  const coursesColumns: any = [
    {
      title: 'Course Title',
      dataIndex: 'title',
      key: 'title',
      width: 250,
      sorter: (a: Course, b: Course) => a.title.localeCompare(b.title),
      render: (text: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <LinkOutlined style={{ color: '#1890ff' }} />
          <span style={{ fontWeight: 600 }}>{text}</span>
        </div>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 150,
      filters: Array.from(new Set(courses.map(c => c.category)))
        .filter(cat => cat !== null && cat !== undefined)
        .map(cat => ({
          text: cat || 'Uncategorized',
          value: cat as any,
        })),
      onFilter: (value: any, record: any) => (record as Course).category === value,
      render: (category: string) => {
        const categoryColors: { [key: string]: string } = {
          'Business': '#1890ff',
          'Technology': '#52c41a',
          'Finance': '#faad14',
          'Marketing': '#eb2f96',
          'HR': '#722ed1',
        };
        return category ? (
          <Tag color={categoryColors[category] || '#d9d9d9'} style={{ cursor: 'pointer' }}>
            {category}
          </Tag>
        ) : (
          <Tag>Uncategorized</Tag>
        );
      },
    },
    {
      title: 'Materials',
      key: 'materials_count',
      width: 120,
      align: 'center' as const,
      render: (_: any, record: Course) => {
        const count = materials.filter(m => m.course_id === record.id).length;
        return (
          <Tooltip title={`${count} material${count !== 1 ? 's' : ''}`}>
            <Badge count={count} style={{ backgroundColor: '#faad14', color: '#000' }} />
          </Tooltip>
        );
      },
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 130,
      sorter: (a: Course, b: Course) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      render: (date: string) => (
        <Tooltip title={new Date(date).toLocaleString()}>
          <span>{new Date(date).toLocaleDateString()}</span>
        </Tooltip>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 350,
      align: 'center' as const,
      render: (_: any, record: Course) => (
        <Space size="small" style={{ display: 'flex', justifyContent: 'center' }}>
          <Tooltip title="View Details">
            <Button
              type="primary"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => showCourseDetails(record)}
              style={{ borderRadius: 4 }}
            />
          </Tooltip>
          <Tooltip title="Manage Materials">
            <Button
              type="default"
              size="small"
              onClick={() => loadMaterials(record.id)}
              style={{ borderRadius: 4 }}
            >
              Manage
            </Button>
          </Tooltip>
          <Tooltip title="Edit Course">
            <Button
              size="small"
              onClick={() => {
                setEditingCourse(record);
                courseForm.setFieldsValue(record);
                setCourseModalOpen(true);
              }}
              icon={<EditOutlined />}
              style={{ borderRadius: 4 }}
            />
          </Tooltip>
          <Tooltip title="Duplicate Course">
            <Button
              size="small"
              icon={<CopyOutlined />}
              onClick={() => handleDuplicateCourse(record)}
              style={{ borderRadius: 4 }}
            />
          </Tooltip>
          <Popconfirm
            title="Delete this course?"
            description="This action cannot be undone. Associated materials will also be deleted."
            onConfirm={() => handleDeleteCourse(record.id)}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Delete Course">
              <Button size="small" danger icon={<DeleteOutlined />} style={{ borderRadius: 4 }} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const materialsColumns: any = [
    {
      title: 'Select',
      key: 'select',
      width: 60,
      render: (_: any, record: Material) => (
        <Checkbox
          checked={selectedMaterialIds.includes(record.id)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedMaterialIds([...selectedMaterialIds, record.id]);
            } else {
              setSelectedMaterialIds(selectedMaterialIds.filter(id => id !== record.id));
            }
          }}
        />
      ),
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      width: 250,
      render: (text: string) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      filters: Array.from(new Set(materials.map(m => m.type))).map(type => ({
        text: type,
        value: type,
      })),
      onFilter: (value: any, record: any) => record.type === value,
      render: (type: string) => {
        const typeColors: { [key: string]: string } = {
          'Note': 'blue',
          'Brochure': 'cyan',
          'Pamphlet': 'green',
          'Video': 'red',
          'Diagram': 'purple',
          'Image': 'orange',
          'PDF': 'magenta',
        };
        return <Tag color={typeColors[type] || 'default'}>{type}</Tag>;
      },
    },
    {
      title: 'Order',
      dataIndex: 'order_index',
      key: 'order_index',
      width: 100,
      sorter: (a: Material, b: Material) => a.order_index - b.order_index,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 220,
      render: (_: any, record: Material) => {
        const courseMaterials = filteredMaterials;
        const currentIndex = courseMaterials.findIndex(m => m.id === record.id);
        const canMoveUp = currentIndex > 0;
        const canMoveDown = currentIndex < courseMaterials.length - 1;
        return (
          <Space size="small">
            <Tooltip title="Move up">
              <Button
                size="small"
                icon={<ArrowUpOutlined />}
                disabled={!canMoveUp}
                onClick={() => handleReorderMaterial(record.id, 'up')}
              />
            </Tooltip>
            <Tooltip title="Move down">
              <Button
                size="small"
                icon={<ArrowDownOutlined />}
                disabled={!canMoveDown}
                onClick={() => handleReorderMaterial(record.id, 'down')}
              />
            </Tooltip>
            <Tooltip title="Edit">
              <Button
                size="small"
                icon={<EditOutlined />}
                onClick={() => {
                  setEditingMaterial(record);
                  materialForm.setFieldsValue(record);
                  setMaterialModalOpen(true);
                }}
              />
            </Tooltip>
            <Popconfirm
              title="Delete material?"
              onConfirm={() => handleDeleteMaterial(record.id)}
            >
              <Tooltip title="Delete">
                <Button size="small" danger icon={<DeleteOutlined />} />
              </Tooltip>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  const getDashboardStats = () => {
    const avgMaterialsPerCourse = courses.length > 0 ? Math.round(materials.length / courses.length) : 0;
    
    return {
      totalCourses: courses.length,
      totalMaterials: materials.length,
      avgMaterialsPerCourse
    };
  };

  const getCategoryStats = () => {
    const stats: { [key: string]: number } = {};
    courses.forEach(course => {
      const category = course.category || 'Other';
      stats[category] = (stats[category] || 0) + 1;
    });
    return stats;
  };

  const getMaterialTypeStats = () => {
    const stats: { [key: string]: number } = {};
    materials.forEach(material => {
      const type = material.type || 'Other';
      stats[type] = (stats[type] || 0) + 1;
    });
    return stats;
  };

  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-brand-black text-brand-white' : 'bg-brand-alabaster text-brand-prussian'}`}>
      <Navbar />
      
      <div className="max-w-7xl mx-auto p-6 lg:p-12">
        {/* Modern Header */}
        <div className="mb-10">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h1 className={`text-4xl font-extrabold tracking-tight ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                📚 Learning Management System
              </h1>
              <p className={`text-lg mt-2 ${isDark ? 'text-brand-alabaster/70' : 'text-brand-prussian/70'}`}>
                Create courses, manage materials, and track student engagement
              </p>
            </div>
          </div>

          {/* Dashboard Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card 
              className={`transition-all duration-300 hover:shadow-lg border-0 ${isDark ? 'bg-gradient-to-br from-blue-900/30 to-blue-900/10' : 'bg-gradient-to-br from-blue-50 to-blue-100'}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-semibold opacity-75`}>Total Courses</p>
                  <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                    {getDashboardStats().totalCourses}
                  </p>
                </div>
                <BookOutlined className={`text-4xl opacity-20 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
              </div>
            </Card>

            <Card 
              className={`transition-all duration-300 hover:shadow-lg border-0 ${isDark ? 'bg-gradient-to-br from-orange-900/30 to-orange-900/10' : 'bg-gradient-to-br from-orange-50 to-orange-100'}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-semibold opacity-75`}>Total Materials</p>
                  <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                    {getDashboardStats().totalMaterials}
                  </p>
                </div>
                <FileOutlined className={`text-4xl opacity-20 ${isDark ? 'text-orange-400' : 'text-orange-600'}`} />
              </div>
            </Card>

            <Card 
              className={`transition-all duration-300 hover:shadow-lg border-0 ${isDark ? 'bg-gradient-to-br from-green-900/30 to-green-900/10' : 'bg-gradient-to-br from-green-50 to-green-100'}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-semibold opacity-75`}>Avg per Course</p>
                  <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                    {getDashboardStats().avgMaterialsPerCourse}
                  </p>
                </div>
                <ArrowUpOutlined className={`text-4xl opacity-20 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
              </div>
            </Card>

            {selectedCourse && (
              <Card 
                className={`transition-all duration-300 hover:shadow-lg border-0 ${isDark ? 'bg-gradient-to-br from-green-900/30 to-green-900/10' : 'bg-gradient-to-br from-green-50 to-green-100'}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm font-semibold opacity-75`}>Avg per Course</p>
                    <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                      {getDashboardStats().avgMaterialsPerCourse}
                    </p>
                  </div>
                  <ArrowUpOutlined className={`text-4xl opacity-20 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Analytics Section */}
        {Object.keys(getCategoryStats()).length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card 
              title=" Courses by Category" 
              className={`${isDark ? 'bg-brand-prussian/40 border-brand-prussian' : 'bg-brand-white border-brand-alabaster shadow-sm'}`}
              bordered={false}
            >
              <div className="space-y-4">
                {Object.entries(getCategoryStats()).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="font-medium">{category}</span>
                    <div className="flex items-center gap-3">
                      <Progress 
                        type="circle" 
                        percent={Math.round((count / courses.length) * 100)} 
                        width={40}
                        strokeColor={category === 'Beginner' ? '#52c41a' : category === 'Advanced' ? '#ff4d4f' : '#faad14'}
                      />
                      <span className={`font-semibold ${isDark ? 'text-brand-orange' : 'text-brand-orange'}`}>{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card 
              title="📁 Materials by Type" 
              className={`${isDark ? 'bg-brand-prussian/40 border-brand-prussian' : 'bg-brand-white border-brand-alabaster shadow-sm'}`}
              bordered={false}
            >
              <div className="space-y-4">
                {Object.entries(getMaterialTypeStats()).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between">
                    <span className="font-medium">{type}</span>
                    <div className="flex items-center gap-3">
                      <Progress 
                        type="circle" 
                        percent={Math.round((count / materials.length) * 100)} 
                        width={40}
                        strokeColor={type === 'Video' ? '#1890ff' : type === 'PDF' ? '#eb2f96' : '#faad14'}
                      />
                      <span className={`font-semibold ${isDark ? 'text-brand-orange' : 'text-brand-orange'}`}>{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Tabs for Management */}
        <Tabs
          defaultActiveKey="courses"
          size="large"
          className={`${isDark ? 'dark-tabs' : ''}`}
          items={[
            {
              key: 'courses',
              label: (
                <span className="text-base font-semibold">
                  📖 All Courses
                </span>
              ),
              children: (
                <div>
                  <div className="mb-8 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                    <div>
                      <h2 className={`text-2xl font-bold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Manage Courses</h2>
                      <p className={`text-sm mt-1 ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
                        Showing <span className="font-bold text-brand-orange">{filteredCourses.length}</span> of <span className="font-bold">{courses.length}</span> {courses.length === 1 ? 'course' : 'courses'}
                      </p>
                    </div>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => {
                        setEditingCourse(null);
                        courseForm.resetFields();
                        setCourseModalOpen(true);
                      }}
                      style={{ backgroundColor: '#fca311', borderColor: '#fca311', color: '#000' }}
                      size="large"
                      className="font-semibold shadow-lg hover:shadow-xl"
                    >
                       Create New Course
                    </Button>
                  </div>

                  {/* Search and Filter Controls */}
                  <div className={`mb-6 p-4 rounded-lg ${isDark ? 'bg-brand-prussian/30' : 'bg-blue-50'}`}>
                    <Row gutter={16} align="middle">
                      <Col xs={24} sm={12} md={8}>
                        <Input
                          placeholder="Search by title or description..."
                          prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                          value={courseSearchText}
                          onChange={(e) => setCourseSearchText(e.target.value)}
                          allowClear
                          style={{ borderRadius: 4 }}
                        />
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                        <Select
                          placeholder="Filter by category"
                          style={{ width: '100%', borderRadius: 4 }}
                          value={categoryFilter}
                          onChange={(value) => setCategoryFilter(value)}
                          allowClear
                          options={[
                            ...Array.from(new Set(courses.map(c => c.category)))
                              .map(cat => ({
                                label: cat || 'Uncategorized',
                                value: cat,
                              }))
                          ]}
                        />
                      </Col>
                      <Col xs={24} sm={24} md={8}>
                        {(courseSearchText || categoryFilter) && (
                          <Button
                            type="dashed"
                            icon={<ClearOutlined />}
                            onClick={() => {
                              setCourseSearchText('');
                              setCategoryFilter(null);
                            }}
                            style={{ width: '100%', borderRadius: 4 }}
                          >
                            Reset Filters
                          </Button>
                        )}
                      </Col>
                    </Row>
                  </div>

                  <Table
                    columns={coursesColumns}
                    dataSource={filteredCourses.map((c) => ({ ...c, key: c.id }))}
                    rowKey="id"
                    loading={loading}
                    pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
                    className={isDark ? 'dark-table' : ''}
                    locale={{ emptyText: <Empty description={courseSearchText || categoryFilter ? "No courses match your filters." : "No courses yet. Create one to get started!"} /> }}
                    rowClassName={() => `${isDark ? 'hover:bg-brand-prussian/20' : 'hover:bg-blue-50'} transition`}
                  />
                </div>
              ),
            },
            {
              key: 'materials',
              label: (
                <span className="text-base font-semibold">
                  📄 Course Materials
                </span>
              ),
              children: (
                <div>
                  {/* Course Selector */}
                  <div className={`mb-8 p-4 rounded-lg ${isDark ? 'bg-brand-prussian/30' : 'bg-blue-50'}`}>
                    <label className={`block text-sm font-semibold mb-3 ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      📚 Select Course to Manage Materials
                    </label>
                    <Select
                      placeholder="Choose a course..."
                      style={{ width: '100%' }}
                      value={selectedCourse?.id || null}
                      onChange={(courseId) => {
                        const course = courses.find(c => c.id === courseId);
                        if (course) {
                          setSelectedCourse(course);
                          loadMaterials(courseId);
                        }
                      }}
                      options={courses.map(course => ({
                        label: (
                          <div className="flex items-center justify-between w-full">
                            <span>{course.title}</span>
                            <Tag color="blue" style={{ marginRight: 0 }}>
                              {materials.filter(m => m.course_id === course.id).length} materials
                            </Tag>
                          </div>
                        ),
                        value: course.id,
                      }))}
                      allowClear
                      onClear={() => setSelectedCourse(null)}
                    />
                  </div>

                  {selectedCourse ? (
                    <div>
                      <Card 
                        className={`mb-8 border-0 shadow-md ${isDark ? 'bg-gradient-to-r from-brand-prussian/40 to-brand-prussian/20' : 'bg-gradient-to-r from-blue-50 to-indigo-50'}`}
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                          <div>
                            <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                              {selectedCourse.title}
                            </h2>
                            <p className={`text-sm ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
                              <span className="font-bold">{filteredMaterials.length}</span> of <span className="font-bold">{materials.filter(m => m.course_id === selectedCourse.id).length}</span> {materials.filter(m => m.course_id === selectedCourse.id).length === 1 ? 'material' : 'materials'}
                            </p>
                            {selectedCourse.description && (
                              <p className={`mt-3 text-sm ${isDark ? 'text-brand-alabaster/70' : 'text-brand-prussian/70'}`}>
                                {selectedCourse.description}
                              </p>
                            )}
                          </div>
                          <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={() => {
                              setEditingMaterial(null);
                              materialForm.resetFields();
                              setMaterialModalOpen(true);
                            }}
                            style={{ backgroundColor: '#fca311', borderColor: '#fca311', color: '#000' }}
                            size="large"
                            className="font-semibold shadow-lg hover:shadow-xl"
                          >
                             Add Material
                          </Button>
                        </div>
                      </Card>

                      {/* Search and Filter Controls */}
                      <div className={`mb-6 p-4 rounded-lg ${isDark ? 'bg-brand-prussian/30' : 'bg-blue-50'}`}>
                        <Row gutter={16} align="middle">
                          <Col xs={24} sm={12} md={8}>
                            <Input
                              placeholder="Search materials..."
                              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                              value={materialSearchText}
                              onChange={(e) => setMaterialSearchText(e.target.value)}
                              allowClear
                              style={{ borderRadius: 4 }}
                            />
                          </Col>
                          <Col xs={24} sm={12} md={8}>
                            <Select
                              placeholder="Filter by type"
                              style={{ width: '100%', borderRadius: 4 }}
                              value={materialTypeFilter}
                              onChange={(value) => setMaterialTypeFilter(value)}
                              allowClear
                              options={Array.from(new Set(materials.filter(m => m.course_id === selectedCourse.id).map(m => m.type)))
                                .map(type => ({
                                  label: type,
                                  value: type,
                                }))}
                            />
                          </Col>
                          <Col xs={24} sm={24} md={8}>
                            {(materialSearchText || materialTypeFilter) && (
                              <Button
                                type="dashed"
                                icon={<ClearOutlined />}
                                onClick={() => {
                                  setMaterialSearchText('');
                                  setMaterialTypeFilter(null);
                                }}
                                style={{ width: '100%', borderRadius: 4 }}
                              >
                                Reset Filters
                              </Button>
                            )}
                          </Col>
                        </Row>
                      </div>

                      {/* Bulk Actions */}
                      {selectedMaterialIds.length > 0 && (
                        <Card className={`mb-6 border-l-4 ${isDark ? 'bg-red-900/20 border-red-600' : 'bg-red-50 border-red-600'}`}>
                          <div className="flex items-center justify-between">
                            <span className={isDark ? 'text-brand-white' : 'text-brand-prussian'}>
                              <strong>{selectedMaterialIds.length}</strong> material(s) selected
                            </span>
                            <Popconfirm
                              title="Delete selected materials?"
                              description="This action cannot be undone."
                              onConfirm={handleBulkDeleteMaterials}
                              okText="Delete"
                              cancelText="Cancel"
                              okButtonProps={{ danger: true }}
                            >
                              <Button danger icon={<DeleteOutlined />}>
                                Delete Selected
                              </Button>
                            </Popconfirm>
                          </div>
                        </Card>
                      )}

                      <Table
                        columns={materialsColumns}
                        dataSource={filteredMaterials.map((m) => ({ ...m, key: m.id }))}
                        rowKey="id"
                        pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
                        className={isDark ? 'dark-table' : ''}
                        locale={{ emptyText: <Empty description={materialSearchText || materialTypeFilter ? "No materials match your filters." : "No materials yet. Add one to enhance this course!"} /> }}
                        rowClassName={() => `${isDark ? 'hover:bg-brand-prussian/20' : 'hover:bg-blue-50'} transition`}
                      />
                    </div>
                  ) : (
                    <Card className={`border-0 shadow-md ${isDark ? 'bg-brand-prussian/30' : 'bg-blue-50'}`}>
                      <Empty 
                        description={
                          <div className="text-center py-8">
                            <BookOutlined className="text-5xl opacity-20 mb-4 block" />
                            <p className={`font-bold text-lg mb-2 ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>No Course Selected</p>
                            <p className={`text-sm ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
                              Select a course from the dropdown above to manage its materials.
                            </p>
                          </div>
                        } 
                      />
                    </Card>
                  )}
                </div>
              ),
            },
          ]}
        />

        {/* Course Modal */}
        <Modal
          title={editingCourse ? '✏️ Edit Course' : ' Create New Course'}
          open={courseModalOpen}
          onCancel={() => {
            setCourseModalOpen(false);
            setEditingCourse(null);
            courseForm.resetFields();
          }}
          onOk={() => courseForm.submit()}
          width={600}
        >
          <Form
            form={courseForm}
            layout="vertical"
            onFinish={editingCourse ? handleUpdateCourse : handleCreateCourse}
          >
            <Form.Item
              label="Course Title"
              name="title"
              rules={[
                { required: true, message: 'Course title is required' },
                { min: 3, message: 'Title must be at least 3 characters' }
              ]}
            >
              <Input placeholder="e.g., Basics of Saving" size="large" />
            </Form.Item>
            <Form.Item 
              label="Description" 
              name="description"
              rules={[
                { max: 500, message: 'Description must be less than 500 characters' }
              ]}
            >
              <Input.TextArea rows={3} placeholder="Provide a brief overview of what students will learn" />
            </Form.Item>
            <Form.Item 
              label="Category" 
              name="category"
              rules={[{ required: true, message: 'Please select a category' }]}
            >
              <Select
                placeholder="Select difficulty level or topic"
                options={[
                  { label: '🟢 Beginner', value: 'Beginner' },
                  { label: '🟡 Intermediate', value: 'Intermediate' },
                  { label: '🔴 Advanced', value: 'Advanced' },
                  { label: '📈 Investing', value: 'Investing' },
                  { label: '💰 Budgeting', value: 'Budgeting' },
                  { label: ' Saving', value: 'Saving' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Course Thumbnail (Optional)" name="thumbnail_url">
              <Input placeholder="https://example.com/image.jpg" size="large" />
            </Form.Item>
            <Form.Item label="Or Upload an Image">
              <Upload
                maxCount={1}
                accept="image/*"
                beforeUpload={handleThumbnailUpload}
                onRemove={() => courseForm.setFieldValue('thumbnail_url', '')}
              >
                <Button icon={<UploadOutlined />} loading={uploadingThumbnail} size="large">
                   Click to Upload Image
                </Button>
              </Upload>
              {courseForm.getFieldValue('thumbnail_url') && (
                <div className="mt-4">
                  <p className="text-sm font-semibold mb-2">Preview:</p>
                  <Image
                    src={courseForm.getFieldValue('thumbnail_url')}
                    alt="Thumbnail preview"
                    style={{ maxWidth: '200px', borderRadius: 8 }}
                  />
                </div>
              )}
            </Form.Item>
          </Form>
        </Modal>

        {/* Material Modal */}
        <Modal
          title={editingMaterial ? '✏️ Edit Material' : ' Add Learning Material'}
          open={materialModalOpen}
          onCancel={() => {
            setMaterialModalOpen(false);
            setEditingMaterial(null);
            materialForm.resetFields();
          }}
          onOk={() => materialForm.submit()}
          width={600}
        >
          <Form
            form={materialForm}
            layout="vertical"
            onFinish={editingMaterial ? handleUpdateMaterial : handleAddMaterial}
          >
            <Form.Item
              label="Material Title"
              name="title"
              rules={[
                { required: true, message: 'Material title is required' },
                { min: 3, message: 'Title must be at least 3 characters' }
              ]}
            >
              <Input placeholder="e.g., How to Start an Emergency Fund" size="large" />
            </Form.Item>
            <Form.Item
              label="Material Type"
              name="type"
              rules={[{ required: true, message: 'Please select a material type' }]}
            >
              <Select
                placeholder="Choose the type of learning material"
                options={[
                  { label: '📝 Note', value: 'Note' },
                  { label: '📄 Brochure', value: 'Brochure' },
                  { label: '📋 Pamphlet', value: 'Pamphlet' },
                  { label: '🎥 Video', value: 'Video' },
                  { label: ' Diagram', value: 'Diagram' },
                  { label: '🖼️ Image', value: 'Image' },
                  { label: '📑 PDF', value: 'PDF' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Text Content (for Notes)" name="content">
              <Input.TextArea rows={4} placeholder="Enter the content text for notes" />
            </Form.Item>
            <Form.Item label="File URL (for media/documents)" name="file_url">
              <Input placeholder="https://example.com/material.pdf" size="large" />
            </Form.Item>
            <Form.Item 
              label="Display Order" 
              name="order_index"
              rules={[{ required: true, message: 'Display order is required' }]}
            >
              <Input type="number" placeholder="0 (first), 1 (second), etc." size="large" />
            </Form.Item>
          </Form>
        </Modal>

        {/* Course Detail Drawer */}
        <Drawer
          title={courseDetailRecord ? `Course Details: ${courseDetailRecord.title}` : 'Course Details'}
          placement="right"
          width={450}
          onClose={() => setCourseDetailDrawer(false)}
          open={courseDetailDrawer}
          bodyStyle={{ paddingBottom: 80 }}
        >
          {courseDetailRecord && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {courseDetailRecord.thumbnail_url && (
                <Image 
                  src={courseDetailRecord.thumbnail_url} 
                  alt={courseDetailRecord.title}
                  style={{ borderRadius: 8, maxHeight: 200, objectFit: 'cover' }}
                />
              )}
              
              <div>
                <Divider>
                  <strong>📝 Course Information</strong>
                </Divider>
                <p><strong>Title:</strong> {courseDetailRecord.title}</p>
                <p><strong>Description:</strong> {courseDetailRecord.description || 'No description'}</p>
                <p><strong>Category:</strong> <Tag color="blue">{courseDetailRecord.category || 'Uncategorized'}</Tag></p>
                <p><strong>Created:</strong> {new Date(courseDetailRecord.created_at).toLocaleString()}</p>
              </div>

              <div>
                <Divider>
                  <strong>📚 Materials</strong>
                </Divider>
                {materials.filter(m => m.course_id === courseDetailRecord.id).length > 0 ? (
                  <div>
                    <p><strong>Total Materials:</strong> {materials.filter(m => m.course_id === courseDetailRecord.id).length}</p>
                    <div style={{ marginTop: 8 }}>
                      {materials.filter(m => m.course_id === courseDetailRecord.id).map(mat => (
                        <Tag key={mat.id} color="cyan" style={{ marginBottom: 4 }}>
                          {mat.type}: {mat.title}
                        </Tag>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p><em>No materials yet</em></p>
                )}
              </div>

              <Divider />

              <div style={{ display: 'flex', gap: 8 }}>
                <Button 
                  type="primary" 
                  onClick={() => {
                    setEditingCourse(courseDetailRecord);
                    courseForm.setFieldsValue(courseDetailRecord);
                    setCourseModalOpen(true);
                    setCourseDetailDrawer(false);
                  }}
                  icon={<EditOutlined />}
                  style={{ flex: 1 }}
                >
                  Edit
                </Button>
                <Button 
                  onClick={() => {
                    handleDuplicateCourse(courseDetailRecord);
                    setCourseDetailDrawer(false);
                  }}
                  icon={<CopyOutlined />}
                  style={{ flex: 1 }}
                >
                  Duplicate
                </Button>
              </div>

              <Popconfirm
                title="Delete this course?"
                description="This action cannot be undone."
                onConfirm={() => {
                  handleDeleteCourse(courseDetailRecord.id);
                  setCourseDetailDrawer(false);
                }}
                okText="Delete"
                cancelText="Cancel"
                okButtonProps={{ danger: true }}
              >
                <Button danger block icon={<DeleteOutlined />}>
                  Delete Course
                </Button>
              </Popconfirm>
            </div>
          )}
        </Drawer>
      </div>
    </div>
  );
}
