import React, { useState, useEffect, useRef } from 'react';
import Globe from 'react-globe.gl';
import { Map, Navigation, CheckCircle, Clock, MapPin, Phone, LogOut, Package, RefreshCw, Bell, ChevronRight, Star } from 'lucide-react';
import { listenToOrders, updateOrderStatus } from '../services/db';
import { useNotification } from '../context/NotificationContext';
import './DriverDashboard.css';

const DriverDashboard = ({ user, onLogout }) => {
  const [deliveries, setDeliveries] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [startTime] = useState(new Date(Date.now() - 3600000 * 2.5)); // Mock start 2.5 hours ago
  const [showHistory, setShowHistory] = useState(false);
  const { addNotification } = useNotification();
  const globeRef = useRef();

  useEffect(() => {
    const timerGlobe = setTimeout(() => {
      if (globeRef.current) {
        globeRef.current.controls().autoRotate = true;
        globeRef.current.controls().autoRotateSpeed = 0.8;
        globeRef.current.controls().enableZoom = false;
      }
    }, 100);
    return () => clearTimeout(timerGlobe);
  }, []);

  useEffect(() => {
    const unsubscribe = listenToOrders(setDeliveries);
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, []);

  const handleAction = async (id, newStatus) => {
    await updateOrderStatus(id, newStatus);
    if (newStatus === 'delivered') {
      addNotification('Success', 'Delivery completed successfully!', 'success');
    } else if (newStatus === 'picked_up') {
      addNotification('Route Started', 'Drive safely! Navigation updated.', 'info');
    }
  };

  const handleCall = (customer) => {
    addNotification('Calling', `Connecting to ${customer}...`, 'info', 2000);
  };

  const activeDelivery = deliveries.find(d => d.status === 'picked_up');
  // Driver only sees orders that the admin has marked as "ready"
  const pendingDeliveries = deliveries.filter(d => d.status === 'ready');
  const completedDeliveries = deliveries.filter(d => d.status === 'delivered');

  const getShiftTime = () => {
    const diff = currentTime - startTime;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    return `${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m`;
  };

  return (
    <div className="driver-layout animate-slide-up">
      {/* Driver Header */}
      <header className="driver-header">
        <div className="driver-info">
          <div className="avatar">{user ? user.charAt(0).toUpperCase() : 'D'}</div>
          <div>
            <h2>{user || 'Driver'}</h2>
            <p className="status-badge online"><span className="dot"></span> Online</p>
          </div>
        </div>
        <button className="logout-btn-icon" onClick={onLogout} title="Logout">
          <LogOut size={24} />
        </button>
      </header>

      <main className="driver-main-grid">
        
        {/* Left Column: Operations Map */}
        <section className="operations-view">
          <div className="map-container-premium card">
            <div className="map-header">
              <div>
                <h3>GLOBAL OPERATIONS LIVE MAP</h3>
                <p className="text-muted">FoodExpress - Live Telemetry</p>
              </div>
              <div className="map-controls">
                <Map size={18} />
                <Clock size={18} />
              </div>
            </div>

            <div className="globe-viewport">
              <div className="globe-wrapper-premium" style={{ width: '400px', height: '400px', margin: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 10 }}>
                <Globe
                  ref={globeRef}
                  width={400}
                  height={400}
                  globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                  bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                  backgroundColor="rgba(0,0,0,0)"
                  ringsData={[
                    { lat: 25, lng: 20, maxR: 12, propagationSpeed: 2, repeatPeriod: 1000 }
                  ]}
                  ringColor={() => '#ef4444'}
                  ringMaxRadius="maxR"
                  ringPropagationSpeed="propagationSpeed"
                  ringRepeatPeriod="repeatPeriod"
                  pathsData={[
                    { path: [ [0, -180, 0.5], [45, -90, 0.5], [0, 0, 0.5], [-45, 90, 0.5], [0, 180, 0.5] ] },
                    { path: [ [-45, -180, 0.3], [0, -90, 0.3], [45, 0, 0.3], [0, 90, 0.3], [-45, 180, 0.3] ] }
                  ]}
                  pathColor={() => 'rgba(239, 68, 68, 0.4)'}
                  pathDashLength={0.05}
                  pathDashGap={0.05}
                  pathDashAnimateTime={10000}
                />
              </div>

              {/* Map Floating UI */}
              <div className="telemetry-panel">
                <div className="telemetry-item"><span>CYCLE</span> <span>2465</span></div>
                <div className="telemetry-item"><span>TIME</span> <span>{currentTime.toLocaleTimeString()}</span></div>
              </div>

              <div className="logistics-events">
                <h4>KEY LOGISTICS EVENTS</h4>
                <div className="event"><span>DR-22 Assigned</span> <span className="time">12:45</span></div>
                <div className="event"><span>HUB-1 Ready</span> <span className="time">13:02</span></div>
              </div>
            </div>

            {/* Bottom Stats Row */}
            <div className="operations-stats">
              <div className="op-stat-card">
                <span className="label">Active Orders</span>
                <div className="value-group">
                  <span className="value">{deliveries.length}</span>
                  <span className="trend positive">+12.3%</span>
                </div>
              </div>
              <div className="op-stat-card">
                <span className="label">Pending</span>
                <span className="value">{pendingDeliveries.length}</span>
              </div>
              <div className="op-stat-card">
                <span className="label">Delivered Today</span>
                <span className="value">689</span>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Order Management */}
        <section className="orders-sidebar">
          <div className="orders-container card">
            <div className="section-header">
              <h3>ACTIVE ORDERS</h3>
              <span className="count-badge">{pendingDeliveries.length + (activeDelivery ? 1 : 0)}</span>
            </div>

            <div className="orders-list-premium">
              {/* Active Delivery if exists */}
              {activeDelivery && (
                <div className="order-card-premium active-task animate-pulse-border">
                  <div className="order-card-header">
                    <span className="order-tag">Order #{activeDelivery.id.substring(0,5)}</span>
                    <span className="status-pill delivering">DELIVERING</span>
                  </div>
                  <div className="order-card-body">
                    <div className="info-row">
                      <span className="label">Customer</span>
                      <span className="value">{activeDelivery.customer}</span>
                    </div>
                    <div className="info-row">
                      <span className="label">Status</span>
                      <span className="value accent-cyan">En Route</span>
                    </div>
                  </div>
                  <div className="order-card-actions">
                    <button className="btn-outline-sm" onClick={() => handleCall(activeDelivery.customer)}>Details</button>
                    <button className="btn-primary-sm" onClick={() => handleAction(activeDelivery.id, 'delivered')}>Finish</button>
                  </div>
                </div>
              )}

              {/* Pending Deliveries */}
              {pendingDeliveries.map(delivery => (
                <div key={delivery.id} className="order-card-premium">
                  <div className="order-card-header">
                    <span className="order-tag">Order #{delivery.id.substring(0,5)}</span>
                    <span className="status-pill preparing">READY</span>
                  </div>
                  <div className="order-card-body">
                    <div className="info-row">
                      <span className="label">Customer</span>
                      <span className="value">{delivery.customer}</span>
                    </div>
                    <div className="info-row">
                      <span className="label">Location</span>
                      <span className="value">{delivery.address?.substring(0, 20)}...</span>
                    </div>
                  </div>
                  <div className="order-card-actions">
                    <button className="btn-outline-sm">Details</button>
                    <button className="btn-primary-sm" onClick={() => handleAction(delivery.id, 'picked_up')}>Pick Up</button>
                  </div>
                </div>
              ))}

              {pendingDeliveries.length === 0 && !activeDelivery && (
                <div className="empty-orders">
                  <Bell size={32} className="text-gray" />
                  <p>All caught up! Waiting for new orders.</p>
                </div>
              )}
            </div>
          </div>

          <div className="menu-management-preview card">
             <div className="section-header">
                <h3>LOGISTICS HUB</h3>
                <div className="dots">•••</div>
             </div>
             <div className="menu-stats-mini">
                <div className="menu-item-mini clickable animate-fade-in delay-1" onClick={() => setShowHistory(!showHistory)}>
                   <div className="item-thumb" style={{background: 'rgba(6, 182, 212, 0.1)', color: '#06b6d4'}}><Package size={16}/></div>
                   <div className="item-info">
                      <span>Delivery History</span>
                      <p>View {completedDeliveries.length} completed</p>
                   </div>
                   <ChevronRight size={16} className={`text-gray transition-transform ${showHistory ? 'rotate-90' : ''}`} />
                </div>
                
                {showHistory && (
                  <div className="mini-history-list animate-slide-down">
                    {completedDeliveries.slice(0, 5).map(order => (
                      <div key={order.id} className="mini-history-item">
                         <span>Order #{order.id.substring(0,5)}</span>
                         <span className="mini-price accent-cyan">{order.total} ETB</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="menu-item-mini clickable animate-fade-in delay-2" onClick={() => addNotification('Performance', 'Your current rating is based on the last 50 deliveries.', 'info')}>
                   <div className="item-thumb" style={{background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7'}}><Star size={16}/></div>
                   <div className="item-info">
                      <span>Service Rating</span>
                      <p>4.9 Avg. Rating</p>
                   </div>
                   <ChevronRight size={16} className="text-gray" />
                </div>

                <div className="menu-item-mini animate-fade-in delay-3">
                   <div className="item-thumb" style={{background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444'}}><Clock size={16}/></div>
                   <div className="item-info">
                      <span>Shift Hours</span>
                      <p>{getShiftTime()} online</p>
                   </div>
                   <div className="live-pulse"></div>
                </div>
             </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default DriverDashboard;
