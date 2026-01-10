import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Spin, Empty, Progress, Tag, Breadcrumb, Alert } from 'antd';
import { ArrowLeftOutlined, PlayCircleOutlined, FileTextOutlined, FileImageOutlined, FilePdfOutlined, CheckCircleOutlined, UpOutlined, DownOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { Download } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';
import Navbar from '../components/Navbar';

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
  const [expandedMaterial, setExpandedMaterial] = useState<string | null>(null);
  const { token } = useAuth();
  const { isDark } = useTheme();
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

  const getCompletedCount = () => {
    return progress.completed_materials.length;
  };

  const navigateToNextMaterial = () => {
    if (!course?.materials) return;
    const currentIdx = course.materials.findIndex(m => m.id === selectedMaterial?.id);
    if (currentIdx < course.materials.length - 1) {
      setSelectedMaterial(course.materials[currentIdx + 1]);
    }
  };

  const navigateToPrevMaterial = () => {
    if (!course?.materials) return;
    const currentIdx = course.materials.findIndex(m => m.id === selectedMaterial?.id);
    if (currentIdx > 0) {
      setSelectedMaterial(course.materials[currentIdx - 1]);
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
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-brand-black text-brand-white' : 'bg-brand-alabaster text-brand-prussian'}`}>
      <Navbar />
      
      <div className="max-w-6xl mx-auto p-6">
        {/* Breadcrumb Navigation */}
        <div className="mb-6">
          <Breadcrumb
            items={[
              { title: <a onClick={() => navigate('/learning')} className="text-brand-orange hover:underline">Learning Hub</a> },
              { title: course?.title || 'Course' },
            ]}
          />
        </div>

        {/* Header with Back Button */}
        <div className="flex items-center justify-between mb-6">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/learning')}
            className={isDark ? 'text-brand-white hover:text-brand-orange' : 'text-brand-prussian hover:text-brand-orange'}
          >
            Back to Courses
          </Button>
        </div>

        <Card className={`mb-6 ${isDark ? 'bg-brand-prussian/40 border-brand-prussian' : 'bg-brand-white border-brand-alabaster shadow-sm'}`}>
          <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>{course.title}</h1>
          <p className={`mb-4 opacity-70`}>{course.description}</p>
          {course.category && <Tag color="#14213d">{course.category}</Tag>}

          {token && (
            <div className="mt-6">
              <div className={`text-sm mb-2 opacity-70 font-semibold`}>
                Your Progress: {progress.progress_percent}% 
                <span className="ml-2 text-brand-orange">({getCompletedCount()}/{course.materials?.length || 0} completed)</span>
              </div>
              <Progress
                percent={progress.progress_percent}
                strokeColor={progress.progress_percent === 100 ? '#fca311' : '#14213d'}
              />
            </div>
          )}
        </Card>

        {/* Alert for unlogged users */}
        {!token && course.materials && course.materials.length > 0 && (
          <Alert
            message="Log in to track your progress"
            description="Create an account or log in to mark materials as complete and track your learning progress."
            type="info"
            icon={<InfoCircleOutlined />}
            showIcon
            closable
            className="mb-6"
          />
        )}

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Materials List */}
          <div className="lg:col-span-1">
            <Card title={<span className={isDark ? 'text-brand-white' : 'text-brand-prussian'}>📚 Course Materials ({getCompletedCount()}/{course.materials?.length})</span>} className={`sticky top-6 ${isDark ? 'bg-brand-prussian/40 border-brand-prussian' : 'bg-brand-white border-brand-alabaster shadow-sm'}`}>
              {course.materials && course.materials.length > 0 ? (
                <div className="space-y-2">
                  {course.materials.map((material, index) => {
                    const isCompleted = progress.completed_materials.includes(material.id);
                    const isSelected = selectedMaterial?.id === material.id;
                    const isExpanded = expandedMaterial === material.id;
                    return (
                      <div key={material.id}>
                        <div
                          onClick={() => {
                            setSelectedMaterial(material);
                            setExpandedMaterial(isExpanded ? null : material.id);
                          }}
                          className={`p-3 rounded cursor-pointer transition ${
                            isSelected
                              ? isDark ? 'bg-brand-orange/20 border-l-4 border-brand-orange' : 'bg-brand-orange/10 border-l-4 border-brand-orange'
                              : isDark ? 'bg-brand-black/40 hover:bg-brand-black' : 'bg-brand-alabaster/50 hover:bg-brand-alabaster'
                          }`}
                        >
                          <div className="flex items-start gap-2 justify-between">
                            <div className="flex items-start gap-2 flex-1 min-w-0">
                              <div className="flex-shrink-0 mt-1">
                                {isCompleted ? <CheckCircleOutlined className="text-brand-orange text-lg" /> : getMaterialIcon(material.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className={`text-sm font-medium truncate ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                                  <span className={`text-xs font-bold mr-1 ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>#{index + 1}</span>
                                  {material.title}
                                </div>
                                <div className={`text-[10px] opacity-50 uppercase tracking-wider`}>{material.type}</div>
                              </div>
                            </div>
                            {isSelected && (
                              <div className={`text-lg flex-shrink-0 ${isExpanded ? 'text-brand-orange' : 'text-brand-orange/60'}`}>
                                {isExpanded ? <UpOutlined /> : <DownOutlined />}
                              </div>
                            )}
                          </div>
                        </div>
                        {isExpanded && isSelected && (
                          <div className={`p-2 text-xs opacity-70 italic ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
                            Click to view content →
                          </div>
                        )}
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
                className={isDark ? 'bg-brand-prussian/40 border-brand-prussian' : 'bg-brand-white border-brand-alabaster shadow-sm'}
                title={
                  <div className="flex items-center justify-between">
                    <span className={isDark ? 'text-brand-white' : 'text-brand-prussian'}>{selectedMaterial.title}</span>
                    <Tag color="#fca311" style={{ color: '#000' }}>{selectedMaterial.type}</Tag>
                  </div>
                }
              >
                {/* Content Display */}
                {selectedMaterial.content && (
                  <div className={`mb-6 p-4 rounded ${isDark ? 'bg-brand-black/40 text-brand-alabaster' : 'bg-brand-alabaster/30 text-brand-prussian'}`}>
                    <div className="prose dark:prose-invert max-w-none">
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
                        style={{ backgroundColor: '#000', borderRadius: 8 }}
                      >
                        <source src={selectedMaterial.file_url} />
                        Your browser does not support the video tag.
                      </video>
                    ) : selectedMaterial.type.toLowerCase() === 'diagram' || selectedMaterial.type.toLowerCase() === 'image' ? (
                      <img
                        src={selectedMaterial.file_url}
                        alt={selectedMaterial.title}
                        style={{ maxWidth: '100%', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      />
                    ) : (
                      <a href={selectedMaterial.file_url} target="_blank" rel="noopener noreferrer" className="text-brand-orange font-semibold hover:underline flex items-center gap-2">
                        <Download size={18} />
                        Download {selectedMaterial.type}
                      </a>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-4">
                  {token && (
                    <div className="flex gap-2">
                      {!progress.completed_materials.includes(selectedMaterial.id) ? (
                        <Button
                          type="primary"
                          onClick={() => handleMarkComplete(selectedMaterial.id)}
                          icon={<CheckCircleOutlined />}
                          style={{ backgroundColor: '#fca311', borderColor: '#fca311', color: '#000' }}
                          className="font-bold hover:opacity-90"
                        >
                          Mark as Complete
                        </Button>
                      ) : (
                        <Button type="primary" disabled icon={<CheckCircleOutlined />} style={{ backgroundColor: '#000000', borderColor: '#000000', color: '#fff' }}>
                          ✓ Completed
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  {course.materials && course.materials.length > 1 && (
                    <div className="flex gap-2 pt-4 border-t border-opacity-20">
                      <Button
                        onClick={navigateToPrevMaterial}
                        disabled={course.materials[0].id === selectedMaterial.id}
                        className="flex-1"
                      >
                        ← Previous
                      </Button>
                      <Button
                        onClick={navigateToNextMaterial}
                        disabled={course.materials[course.materials.length - 1].id === selectedMaterial.id}
                        className="flex-1"
                      >
                        Next →
                      </Button>
                    </div>
                  )}

                  {!token && (
                    <div className="p-4 bg-brand-orange/10 border border-brand-orange/20 rounded-lg">
                      <p className="text-sm text-brand-prussian dark:text-brand-alabaster font-medium">Log in to track your progress and mark materials as complete.</p>
                    </div>
                  )}
                </div>
              </Card>
            ) : (
              <Card className={isDark ? 'bg-brand-prussian/40 border-brand-prussian' : 'bg-brand-white border-brand-alabaster shadow-sm'}>
                <Empty description={<span className="opacity-50">👈 Select a material to view</span>} />
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
