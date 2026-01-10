import { useEffect, useState } from 'react';
import { Row, Col, Card, Button, Spin, Empty, Progress, Tag, Input, Segmented } from 'antd';
import { BookOutlined, SearchOutlined, ClearOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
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
  admin_id: string;
}

export default function LearningPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [userProgress, setUserProgress] = useState<{ [key: string]: number }>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [courses, searchQuery, selectedCategory]);

  const applyFilters = () => {
    let filtered = courses;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(course => 
        course.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(query) ||
        course.description?.toLowerCase().includes(query)
      );
    }

    setFilteredCourses(filtered);
  };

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

  const getAllCategories = () => {
    const categories = new Set<string>();
    courses.forEach(course => {
      if (course.category) {
        categories.add(course.category);
      }
    });
    return Array.from(categories).sort();
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-brand-black' : 'bg-brand-alabaster'}`}>
      <Navbar />
      
      <div className="max-w-7xl mx-auto p-6 lg:p-12">
        {/* Header Title Section */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className={`p-3 rounded-2xl shadow-sm ${isDark ? 'bg-brand-orange/10 text-brand-orange' : 'bg-brand-orange/5 text-brand-orange'}`}>
              <BookOutlined style={{ fontSize: 32 }} />
            </div>
            <div>
              <h1 className={`text-4xl lg:text-5xl font-extrabold tracking-tight ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                Financial Literacy Hub
              </h1>
              <p className={`text-lg mt-2 ${isDark ? 'text-brand-alabaster/70' : 'text-brand-prussian/70'}`}>
                Master your personal finances with our comprehensive learning modules
              </p>
            </div>
          </div>
        </div>

        {/* Search & Filter Section */}
        {courses.length > 0 && (
          <div className="mb-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
              <div className="lg:col-span-2">
                <Input
                  placeholder="Search courses by title or description..."
                  prefix={<SearchOutlined />}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  size="large"
                  className={`${isDark ? 'bg-brand-prussian/40 border-brand-prussian/50 text-brand-white' : 'bg-brand-white'}`}
                />
              </div>
              <div>
                <Button
                  block
                  size="large"
                  icon={<ClearOutlined />}
                  onClick={handleClearFilters}
                  disabled={!searchQuery && selectedCategory === 'all'}
                  className="font-medium"
                >
                  Clear Filters
                </Button>
              </div>
            </div>

            {/* Category Filter */}
            <div className="mb-4">
              <p className={`text-sm font-semibold mb-2 ${isDark ? 'text-brand-alabaster/70' : 'text-brand-prussian/70'}`}>
                Filter by Category
              </p>
              <Segmented
                block
                value={selectedCategory}
                onChange={(value) => setSelectedCategory(value as string)}
                options={[
                  { label: 'All Courses', value: 'all' },
                  ...getAllCategories().map(cat => ({
                    label: cat.charAt(0).toUpperCase() + cat.slice(1),
                    value: cat
                  }))
                ]}
                className={isDark ? 'bg-brand-prussian/40' : ''}
              />
            </div>

            {/* Results Info */}
            <p className={`text-sm ${isDark ? 'text-brand-alabaster/50' : 'text-brand-prussian/50'}`}>
              Showing <span className="font-semibold">{filteredCourses.length}</span> of <span className="font-semibold">{courses.length}</span> courses
            </p>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-12">
            <Spin size="large" />
          </div>
        ) : courses.length === 0 ? (
          <Empty description="No courses available yet. Check back soon!" />
        ) : filteredCourses.length === 0 ? (
          <Empty description={<span>No courses found matching your filters. <a onClick={handleClearFilters} className="text-brand-orange cursor-pointer hover:underline font-semibold">Clear filters</a></span>} />
        ) : (
          <Row gutter={[24, 24]}>
            {filteredCourses.map((course) => (
              <Col key={course.id} xs={24} sm={12} md={8} lg={6}>
                <Card
                  hoverable
                  className={`h-full flex flex-col transition-all duration-300 hover:shadow-2xl ${isDark ? 'bg-brand-prussian/40 border-brand-prussian' : 'bg-brand-white border-brand-alabaster'}`}
                  cover={
                    course.thumbnail_url ? (
                      <div className="relative overflow-hidden h-48 bg-brand-alabaster dark:bg-brand-black">
                        <img
                          alt={course.title}
                          src={course.thumbnail_url}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className={`h-48 flex items-center justify-center ${isDark ? 'bg-brand-black' : 'bg-brand-alabaster'}`}>
                        <BookOutlined style={{ fontSize: 64, color: isDark ? '#14213d' : '#d9d9d9' }} />
                      </div>
                    )
                  }
                  onClick={() => navigate(`/learning/course/${course.id}`)}
                >
                  {course.category && <Tag color={getCategoryColor(course.category)}>{course.category}</Tag>}
                  <h3 className={`text-lg font-semibold mt-2 mb-2 line-clamp-2 ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>{course.title}</h3>
                  <p className={`text-sm mb-4 line-clamp-2 ${isDark ? 'text-brand-alabaster/70' : 'text-brand-prussian/70'}`}>{course.description || 'No description'}</p>
                  
                  {token && userProgress[course.id] !== undefined && (
                    <div className="mb-4">
                      <div className={`text-xs mb-2 ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>Progress: {userProgress[course.id]}%</div>
                      <Progress percent={userProgress[course.id]} size="small" strokeColor="#fca311" />
                    </div>
                  )}

                  <Button 
                    type="primary" 
                    block 
                    style={{ marginTop: 'auto', backgroundColor: '#14213d', borderColor: '#14213d' }} 
                    className="font-medium hover:opacity-90"
                    onClick={() => navigate(`/learning/course/${course.id}`)}
                  >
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
