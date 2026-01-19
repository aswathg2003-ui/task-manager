import React, { useState } from 'react';
import api from '../../services/api';
import './Tasks.css';

const TaskItem = ({ task, onEdit, onDelete, onUpdate }) => {
  const [loading, setLoading] = useState(false);

  const handleStatusToggle = async () => {
    setLoading(true);
    try {
      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      await api.put(`/tasks/${task._id}`, { status: newStatus });
      onUpdate();
    } catch (error) {
      console.error('Error updating task status:', error);
      alert('Failed to update task status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`task-item ${task.status === 'completed' ? 'completed' : ''}`}>
      <div className="task-header">
        <input
          type="checkbox"
          checked={task.status === 'completed'}
          onChange={handleStatusToggle}
          disabled={loading}
          className="task-checkbox"
        />
        <h3 className={task.status === 'completed' ? 'strikethrough' : ''}>
          {task.title}
        </h3>
      </div>
      {task.description && (
        <p className={task.status === 'completed' ? 'strikethrough' : ''}>
          {task.description}
        </p>
      )}
      <div className="task-footer">
        <span className={`task-status ${task.status}`}>
          {task.status === 'completed' ? '✓ Completed' : '○ Pending'}
        </span>
        <div className="task-actions">
          <button onClick={() => onEdit(task)} className="btn-edit">
            Edit
          </button>
          <button onClick={() => onDelete(task._id)} className="btn-delete">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskItem;
