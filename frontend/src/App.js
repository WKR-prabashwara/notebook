import React, { useState, useEffect } from 'react';
import { Calendar, BookOpen, TrendingUp, PlusCircle, Search, Filter, Tag, Clock, Edit3, Save, X, Grid3X3, List, Eye } from 'lucide-react';
import { Card, CardHeader, CardContent, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Badge } from './components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import DiaryEditor from './components/DiaryEditor';
import DevelopmentPage from './components/DevelopmentPage';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

function App() {
  const [activeTab, setActiveTab] = useState('diary');
  const [currentView, setCurrentView] = useState('list'); // 'diary', 'development', 'editor'
  const [diaryEntries, setDiaryEntries] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [organizationMethod, setOrganizationMethod] = useState('date');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [editingEntry, setEditingEntry] = useState(null);

  useEffect(() => {
    if (activeTab === 'diary') {
      fetchDiaryEntries();
    }
  }, [activeTab]);

  const fetchDiaryEntries = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/diary-entries`);
      const data = await response.json();
      setDiaryEntries(data.entries || []);
    } catch (error) {
      console.error('Error fetching diary entries:', error);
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

  const handleEditEntry = (entry) => {
    setEditingEntry(entry);
    setCurrentView('editor');
  };

  const handleViewEntry = (entry) => {
    setEditingEntry(entry);
    setCurrentView('view');
  };

  const handleBackToList = () => {
    setCurrentView('list');
    setEditingEntry(null);
    fetchDiaryEntries(); // Refresh entries
  };

  const renderDiaryEntries = () => {
    if (viewMode === 'list') {
      return (
        <div className="entries-list">
          {filteredEntries.map((entry) => (
            <Card key={entry.id} className="diary-card list-view">
              <CardHeader className="card-header-list">
                <div className="entry-meta-list">
                  <CardTitle className="entry-title-list">{entry.title}</CardTitle>
                  <div className="entry-actions">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleViewEntry(entry)}
                      className="action-button"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditEntry(entry)}
                      className="action-button"
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="entry-meta-secondary">
                  <div className="entry-date-list">
                    <Clock className="w-4 h-4 mr-1" />
                    {formatDate(entry.date)}
                  </div>
                  {entry.category && (
                    <Badge variant="secondary" className="category-badge-list">
                      <Tag className="w-3 h-3 mr-1" />
                      {entry.category}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="card-content-list">
                <div className="entry-preview-list">
                  {entry.content.replace(/<[^>]*>/g, '').substring(0, 150)}
                  {entry.content.length > 150 && '...'}
                </div>
                {entry.tags && entry.tags.length > 0 && (
                  <div className="tags-container-list">
                    {entry.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="tag-badge-list">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      );
    }

    return (
      <div className="entries-grid">
        {filteredEntries.map((entry) => (
          <Card key={entry.id} className="diary-card grid-view">
            <CardHeader className="card-header">
              <div className="entry-meta">
                <CardTitle className="entry-title">{entry.title}</CardTitle>
                <div className="entry-actions">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewEntry(entry)}
                    className="action-button"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditEntry(entry)}
                    className="action-button"
                  >
                    <Edit3 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="entry-date">
                <Clock className="w-4 h-4 mr-1" />
                {formatDate(entry.date)}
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
                {entry.content.replace(/<[^>]*>/g, '').substring(0, 200)}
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
    );
  };

  const renderEntryView = () => {
    if (!editingEntry) return null;

    return (
      <div className="entry-view">
        <div className="entry-view-header">
          <Button 
            variant="ghost" 
            onClick={handleBackToList}
            className="back-button"
          >
            <X className="w-4 h-4 mr-2" />
            Close
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setCurrentView('editor')}
            className="edit-button"
          >
            <Edit3 className="w-4 h-4 mr-2" />
            Edit Entry
          </Button>
        </div>
        
        <Card className="entry-view-card">
          <CardHeader className="entry-view-card-header">
            <CardTitle className="entry-view-title">{editingEntry.title}</CardTitle>
            <div className="entry-view-meta">
              <div className="entry-view-date">
                <Clock className="w-4 h-4 mr-1" />
                {formatDate(editingEntry.date)}
              </div>
              {editingEntry.category && (
                <Badge variant="secondary" className="entry-view-category">
                  <Tag className="w-3 h-3 mr-1" />
                  {editingEntry.category}
                </Badge>
              )}
            </div>
            {editingEntry.tags && editingEntry.tags.length > 0 && (
              <div className="entry-view-tags">
                {editingEntry.tags.map((tag, index) => (
                  <Badge key={index} variant="outline" className="entry-view-tag">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </CardHeader>
          <CardContent className="entry-view-content">
            <div 
              className="entry-view-body"
              dangerouslySetInnerHTML={{ __html: editingEntry.content }}
            />
          </CardContent>
        </Card>
      </div>
    );
  };

  if (currentView === 'editor') {
    return (
      <div className="app-container">
        <DiaryEditor 
          onBack={handleBackToList}
          editEntry={editingEntry}
        />
      </div>
    );
  }

  if (currentView === 'view') {
    return (
      <div className="app-container">
        <header className="mystical-header">
          <div className="header-content">
            <div className="title-section">
              <BookOpen className="book-icon" />
              <h1 className="app-title">The Spiderwick Chronicles</h1>
              <p className="app-subtitle">Personal Grimoire & Development Tracker</p>
            </div>
          </div>
        </header>
        <main className="main-content">
          {renderEntryView()}
        </main>
      </div>
    );
  }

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
                    <Filter className="w-4 h-4 mr-1" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">By Date</SelectItem>
                    <SelectItem value="category">By Category</SelectItem>
                    <SelectItem value="tags">By Tags</SelectItem>
                  </SelectContent>
                </Select>

                {/* View Toggle */}
                <div className="view-toggle">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="view-button"
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="view-button"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <Button 
                onClick={() => setCurrentView('editor')}
                className="create-button"
              >
                <PlusCircle className="w-4 h-4 mr-2" />
                New Entry
              </Button>
            </div>

            {/* Diary Entries */}
            {filteredEntries.length > 0 ? (
              renderDiaryEntries()
            ) : (
              <div className="no-entries">
                <Card className="empty-state-card">
                  <CardContent className="empty-state-content">
                    <BookOpen className="empty-state-icon" />
                    <h3 className="empty-state-title">No diary entries yet</h3>
                    <p className="empty-state-description">
                      Start your mystical journey by writing your first chronicle entry.
                    </p>
                    <Button 
                      onClick={() => setCurrentView('editor')}
                      className="empty-state-button"
                    >
                      <PlusCircle className="w-4 h-4 mr-2" />
                      Create First Entry
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        )}

        {activeTab === 'development' && (
          <DevelopmentPage />
        )}
      </main>
    </div>
  );
}

export default App;