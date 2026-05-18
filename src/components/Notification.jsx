import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Info, Bell, X, Loader2 } from 'lucide-react';
import './Notification.css';

const Notification = ({ 
  id, 
  title, 
  message, 
  type = 'info', 
  onClose, 
  duration = 5000 
}) => {
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      
      if (remaining === 0) {
        handleClose();
        clearInterval(timer);
      }
    }, 10);

    return () => clearInterval(timer);
  }, [duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose(id);
    }, 400); // Match CSS transition time
  };

  const getIcon = () => {
    switch (type) {
      case 'success': return <CheckCircle className="notif-icon success" />;
      case 'error': return <XCircle className="notif-icon error" />;
      case 'warning': return <Bell className="notif-icon warning" />;
      case 'loading': return <Loader2 className="notif-icon loading animate-spin" />;
      default: return <Info className="notif-icon info" />;
    }
  };

  return (
    <div className={`notification-card ${type} ${isExiting ? 'exit' : 'enter'}`}>
      <div className="notif-body">
        <div className="notif-icon-container">
          {getIcon()}
        </div>
        <div className="notif-content">
          <h4 className="notif-title">{title}</h4>
          <p className="notif-message">{message}</p>
        </div>
        <button className="notif-close" onClick={handleClose}>
          <X size={16} />
        </button>
      </div>
      <div className="notif-progress-container">
        <div 
          className="notif-progress-bar" 
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default Notification;
