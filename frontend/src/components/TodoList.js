import React, { useState, useEffect } from 'react';
import { Plus, Check, X, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

const TodoList = ({ selectedDate }) => {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [newTodoPriority, setNewTodoPriority] = useState('medium');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, [selectedDate]);

  const fetchTodos = async () => {
    try {
      const params = selectedDate ? `?date=${selectedDate}` : '';
      const response = await fetch(`${API_BASE_URL}/api/todos${params}`);
      const data = await response.json();
      setTodos(data.todos || []);
    } catch (error) {
      console.error('Error fetching todos:', error);
    }
  };

  const addTodo = async () => {
    if (!newTodo.trim()) return;

    setIsLoading(true);
    try {
      const todoData = {
        text: newTodo.trim(),
        priority: newTodoPriority,
        date: selectedDate || new Date().toISOString().split('T')[0],
        completed: false
      };

      const response = await fetch(`${API_BASE_URL}/api/todos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(todoData),
      });

      if (response.ok) {
        setNewTodo('');
        setNewTodoPriority('medium');
        fetchTodos();
      }
    } catch (error) {
      console.error('Error adding todo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTodo = async (todoId, currentStatus) => {
    try {
      const todoToUpdate = todos.find(t => t.id === todoId);
      const updatedTodo = { ...todoToUpdate, completed: !currentStatus };

      const response = await fetch(`${API_BASE_URL}/api/todos/${todoId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedTodo),
      });

      if (response.ok) {
        fetchTodos();
      }
    } catch (error) {
      console.error('Error toggling todo:', error);
    }
  };

  const deleteTodo = async (todoId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/todos/${todoId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchTodos();
      }
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high':
        return <AlertCircle className="w-3 h-3 text-red-500" />;
      case 'medium':
        return <Clock className="w-3 h-3 text-yellow-500" />;
      case 'low':
        return <CheckCircle2 className="w-3 h-3 text-green-500" />;
      default:
        return <Clock className="w-3 h-3 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-red-200 bg-red-50';
      case 'medium':
        return 'border-yellow-200 bg-yellow-50';
      case 'low':
        return 'border-green-200 bg-green-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const completedTodos = todos.filter(todo => todo.completed);
  const activeTodos = todos.filter(todo => !todo.completed);

  return (
    <Card className="todo-card">
      <CardHeader className="todo-header">
        <CardTitle className="todo-title">
          <CheckCircle2 className="w-5 h-5 mr-2 text-green-600" />
          Daily Tasks
        </CardTitle>
        <div className="todo-stats">
          <Badge variant="outline" className="stats-badge">
            {completedTodos.length}/{todos.length} completed
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="todo-content">
        {/* Add new todo */}
        <div className="add-todo-section">
          <div className="todo-input-group">
            <Input
              placeholder="Add a new task..."
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTodo()}
              className="todo-input"
            />
            <Select value={newTodoPriority} onValueChange={setNewTodoPriority}>
              <SelectTrigger className="priority-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button 
            onClick={addTodo} 
            disabled={isLoading || !newTodo.trim()}
            className="add-todo-button"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Active todos */}
        <div className="todos-list">
          {activeTodos.length > 0 && (
            <div className="active-todos">
              <h4 className="todos-section-title">Active Tasks</h4>
              {activeTodos.map((todo) => (
                <div 
                  key={todo.id} 
                  className={`todo-item ${getPriorityColor(todo.priority)}`}
                >
                  <div className="todo-content-row">
                    <button
                      onClick={() => toggleTodo(todo.id, todo.completed)}
                      className="todo-checkbox"
                    >
                      <div className="checkbox-inner"></div>
                    </button>
                    <div className="todo-text-content">
                      <span className="todo-text">{todo.text}</span>
                      <div className="todo-meta">
                        {getPriorityIcon(todo.priority)}
                        <span className="priority-text">{todo.priority}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="delete-todo-button"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Completed todos */}
          {completedTodos.length > 0 && (
            <div className="completed-todos">
              <h4 className="todos-section-title completed-title">
                Completed ({completedTodos.length})
              </h4>
              {completedTodos.map((todo) => (
                <div key={todo.id} className="todo-item completed">
                  <div className="todo-content-row">
                    <button
                      onClick={() => toggleTodo(todo.id, todo.completed)}
                      className="todo-checkbox checked"
                    >
                      <Check className="w-3 h-3 text-white" />
                    </button>
                    <div className="todo-text-content">
                      <span className="todo-text completed-text">{todo.text}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="delete-todo-button"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {todos.length === 0 && (
            <div className="no-todos">
              <p>No tasks for today. Add your first task above!</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default TodoList;