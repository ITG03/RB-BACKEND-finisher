import { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Card, Tabs, message, Upload, Popconfirm, Tag, Empty, Image } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';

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
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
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
      addToast('Course deleted!', 'success');
      loadCourses();
      setSelectedCourse(null);
      setMaterials([]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete course';
      addToast(message, 'error');
    }
  };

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

  const coursesColumns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => category ? <Tag>{category}</Tag> : '-',
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Course) => (
        <Space>
          <Button
            type="primary"
            size="small"
            onClick={() => loadMaterials(record.id)}
          >
            Manage
          </Button>
          <Button
            size="small"
            onClick={() => {
              setEditingCourse(record);
              courseForm.setFieldsValue(record);
              setCourseModalOpen(true);
            }}
            icon={<EditOutlined />}
          />
          <Popconfirm
            title="Delete course?"
            onConfirm={() => handleDeleteCourse(record.id)}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const materialsColumns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag color="blue">{type}</Tag>,
    },
    {
      title: 'Order',
      dataIndex: 'order_index',
      key: 'order_index',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Material) => (
        <Space>
          <Button
            size="small"
            onClick={() => {
              setEditingMaterial(record);
              materialForm.setFieldsValue(record);
              setMaterialModalOpen(true);
            }}
            icon={<EditOutlined />}
          />
          <Popconfirm
            title="Delete material?"
            onConfirm={() => handleDeleteMaterial(record.id)}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className={`min-h-screen p-6 transition-colors ${isDark ? 'bg-slate-950 text-white' : 'bg-gray-50'}`}>
      <div className="max-w-7xl mx-auto">
        <h1 className={`text-3xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>Learning Management</h1>

        <Tabs
          defaultActiveKey="courses"
          items={[
            {
              key: 'courses',
              label: 'Courses',
              children: (
                <div>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => {
                      setEditingCourse(null);
                      courseForm.resetFields();
                      setCourseModalOpen(true);
                    }}
                    className="mb-4"
                  >
                    New Course
                  </Button>
                  <Table
                    columns={coursesColumns}
                    dataSource={courses}
                    rowKey="id"
                    loading={loading}
                    pagination={{ pageSize: 10 }}
                  />
                </div>
              ),
            },
            {
              key: 'materials',
              label: 'Materials',
              children: selectedCourse ? (
                <div>
                  <Card className="mb-4">
                    <h2 className="text-lg font-semibold mb-2">{selectedCourse.title}</h2>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => {
                        setEditingMaterial(null);
                        materialForm.resetFields();
                        setMaterialModalOpen(true);
                      }}
                    >
                      Add Material
                    </Button>
                  </Card>
                  <Table
                    columns={materialsColumns}
                    dataSource={materials}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                  />
                </div>
              ) : (
                <Empty description="Select a course from the Courses tab first" />
              ),
            },
          ]}
        />

        {/* Course Modal */}
        <Modal
          title={editingCourse ? 'Edit Course' : 'Create New Course'}
          open={courseModalOpen}
          onCancel={() => {
            setCourseModalOpen(false);
            setEditingCourse(null);
            courseForm.resetFields();
          }}
          onOk={() => courseForm.submit()}
        >
          <Form
            form={courseForm}
            layout="vertical"
            onFinish={editingCourse ? handleUpdateCourse : handleCreateCourse}
          >
            <Form.Item
              label="Title"
              name="title"
              rules={[{ required: true, message: 'Title is required' }]}
            >
              <Input placeholder="e.g., Basics of Saving" />
            </Form.Item>
            <Form.Item label="Description" name="description">
              <Input.TextArea rows={3} placeholder="Course description" />
            </Form.Item>
            <Form.Item label="Category" name="category">
              <Select
                placeholder="Select category"
                options={[
                  { label: 'Beginner', value: 'Beginner' },
                  { label: 'Intermediate', value: 'Intermediate' },
                  { label: 'Advanced', value: 'Advanced' },
                  { label: 'Investing', value: 'Investing' },
                  { label: 'Budgeting', value: 'Budgeting' },
                  { label: 'Saving', value: 'Saving' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Thumbnail URL" name="thumbnail_url">
              <Input placeholder="https://example.com/image.jpg" />
            </Form.Item>
            <Form.Item label="Or Upload Thumbnail">
              <Upload
                maxCount={1}
                accept="image/*"
                beforeUpload={handleThumbnailUpload}
                onRemove={() => courseForm.setFieldValue('thumbnail_url', '')}
              >
                <Button icon={<UploadOutlined />} loading={uploadingThumbnail}>
                  Click to Upload Image
                </Button>
              </Upload>
              {courseForm.getFieldValue('thumbnail_url') && (
                <Image
                  src={courseForm.getFieldValue('thumbnail_url')}
                  alt="Thumbnail preview"
                  style={{ maxWidth: '200px', marginTop: '10px' }}
                />
              )}
            </Form.Item>
          </Form>
        </Modal>

        {/* Material Modal */}
        <Modal
          title={editingMaterial ? 'Edit Material' : 'Add Material'}
          open={materialModalOpen}
          onCancel={() => {
            setMaterialModalOpen(false);
            setEditingMaterial(null);
            materialForm.resetFields();
          }}
          onOk={() => materialForm.submit()}
        >
          <Form
            form={materialForm}
            layout="vertical"
            onFinish={editingMaterial ? handleUpdateMaterial : handleAddMaterial}
          >
            <Form.Item
              label="Title"
              name="title"
              rules={[{ required: true, message: 'Title is required' }]}
            >
              <Input placeholder="e.g., Introduction to Saving" />
            </Form.Item>
            <Form.Item
              label="Type"
              name="type"
              rules={[{ required: true, message: 'Type is required' }]}
            >
              <Select
                placeholder="Select type"
                options={[
                  { label: 'Note', value: 'Note' },
                  { label: 'Brochure', value: 'Brochure' },
                  { label: 'Pamphlet', value: 'Pamphlet' },
                  { label: 'Video', value: 'Video' },
                  { label: 'Diagram', value: 'Diagram' },
                  { label: 'Image', value: 'Image' },
                  { label: 'PDF', value: 'PDF' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Content" name="content">
              <Input.TextArea rows={4} placeholder="Text content (for notes)" />
            </Form.Item>
            <Form.Item label="File URL" name="file_url">
              <Input placeholder="https://example.com/file.pdf" />
            </Form.Item>
            <Form.Item label="Order" name="order_index">
              <Input type="number" placeholder="0" />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </div>
  );
}
