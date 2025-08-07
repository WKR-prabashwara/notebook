import React, { useState, useEffect } from 'react';
import { Calendar, BookOpen, TrendingUp, PlusCircle, Settings, Search, Filter, Tag, Clock, Target, Brain, Moon, Award, Heart, Edit3, Save, X } from 'lucide-react';
import { Card, CardHeader, CardContent, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Badge } from './components/ui/badge';
import { Separator } from './components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Progress } from './components/ui/progress';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

function App() {
  const [activeTab, setActiveTab] = useState('diary');
  const [diaryEntries, setDiaryEntries] = useState([]);
  const [devEntries, setDevEntries] = useState([]);
  const [devStats, setDevStats] = useState({});
  const [isNewEntryOpen, setIsNewEntryOpen] = useState(false);
  const [isNewDevEntryOpen, setIsNewDevEntryOpen] = useState(false);
  const [organizationMethod, setOrganizationMethod] = useState('date');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [editingEntry, setEditingEntry] = useState(null);

  // New diary entry state
  const [newEntry, setNewEntry] = useState({
    title: '',
    content: '',
    date: new Date().toISOString().split('T')[0],
    category: '',
    tags: []
  });

  // New dev entry state
  const [newDevEntry, setNewDevEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    habits: {},
    mood: 5,
    sleep_hours: 8,
    goals_progress: {},
    skills_practiced: [],
    achievements: [],
    daily_reflection: ''
  });

  useEffect(() => {
    fetchDiaryEntries();
    fetchDevEntries();
    fetchDevStats();
  }, []);

  const fetchDiaryEntries = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/diary-entries`);
      const data = await response.json();
      setDiaryEntries(data.entries || []);
    } catch (error) {
      console.error('Error fetching diary entries:', error);
    }
  };

  const fetchDevEntries = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/personal-development`);
      const data = await response.json();
      setDevEntries(data.entries || []);
    } catch (error) {
      console.error('Error fetching dev entries:', error);
    }
  };

  const fetchDevStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/personal-development/stats`);
      const data = await response.json();
      setDevStats(data);
    } catch (error) {
      console.error('Error fetching dev stats:', error);
    }
  };

  const handleCreateDiaryEntry = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/diary-entries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newEntry),
      });
      
      if (response.ok) {
        setNewEntry({
          title: '',
          content: '',
          date: new Date().toISOString().split('T')[0],
          category: '',
          tags: []
        });
        setIsNewEntryOpen(false);
        fetchDiaryEntries();
      }
    } catch (error) {
      console.error('Error creating diary entry:', error);
    }
  };

  const handleCreateDevEntry = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/personal-development`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newDevEntry),
      });
      
      if (response.ok) {
        setNewDevEntry({
          date: new Date().toISOString().split('T')[0],
          habits: {},
          mood: 5,
          sleep_hours: 8,
          goals_progress: {},
          skills_practiced: [],
          achievements: [],
          daily_reflection: ''
        });
        setIsNewDevEntryOpen(false);
        fetchDevEntries();
        fetchDevStats();
      }
    } catch (error) {
      console.error('Error creating dev entry:', error);
    }
  };

  const filteredEntries = diaryEntries.filter(entry => {
    const matchesSearch = entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         entry.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || entry.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="mystical-header">
        <div className="header-content">
          <div className="title-section">
            <BookOpen className="book-icon" />
            <h1 className="app-title">The Spiderwick Chronicles</h1>
            <p className="app-subtitle">Personal Grimoire & Development Tracker</p>
          </div>
          
          <nav className="tab-navigation">
            <Button
              variant={activeTab === 'diary' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('diary')}
              className="nav-button"
            >
              <Edit3 className="w-4 h-4 mr-2" />
              Diary Entries
            </Button>
            <Button
              variant={activeTab === 'development' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('development')}
              className="nav-button"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Development
            </Button>
          </nav>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'diary' && (
          <div className="diary-section">
            {/* Diary Controls */}
            <div className="controls-panel">
              <div className="search-filters">
                <div className="search-bar">
                  <Search className="search-icon" />
                  <Input
                    placeholder="Search your thoughts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>
                
                <Select value={organizationMethod} onValueChange={setOrganizationMethod}>
                  <SelectTrigger className="organization-select">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">By Date</SelectItem>
                    <SelectItem value="category">By Category</SelectItem>
                    <SelectItem value="tags">By Tags</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Dialog open={isNewEntryOpen} onOpenChange={setIsNewEntryOpen}>
                <DialogTrigger asChild>
                  <Button className="create-button">
                    <PlusCircle className="w-4 h-4 mr-2" />
                    New Entry
                  </Button>
                </DialogTrigger>
                <DialogContent className="entry-dialog">
                  <DialogHeader>
                    <DialogTitle>Create New Diary Entry</DialogTitle>
                  </DialogHeader>
                  <div className="entry-form">
                    <Input
                      placeholder="Entry title..."
                      value={newEntry.title}
                      onChange={(e) => setNewEntry({...newEntry, title: e.target.value})}
                      className="title-input"
                    />
                    <Textarea
                      placeholder="Write your thoughts..."
                      value={newEntry.content}
                      onChange={(e) => setNewEntry({...newEntry, content: e.target.value})}
                      className="content-textarea"
                      rows={8}
                    />
                    <div className="form-row">
                      <Input
                        type="date"
                        value={newEntry.date}
                        onChange={(e) => setNewEntry({...newEntry, date: e.target.value})}
                        className="date-input"
                      />
                      <Input
                        placeholder="Category"
                        value={newEntry.category}
                        onChange={(e) => setNewEntry({...newEntry, category: e.target.value})}
                        className="category-input"
                      />
                    </div>
                    <div className="dialog-actions">
                      <Button variant="outline" onClick={() => setIsNewEntryOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateDiaryEntry}>
                        <Save className="w-4 h-4 mr-2" />
                        Save Entry
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Diary Entries */}
            <div className="entries-grid">
              {filteredEntries.map((entry) => (
                <Card key={entry.id} className="diary-card">
                  <CardHeader className="card-header">
                    <div className="entry-meta">
                      <CardTitle className="entry-title">{entry.title}</CardTitle>
                      <div className="entry-date">
                        <Clock className="w-4 h-4 mr-1" />
                        {formatDate(entry.date)}
                      </div>
                    </div>
                    {entry.category && (
                      <Badge variant="secondary" className="category-badge">
                        <Tag className="w-3 h-3 mr-1" />
                        {entry.category}
                      </Badge>
                    )}
                  </CardHeader>
                  <CardContent className="card-content">
                    <div className="entry-preview">
                      {entry.content.substring(0, 200)}
                      {entry.content.length > 200 && '...'}
                    </div>
                    {entry.tags && entry.tags.length > 0 && (
                      <div className="tags-container">
                        {entry.tags.map((tag, index) => (
                          <Badge key={index} variant="outline" className="tag-badge">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'development' && (
          <div className="development-section">
            <div className="dev-controls">
              <Dialog open={isNewDevEntryOpen} onOpenChange={setIsNewDevEntryOpen}>
                <DialogTrigger asChild>
                  <Button className="create-button">
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Track Today
                  </Button>
                </DialogTrigger>
                <DialogContent className="dev-dialog">
                  <DialogHeader>
                    <DialogTitle>Personal Development Tracking</DialogTitle>
                  </DialogHeader>
                  <div className="dev-form">
                    <div className="form-row">
                      <Input
                        type="date"
                        value={newDevEntry.date}
                        onChange={(e) => setNewDevEntry({...newDevEntry, date: e.target.value})}
                        className="date-input"
                      />
                    </div>
                    
                    <div className="mood-section">
                      <label className="form-label">Mood (1-10)</label>
                      <Input
                        type="number"
                        min="1"
                        max="10"
                        value={newDevEntry.mood}
                        onChange={(e) => setNewDevEntry({...newDevEntry, mood: parseInt(e.target.value)})}
                        className="mood-input"
                      />
                    </div>

                    <div className="sleep-section">
                      <label className="form-label">Sleep Hours</label>
                      <Input
                        type="number"
                        step="0.5"
                        min="0"
                        max="24"
                        value={newDevEntry.sleep_hours}
                        onChange={(e) => setNewDevEntry({...newDevEntry, sleep_hours: parseFloat(e.target.value)})}
                        className="sleep-input"
                      />
                    </div>

                    <div className="reflection-section">
                      <label className="form-label">Daily Reflection</label>
                      <Textarea
                        placeholder="How was your day? What did you learn?"
                        value={newDevEntry.daily_reflection}
                        onChange={(e) => setNewDevEntry({...newDevEntry, daily_reflection: e.target.value})}
                        className="reflection-textarea"
                        rows={4}
                      />
                    </div>

                    <div className="dialog-actions">
                      <Button variant="outline" onClick={() => setIsNewDevEntryOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateDevEntry}>
                        <Save className="w-4 h-4 mr-2" />
                        Save Entry
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Stats Dashboard */}
            <div className="stats-grid">
              <Card className="stat-card">
                <CardHeader className="stat-header">
                  <CardTitle className="stat-title">
                    <Heart className="w-5 h-5 mr-2 text-red-500" />
                    Average Mood
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="stat-value">{devStats.mood_average || 0}/10</div>
                  <Progress value={(devStats.mood_average || 0) * 10} className="stat-progress" />
                </CardContent>
              </Card>

              <Card className="stat-card">
                <CardHeader className="stat-header">
                  <CardTitle className="stat-title">
                    <Moon className="w-5 h-5 mr-2 text-blue-500" />
                    Average Sleep
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="stat-value">{devStats.sleep_average || 0}h</div>
                  <Progress value={((devStats.sleep_average || 0) / 10) * 100} className="stat-progress" />
                </CardContent>
              </Card>

              <Card className="stat-card">
                <CardHeader className="stat-header">
                  <CardTitle className="stat-title">
                    <Target className="w-5 h-5 mr-2 text-green-500" />
                    Total Entries
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="stat-value">{devStats.total_entries || 0}</div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Development Entries */}
            <div className="dev-entries">
              <h3 className="section-title">Recent Development Entries</h3>
              <div className="dev-entries-list">
                {devEntries.slice(0, 5).map((entry) => (
                  <Card key={entry.id} className="dev-entry-card">
                    <CardHeader className="dev-entry-header">
                      <div className="dev-entry-date">
                        <Calendar className="w-4 h-4 mr-2" />
                        {formatDate(entry.date)}
                      </div>
                      <div className="dev-entry-metrics">
                        <Badge variant="outline">
                          <Heart className="w-3 h-3 mr-1" />
                          Mood: {entry.mood}/10
                        </Badge>
                        <Badge variant="outline">
                          <Moon className="w-3 h-3 mr-1" />
                          Sleep: {entry.sleep_hours}h
                        </Badge>
                      </div>
                    </CardHeader>
                    {entry.daily_reflection && (
                      <CardContent>
                        <div className="reflection-preview">
                          {entry.daily_reflection.substring(0, 150)}
                          {entry.daily_reflection.length > 150 && '...'}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;