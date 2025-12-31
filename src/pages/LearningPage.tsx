import { useEffect, useState } from 'react';
import { Row, Col, Card, Button, Spin, Empty, Badge, Progress, Tag } from 'antd';
import { BookOutlined, PlayCircleOutlined, FileTextOutlined, HomeOutlined } from '@ant-design/icons';
import { Moon, Sun } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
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
  admin_id: string;
}

export default function LearningPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [userProgress, setUserProgress] = useState<{ [key: string]: number }>({});
  const { token } = useAuth();
  const { isDark, toggleDarkMode } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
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

      // Load progress for each course
      if (token) {
        const progressMap: { [key: string]: number } = {};
        for (const course of data) {
          try {
            const progressRes = await fetch(`${API}/api/learning/courses/${course.id}/progress`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (progressRes.ok) {
              const progressData = await progressRes.json();
              progressMap[course.id] = progressData.progress_percent || 0;
            }
          } catch (err) {
            // Ignore progress load errors
          }
        }
        setUserProgress(progressMap);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load courses';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category?: string) => {
    const colors: { [key: string]: string } = {
      beginner: 'blue',
      intermediate: 'orange',
      advanced: 'red',
      investing: 'green',
      budgeting: 'cyan',
      saving: 'purple',
    };
    return colors[category?.toLowerCase() || 'default'] || 'default';
  };

  return (
    <div className={`min-h-screen p-6 transition-colors ${isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${isDark ? 'bg-blue-900 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                <BookOutlined style={{ fontSize: 28 }} />
              </div>
              <div>
                <h1 className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Financial Literacy Hub</h1>
                <p className={`mt-2 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Learn about personal finance, investments, budgeting, and more</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleDarkMode}
                className={`p-2 rounded-lg transition ${isDark ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700' : 'bg-white text-yellow-600 hover:bg-slate-100'} shadow-sm`}
              >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <Link to="/dashboard">
                <Button type="primary" icon={<HomeOutlined />}>
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-12">
            <Spin size="large" />
          </div>
        ) : courses.length === 0 ? (
          <Empty description="No courses available yet. Check back soon!" />
        ) : (
          <Row gutter={[24, 24]}>
            {courses.map((course) => (
              <Col key={course.id} xs={24} sm={12} md={8} lg={6}>
                <Card
                  hoverable
                  className={`h-full flex flex-col transition-all duration-300 hover:shadow-2xl ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white'}`}
                  cover={
                    course.thumbnail_url ? (
                      <div className="relative overflow-hidden h-48 bg-gray-200">
                        <img
                          alt={course.title}
                          src={course.thumbnail_url}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className={`h-48 flex items-center justify-center ${isDark ? 'bg-slate-800' : 'bg-gradient-to-br from-blue-100 to-blue-50'}`}>
                        <BookOutlined style={{ fontSize: 64, color: isDark ? '#475569' : '#d9d9d9' }} />
                      </div>
                    )
                  }
                  onClick={() => navigate(`/learning/course/${course.id}`)}
                >
                  {course.category && <Tag color={getCategoryColor(course.category)}>{course.category}</Tag>}
                  <h3 className={`text-lg font-semibold mt-2 mb-2 line-clamp-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{course.title}</h3>
                  <p className={`text-sm mb-4 line-clamp-2 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>{course.description || 'No description'}</p>
                  
                  {token && userProgress[course.id] !== undefined && (
                    <div className="mb-4">
                      <div className={`text-xs mb-2 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Progress: {userProgress[course.id]}%</div>
                      <Progress percent={userProgress[course.id]} size="small" />
                    </div>
                  )}

                  <Button type="primary" block style={{ marginTop: 'auto' }} className="font-medium">
                    Start Learning →
                  </Button>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </div>
    </div>
  );
}
