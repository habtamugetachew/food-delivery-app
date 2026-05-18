import React, { createContext, useContext, useState, useCallback } from 'react';
import Notification from '../components/Notification';
import ConfirmModal from '../components/ConfirmModal';

const NotificationContext = createContext();

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [confirmState, setConfirmState] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => {},
        confirmText: 'Confirm',
        type: 'warning'
    });

    const addNotification = useCallback((title, message, type = 'info', duration = 5000) => {
        const id = Date.now() + Math.random();
        setNotifications(prev => [...prev, { id, title, message, type, duration }]);
        return id;
    }, []);

    const removeNotification = useCallback((id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, []);

    const showConfirm = useCallback(({ title, message, onConfirm, confirmText, type = 'warning' }) => {
        setConfirmState({
            isOpen: true,
            title,
            message,
            onConfirm: () => {
                onConfirm();
                setConfirmState(prev => ({ ...prev, isOpen: false }));
            },
            confirmText,
            type
        });
    }, []);

    const closeConfirm = useCallback(() => {
        setConfirmState(prev => ({ ...prev, isOpen: false }));
    }, []);

    return (
        <NotificationContext.Provider value={{ addNotification, removeNotification, showConfirm }}>
            {children}
            <div className="notification-container">
                {notifications.map(n => (
                    <Notification 
                        key={n.id} 
                        {...n} 
                        onClose={removeNotification} 
                    />
                ))}
            </div>
            <ConfirmModal 
                {...confirmState} 
                onCancel={closeConfirm}
            />
        </NotificationContext.Provider>
    );
};
