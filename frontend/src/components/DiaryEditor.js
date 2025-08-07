import React, { useState, useEffect } from 'react';
import MDEditor from '@uiw/react-md-editor';
import '@uiw/react-md-editor/markdown-editor.css';
import '@uiw/react-markdown-preview/markdown.css';
import { ArrowLeft, Save, Calendar, Tag, Folder, FileText, Wand2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

const DiaryEditor = ({ onBack, editEntry = null }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [isLoading, setSaveLoading] = useState(false);
  const [recentEntries, setRecentEntries] = useState([]);

  useEffect(() => {
    if (editEntry) {
      setTitle(editEntry.title || '');
      setContent(editEntry.content || '');
      setDate(editEntry.date || new Date().toISOString().split('T')[0]);
      setCategory(editEntry.category || '');
      setTags(editEntry.tags ? editEntry.tags.join(', ') : '');
    }
    
    fetchRecentEntries();
  }, [editEntry]);

  const fetchRecentEntries = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/diary-entries?limit=5`);
      const data = await response.json();
      setRecentEntries(data.entries || []);
    } catch (error) {
      console.error('Error fetching recent entries:', error);
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      alert('Please fill in both title and content');
      return;
    }

    setSaveLoading(true);
    try {
      const entryData = {
        title: title.trim(),
        content,
        date,
        category: category.trim(),
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag)
      };

      const method = editEntry ? 'PUT' : 'POST';
      const endpoint = editEntry 
        ? `${API_BASE_URL}/api/diary-entries/${editEntry.id}`
        : `${API_BASE_URL}/api/diary-entries`;

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(entryData),
      });

      if (response.ok) {
        // Show success message
        const successMessage = editEntry ? 'Entry updated successfully!' : 'Entry saved successfully!';
        // You could add a toast notification here
        console.log(successMessage);
        
        // Reset form if creating new entry
        if (!editEntry) {
          setTitle('');
          setContent('');
          setCategory('');
          setTags('');
          setDate(new Date().toISOString().split('T')[0]);
        }
        
        fetchRecentEntries();
      } else {
        throw new Error('Failed to save entry');
      }
    } catch (error) {
      console.error('Error saving entry:', error);
      alert('Failed to save entry. Please try again.');
    } finally {
      setSaveLoading(false);
    }
  };

  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      [{ 'font': [] }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'script': 'sub' }, { 'script': 'super' }],
      ['blockquote', 'code-block'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      [{ 'indent': '-1' }, { 'indent': '+1' }],
      [{ 'direction': 'rtl' }],
      [{ 'align': [] }],
      ['link', 'image', 'video'],
      ['clean']
    ],
  };

  const quillFormats = [
    'header', 'font', 'size',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'script',
    'blockquote', 'code-block',
    'list', 'bullet',
    'indent',
    'direction', 'align',
    'link', 'image', 'video'
  ];

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="diary-editor">
      {/* Header */}
      <div className="editor-header">
        <Button 
          variant="ghost" 
          onClick={onBack}
          className="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Entries
        </Button>
        
        <div className="header-actions">
          <Button 
            onClick={handleSave} 
            disabled={isLoading}
            className="save-button"
          >
            <Save className="w-4 h-4 mr-2" />
            {isLoading ? 'Saving...' : (editEntry ? 'Update Entry' : 'Save Entry')}
          </Button>
        </div>
      </div>

      <div className="editor-layout">
        {/* Main Editor */}
        <div className="editor-main">
          <Card className="editor-card">
            <CardHeader className="editor-card-header">
              <div className="title-section">
                <Wand2 className="w-6 h-6 text-amber-600" />
                <CardTitle className="editor-title">
                  {editEntry ? 'Edit Your Chronicle' : 'New Chronicle Entry'}
                </CardTitle>
              </div>
              
              <div className="entry-metadata">
                <div className="metadata-row">
                  <div className="metadata-item">
                    <Calendar className="w-4 h-4" />
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="date-input"
                    />
                  </div>
                  
                  <div className="metadata-item">
                    <Folder className="w-4 h-4" />
                    <Input
                      placeholder="Category (e.g., Magic, Thoughts)"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="category-input"
                    />
                  </div>
                </div>
                
                <div className="metadata-item full-width">
                  <Tag className="w-4 h-4" />
                  <Input
                    placeholder="Tags (separate with commas)"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="tags-input"
                  />
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="editor-content">
              <div className="title-input-container">
                <Input
                  placeholder="Enter your chronicle title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="entry-title-input"
                />
              </div>
              
              <div className="markdown-editor-container">
                <MDEditor
                  value={content}
                  onChange={(val) => setContent(val || '')}
                  preview="edit"
                  hideToolbar={false}
                  visibleDragBar={false}
                  textareaProps={{
                    placeholder: 'Write your thoughts, discoveries, and magical insights...',
                    style: {
                      fontFamily: 'EB Garamond, serif',
                      fontSize: '1.1rem',
                      lineHeight: '1.7'
                    }
                  }}
                  height={500}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="editor-sidebar">
          <Card className="recent-entries-card">
            <CardHeader>
              <CardTitle className="sidebar-title">
                <FileText className="w-5 h-5 mr-2" />
                Recent Chronicles
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="recent-entries-list">
                {recentEntries.length > 0 ? (
                  recentEntries.map((entry) => (
                    <div key={entry.id} className="recent-entry-item">
                      <h4 className="recent-entry-title">{entry.title}</h4>
                      <div className="recent-entry-meta">
                        <span className="recent-entry-date">
                          {formatDate(entry.date)}
                        </span>
                        {entry.category && (
                          <Badge variant="secondary" className="recent-entry-category">
                            {entry.category}
                          </Badge>
                        )}
                      </div>
                      <div className="recent-entry-preview">
                        {entry.content.replace(/<[^>]*>/g, '').substring(0, 80)}...
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-entries">
                    <p>No recent entries found.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DiaryEditor;