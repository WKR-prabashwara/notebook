import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { TrendingUp, Calendar as CalendarIcon, Target, Brain, Zap, Check, Plus, Settings, BarChart3 } from 'lucide-react';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Checkbox } from './ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import TodoList from './TodoList';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

const DevelopmentPage = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [habits, setHabits] = useState({});
  const [devStats, setDevStats] = useState({});
  const [devEntries, setDevEntries] = useState([]);
  const [newHabit, setNewHabit] = useState('');
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [chartData, setChartData] = useState([]);
  const [habitStreak, setHabitStreak] = useState({});

  useEffect(() => {
    fetchDevelopmentData();
    fetchHabits();
  }, []);

  useEffect(() => {
    fetchHabitsForDate(selectedDate);
  }, [selectedDate]);

  const fetchDevelopmentData = async () => {
    try {
      const [statsResponse, entriesResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/personal-development/stats`),
        fetch(`${API_BASE_URL}/api/personal-development?limit=30`)
      ]);
      
      const statsData = await statsResponse.json();
      const entriesData = await entriesResponse.json();
      
      setDevStats(statsData);
      setDevEntries(entriesData.entries || []);
      
      // Prepare chart data
      const recentEntries = (entriesData.entries || []).slice(0, 14).reverse();
      const chartData = recentEntries.map(entry => ({
        date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        mood: entry.mood || 0,
        sleep: entry.sleep_hours || 0,
      }));
      setChartData(chartData);
      
    } catch (error) {
      console.error('Error fetching development data:', error);
    }
  };

  const fetchHabits = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/habits`);
      const data = await response.json();
      setHabits(data.habits || {});
      
      // Calculate streaks
      const streaks = {};
      Object.keys(data.habits || {}).forEach(habitName => {
        const habitData = data.habits[habitName].sort((a, b) => new Date(b.date) - new Date(a.date));
        let streak = 0;
        for (let i = 0; i < habitData.length; i++) {
          if (habitData[i].completed) {
            streak++;
          } else {
            break;
          }
        }
        streaks[habitName] = streak;
      });
      setHabitStreak(streaks);
      
    } catch (error) {
      console.error('Error fetching habits:', error);
    }
  };

  const fetchHabitsForDate = async (date) => {
    const dateStr = date.toISOString().split('T')[0];
    try {
      const response = await fetch(`${API_BASE_URL}/api/personal-development`);
      const data = await response.json();
      const dayEntry = (data.entries || []).find(entry => entry.date === dateStr);
      return dayEntry?.habits || {};
    } catch (error) {
      console.error('Error fetching habits for date:', error);
      return {};
    }
  };

  const toggleHabit = async (habitName) => {
    const dateStr = selectedDate.toISOString().split('T')[0];
    try {
      const response = await fetch(`${API_BASE_URL}/api/habits/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          habit_name: habitName,
          date: dateStr
        }),
      });

      if (response.ok) {
        fetchHabits();
        fetchDevelopmentData();
      }
    } catch (error) {
      console.error('Error toggling habit:', error);
    }
  };

  const addNewHabit = async () => {
    if (!newHabit.trim()) return;
    
    const dateStr = selectedDate.toISOString().split('T')[0];
    try {
      await fetch(`${API_BASE_URL}/api/habits/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          habit_name: newHabit.trim(),
          date: dateStr
        }),
      });

      setNewHabit('');
      setIsAddingHabit(false);
      fetchHabits();
    } catch (error) {
      console.error('Error adding habit:', error);
    }
  };

  const isHabitCompletedOnDate = (habitName, date) => {
    const dateStr = date.toISOString().split('T')[0];
    const habitData = habits[habitName] || [];
    const dayData = habitData.find(h => h.date === dateStr);
    return dayData?.completed || false;
  };

  const getCalendarTileContent = ({ date }) => {
    const completedHabits = Object.keys(habits).filter(habitName => 
      isHabitCompletedOnDate(habitName, date)
    );
    
    if (completedHabits.length > 0) {
      return (
        <div className="calendar-tile-indicator">
          <div className="habit-dots">
            {completedHabits.slice(0, 3).map((_, index) => (
              <div key={index} className="habit-dot"></div>
            ))}
            {completedHabits.length > 3 && <span className="more-habits">+{completedHabits.length - 3}</span>}
          </div>
        </div>
      );
    }
    return null;
  };

  const habitCompletionData = Object.keys(habits).map(habitName => {
    const totalDays = habits[habitName]?.length || 0;
    const completedDays = (habits[habitName] || []).filter(h => h.completed).length;
    const percentage = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;
    
    return {
      name: habitName,
      completed: completedDays,
      total: totalDays,
      percentage
    };
  });

  const CHART_COLORS = ['#d4af37', '#8b6f47', '#6d5435', '#a0825a', '#b8941f'];

  return (
    <div className="development-page">
      <div className="dev-layout">
        {/* Main Content */}
        <div className="dev-main">
          {/* Stats Overview */}
          <div className="stats-overview">
            <Card className="stat-card modern">
              <CardContent className="stat-content">
                <div className="stat-header">
                  <TrendingUp className="stat-icon mood" />
                  <div className="stat-info">
                    <div className="stat-value">{devStats.mood_average || 0}<span className="stat-unit">/10</span></div>
                    <div className="stat-label">Average Mood</div>
                  </div>
                </div>
                <Progress value={(devStats.mood_average || 0) * 10} className="stat-progress mood" />
              </CardContent>
            </Card>

            <Card className="stat-card modern">
              <CardContent className="stat-content">
                <div className="stat-header">
                  <Brain className="stat-icon sleep" />
                  <div className="stat-info">
                    <div className="stat-value">{devStats.sleep_average || 0}<span className="stat-unit">h</span></div>
                    <div className="stat-label">Average Sleep</div>
                  </div>
                </div>
                <Progress value={((devStats.sleep_average || 0) / 10) * 100} className="stat-progress sleep" />
              </CardContent>
            </Card>

            <Card className="stat-card modern">
              <CardContent className="stat-content">
                <div className="stat-header">
                  <Target className="stat-icon habits" />
                  <div className="stat-info">
                    <div className="stat-value">{Object.keys(habits).length}<span className="stat-unit"></span></div>
                    <div className="stat-label">Active Habits</div>
                  </div>
                </div>
                <Progress value={Math.min((Object.keys(habits).length / 10) * 100, 100)} className="stat-progress habits" />
              </CardContent>
            </Card>

            <Card className="stat-card modern">
              <CardContent className="stat-content">
                <div className="stat-header">
                  <BarChart3 className="stat-icon entries" />
                  <div className="stat-info">
                    <div className="stat-value">{devStats.total_entries || 0}<span className="stat-unit"></span></div>
                    <div className="stat-label">Total Entries</div>
                  </div>
                </div>
                <Progress value={Math.min(((devStats.total_entries || 0) / 30) * 100, 100)} className="stat-progress entries" />
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="charts-grid">
            <Card className="chart-card">
              <CardHeader>
                <CardTitle className="chart-title">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Mood & Sleep Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(139, 111, 71, 0.1)" />
                    <XAxis dataKey="date" stroke="#8b6f47" />
                    <YAxis stroke="#8b6f47" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(245, 241, 235, 0.95)',
                        border: '1px solid #d4af37',
                        borderRadius: '8px'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="mood" 
                      stroke="#d4af37" 
                      strokeWidth={3}
                      dot={{ fill: '#d4af37', strokeWidth: 2, r: 4 }}
                      name="Mood"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="sleep" 
                      stroke="#8b6f47" 
                      strokeWidth={3}
                      dot={{ fill: '#8b6f47', strokeWidth: 2, r: 4 }}
                      name="Sleep (hours)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="chart-card">
              <CardHeader>
                <CardTitle className="chart-title">
                  <Target className="w-5 h-5 mr-2" />
                  Habit Completion Rates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={habitCompletionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(139, 111, 71, 0.1)" />
                    <XAxis dataKey="name" stroke="#8b6f47" />
                    <YAxis stroke="#8b6f47" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(245, 241, 235, 0.95)',
                        border: '1px solid #d4af37',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="percentage" fill="#d4af37" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Habit Tracking */}
          <Card className="habits-card">
            <CardHeader className="habits-header">
              <CardTitle className="habits-title">
                <Zap className="w-5 h-5 mr-2" />
                Daily Habits
                <Badge variant="secondary" className="date-badge">
                  {selectedDate.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                  })}
                </Badge>
              </CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsAddingHabit(!isAddingHabit)}
                className="add-habit-button"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Habit
              </Button>
            </CardHeader>
            
            <CardContent>
              {isAddingHabit && (
                <div className="add-habit-form">
                  <Input
                    placeholder="Enter new habit name..."
                    value={newHabit}
                    onChange={(e) => setNewHabit(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addNewHabit()}
                    className="habit-input"
                  />
                  <Button onClick={addNewHabit} size="sm">Add</Button>
                </div>
              )}
              
              <div className="habits-grid">
                {Object.keys(habits).map((habitName) => {
                  const isCompleted = isHabitCompletedOnDate(habitName, selectedDate);
                  const streak = habitStreak[habitName] || 0;
                  
                  return (
                    <div key={habitName} className={`habit-item ${isCompleted ? 'completed' : ''}`}>
                      <div className="habit-content">
                        <Checkbox
                          checked={isCompleted}
                          onCheckedChange={() => toggleHabit(habitName)}
                          className="habit-checkbox"
                        />
                        <div className="habit-info">
                          <span className="habit-name">{habitName}</span>
                          {streak > 0 && (
                            <Badge variant="outline" className="streak-badge">
                              🔥 {streak} day{streak !== 1 ? 's' : ''}
                            </Badge>
                          )}
                        </div>
                      </div>
                      {isCompleted && (
                        <Check className="w-4 h-4 text-green-500 check-icon" />
                      )}
                    </div>
                  );
                })}
                
                {Object.keys(habits).length === 0 && (
                  <div className="no-habits">
                    <p>No habits added yet. Click "Add Habit" to get started!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Calendar */}
          <Card className="calendar-card">
            <CardHeader>
              <CardTitle className="calendar-title">
                <CalendarIcon className="w-5 h-5 mr-2" />
                Habit Calendar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="calendar-container">
                <Calendar
                  onChange={setSelectedDate}
                  value={selectedDate}
                  tileContent={getCalendarTileContent}
                  className="habit-calendar"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="dev-sidebar">
          <TodoList selectedDate={selectedDate.toISOString().split('T')[0]} />
        </div>
      </div>
    </div>
  );
};

export default DevelopmentPage;