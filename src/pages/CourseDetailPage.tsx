import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Spin, Empty, Tabs, Progress, Modal, message, Tag, Collapse } from 'antd';
import { ArrowLeftOutlined, PlayCircleOutlined, FileTextOutlined, FileImageOutlined, FilePdfOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { Moon, Sun } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';

interface Material {
  id: string;
  type: string;
  title: string;
  content?: string;
  file_url?: string;
  order_index: number;
}

interface Course {
  id: string;
  title: string;
  description?: string;
  category?: string;
  admin_id: string;
  materials: Material[];
}

interface UserProgress {
  completed_materials: string[];
  progress_percent: number;
}

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [progress, setProgress] = useState<UserProgress>({ completed_materials: [], progress_percent: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const { token } = useAuth();
  const { isDark, toggleDarkMode } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    if (id) loadCourse(id);
  }, [id]);

  const loadCourse = async (courseId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/learning/courses/${courseId}`);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setCourse(data);

      // Load user progress if logged in
      if (token) {
        const progressRes = await fetch(`${API}/api/learning/courses/${courseId}/progress`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (progressRes.ok) {
          const progressData = await progressRes.json();
          setProgress({
            completed_materials: JSON.parse(progressData.completed_materials || '[]'),
            progress_percent: progressData.progress_percent || 0,
          });
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load course';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async (materialId: string) => {
    if (!token) {
      addToast('Please log in to track progress', 'error');
      return;
    }

    try {
      const res = await fetch(`${API}/api/learning/courses/${id}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ completed_material_id: materialId }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setProgress({
        completed_materials: data.completed_materials,
        progress_percent: data.progress_percent,
      });
      addToast('Progress updated!', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update progress';
      addToast(message, 'error');
    }
  };

  const getMaterialIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'video':
        return <PlayCircleOutlined />;
      case 'pdf':
      case 'brochure':
        return <FilePdfOutlined />;
      case 'image':
      case 'diagram':
        return <FileImageOutlined />;
      default:
        return <FileTextOutlined />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen p-6">
        <Empty description="Course not found" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-6 transition-colors ${isDark ? 'bg-slate-950' : 'bg-gray-50'}`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/learning')}
            className={isDark ? 'text-white' : ''}
          >
            Back to Courses
          </Button>
          <button
            onClick={toggleDarkMode}
            className={`p-2 rounded-lg transition ${isDark ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700' : 'bg-white text-yellow-600 hover:bg-slate-100'} shadow-sm`}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <Card className={`mb-6 ${isDark ? 'bg-slate-900 border-slate-700' : ''}`}>
          <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-white' : ''}`}>{course.title}</h1>
          <p className={`mb-4 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>{course.description}</p>
          {course.category && <Tag color="blue">{course.category}</Tag>}

          {token && (
            <div className="mt-6">
              <div className={`text-sm mb-2 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Your Progress: {progress.progress_percent}%</div>
              <Progress
                percent={progress.progress_percent}
                strokeColor={progress.progress_percent === 100 ? '#52c41a' : '#1890ff'}
              />
            </div>
          )}
        </Card>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Materials List */}
          <div className="lg:col-span-1">
            <Card title="Course Materials" className={`sticky top-6 ${isDark ? 'bg-slate-900 border-slate-700' : ''}`}>
              {course.materials && course.materials.length > 0 ? (
                <div className="space-y-2">
                  {course.materials.map((material) => {
                    const isCompleted = progress.completed_materials.includes(material.id);
                    return (
                      <div
                        key={material.id}
                        onClick={() => setSelectedMaterial(material)}
                        className={`p-3 rounded cursor-pointer transition ${
                          selectedMaterial?.id === material.id
                            ? isDark ? 'bg-blue-900 border-l-4 border-blue-400' : 'bg-blue-100 border-l-4 border-blue-500'
                            : isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <div className="flex-shrink-0">
                            {isCompleted ? <CheckCircleOutlined className="text-green-500" /> : getMaterialIcon(material.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={`text-sm font-medium truncate ${isDark ? 'text-white' : ''}`}>{material.title}</div>
                            <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>{material.type}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <Empty description="No materials yet" />
              )}
            </Card>
          </div>

          {/* Material Viewer */}
          <div className="lg:col-span-2">
            {selectedMaterial ? (
              <Card
                className={isDark ? 'bg-slate-900 border-slate-700' : ''}
                title={
                  <div className="flex items-center justify-between">
                    <span className={isDark ? 'text-white' : ''}>{selectedMaterial.title}</span>
                    <Tag color="blue">{selectedMaterial.type}</Tag>
                  </div>
                }
              >
                {/* Content Display */}
                {selectedMaterial.content && (
                  <div className={`mb-6 p-4 rounded ${isDark ? 'bg-slate-800 text-slate-100' : 'bg-gray-50'}`}>
                    <div className="prose max-w-none">
                      <p>{selectedMaterial.content}</p>
                    </div>
                  </div>
                )}

                {/* File/Video Display */}
                {selectedMaterial.file_url && (
                  <div className="mb-6">
                    {selectedMaterial.type.toLowerCase() === 'video' ? (
                      <video
                        width="100%"
                        height="400"
                        controls
                        style={{ backgroundColor: '#000', borderRadius: 4 }}
                      >
                        <source src={selectedMaterial.file_url} />
                        Your browser does not support the video tag.
                      </video>
                    ) : selectedMaterial.type.toLowerCase() === 'diagram' || selectedMaterial.type.toLowerCase() === 'image' ? (
                      <img
                        src={selectedMaterial.file_url}
                        alt={selectedMaterial.title}
                        style={{ maxWidth: '100%', borderRadius: 4 }}
                      />
                    ) : (
                      <a href={selectedMaterial.file_url} target="_blank" rel="noopener noreferrer" className="text-blue-600">
                        Download {selectedMaterial.type}
                      </a>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                {token && (
                  <div className="flex gap-2">
                    {!progress.completed_materials.includes(selectedMaterial.id) ? (
                      <Button
                        type="primary"
                        onClick={() => handleMarkComplete(selectedMaterial.id)}
                        icon={<CheckCircleOutlined />}
                      >
                        Mark as Complete
                      </Button>
                    ) : (
                      <Button type="primary" disabled icon={<CheckCircleOutlined />}>
                        ✓ Completed
                      </Button>
                    )}
                  </div>
                )}

                {!token && (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-sm text-yellow-800">Log in to track your progress and mark materials as complete.</p>
                  </div>
                )}
              </Card>
            ) : (
              <Card>
                <Empty description="Select a material to view" />
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
