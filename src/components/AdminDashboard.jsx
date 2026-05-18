import React, { useState, useEffect } from 'react';
import { LayoutDashboard, ShoppingBag, Users, Settings, LogOut, Clock, MapPin, Phone, Search, CheckCircle, Edit, Trash2, X, Utensils, Database, Car, RefreshCw, Zap } from 'lucide-react';
import { listenToOrders, updateOrderStatus, listenToMenuItems, addMenuItem, updateMenuItem, deleteMenuItem, updateAllMenuItemPrices, listenToCustomers, updateCustomer, deleteCustomer, seedMockData, clearAndSeedMenu, listenToDrivers, createDriver, updateDriver, deleteDriver } from '../services/db';
import { useNotification } from '../context/NotificationContext';
import './AdminDashboard.css';

const AdminDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [drivers, setDrivers] = useState([]);

  const [ordersSearch, setOrdersSearch] = useState('');
  const [customersSearch, setCustomersSearch] = useState('');
  const [driversSearch, setDriversSearch] = useState('');
  const { addNotification, showConfirm } = useNotification();

  // Edit States
  const [editingMenuId, setEditingMenuId] = useState(null);
  const [editingCustomerId, setEditingCustomerId] = useState(null);
  const [editingDriverId, setEditingDriverId] = useState(null);

  useEffect(() => {
    const unsubOrders = listenToOrders(setOrders);
    const unsubMenu = listenToMenuItems(setMenuItems);
    const unsubCustomers = listenToCustomers(setCustomers);
    const unsubDrivers = listenToDrivers(setDrivers);
    
    return () => {
      unsubOrders();
      unsubMenu();
      unsubCustomers();
      unsubDrivers();
    };
  }, []);

  // Handlers for Dashboard
  const handleStatusChange = async (id, newStatus) => {
    await updateOrderStatus(id, newStatus);
    addNotification("Status Updated", `Order #${id.substring(0,6)} is now ${newStatus.toUpperCase()}`, 'success');
  };

  // Handlers for Menu Items
  const handleMenuDelete = (id) => {
    showConfirm({
      title: 'Delete Menu Item?',
      message: 'Are you sure you want to remove this item? This action cannot be undone.',
      confirmText: 'Delete Item',
      type: 'warning',
      onConfirm: async () => {
        await deleteMenuItem(id);
        addNotification("Item Deleted", "Menu item removed successfully", 'error');
      }
    });
  };

  const handleMenuSave = async (e, id) => {
    e.preventDefault();
    const newName = e.target.name.value;
    const newPrice = parseFloat(e.target.price.value);
    const newCategory = e.target.category.value;
    const newStatus = e.target.status.value;
    await updateMenuItem(id, { name: newName, price: newPrice, category: newCategory, status: newStatus });
    setEditingMenuId(null);
    addNotification("Item Saved", `${newName} updated successfully`, 'success');
  };

  // Handlers for Customers
  const handleCustomerDelete = (id) => {
    showConfirm({
      title: 'Remove Customer?',
      message: 'Are you sure you want to delete this customer record?',
      confirmText: 'Remove',
      onConfirm: async () => {
        await deleteCustomer(id);
        addNotification("Customer Removed", "Customer data deleted", 'error');
      }
    });
  };

  const handleCustomerSave = async (e, id) => {
    e.preventDefault();
    const newName = e.target.name.value;
    const newEmail = e.target.email.value;
    const newDisplay = e.target.display.value;
    await updateCustomer(id, { name: newName, email: newEmail, display: newDisplay });
    setEditingCustomerId(null);
    addNotification("Customer Updated", `${newName}'s profile has been updated`, 'success');
  };

  // Handlers for Drivers
  const handleDriverDelete = (id) => {
    showConfirm({
      title: 'Remove Driver?',
      message: 'Are you sure you want to remove this driver from the fleet?',
      confirmText: 'Remove Driver',
      onConfirm: async () => {
        await deleteDriver(id);
        addNotification("Driver Removed", "Driver has been deleted", 'error');
      }
    });
  };

  const handleDriverSave = async (e, id) => {
    e.preventDefault();
    const newName = e.target.name.value;
    await updateDriver(id, { 
      name: newName, 
      email: e.target.email.value, 
      status: e.target.status.value 
    });
    setEditingDriverId(null);
    addNotification("Driver Updated", `${newName}'s information saved`, 'success');
  };

  const saveSettings = (e) => {
    e.preventDefault();
    addNotification("Settings Saved", "Your restaurant preferences have been updated", 'success');
  };

  const handleSeedData = async () => {
    await seedMockData();
    addNotification("Data Seeded", "Mock data successfully added to Firebase!", 'success');
  };

  const handleBulkPriceUpdate = async () => {
    try {
      await updateAllMenuItemPrices(0);
      addNotification("Prices Updated", "All item prices have been verified.", 'success');
    } catch (error) {
      addNotification("Update Failed", "Error updating prices: " + error.message, 'error');
    }
  };

  const handleResetMenu = () => {
    showConfirm({
      title: 'Reset Entire Menu?',
      message: 'This will delete all current menu items and replace them with a realistic priced menu matching Ethiopia\'s current cost of living. Continue?',
      confirmText: 'Reset & Update',
      type: 'warning',
      onConfirm: async () => {
        try {
          await clearAndSeedMenu();
          addNotification("Menu Reset", "Menu has been updated with realistic local prices!", 'success');
        } catch (error) {
          addNotification("Reset Failed", error.message, 'error');
        }
      }
    });
  };

  const filteredOrders = orders.filter(o => 
    o.customer?.toLowerCase().includes(ordersSearch.toLowerCase()) || 
    o.id.toLowerCase().includes(ordersSearch.toLowerCase())
  );

  const filteredCustomers = customers.filter(c => 
    c.name?.toLowerCase().includes(customersSearch.toLowerCase()) ||
    c.email?.toLowerCase().includes(customersSearch.toLowerCase())
  );

  const filteredDrivers = drivers.filter(d => 
    d.name?.toLowerCase().includes(driversSearch.toLowerCase()) ||
    d.email?.toLowerCase().includes(driversSearch.toLowerCase())
  );

  const renderContent = () => {
    if (activeTab === 'dashboard') {
      return (
        <>
          <header className="topbar">
            <div>
              <h1>Live Order Board</h1>
              <p className="text-gray">Manage your kitchen workflow efficiently.</p>
            </div>
            <div className="quick-stats">
              <div className="stat card"><span>Revenue today</span><h3>{orders.filter(o => o.status === 'delivered').reduce((acc, curr) => acc + (curr.total || 0), 0).toFixed(2)} ETB</h3></div>
              <div className="stat card"><span>Active Orders</span><h3 className="primary-text">{orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length}</h3></div>
            </div>
          </header>

          <div className="kanban-board">
            {/* Column: New Orders */}
            <div className="kanban-col">
              <div className="col-header">
                <h3><span className="dot dot-new"></span> New Orders</h3>
              </div>
              <div className="col-content">
                {orders.filter(o => o.status === 'new').map(order => (
                  <div key={order.id} className="order-card card">
                    <div className="order-image-wrapper">
                      <img 
                        src={order.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop'} 
                        alt="Food" 
                        className="order-image" 
                        onError={(e) => {
                          e.target.onerror = null; 
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop';
                        }}
                      />
                    </div>
                    <div className="order-details">
                      <div className="order-header">
                        <span className="order-id">#{order.id.substring(0,6)}</span>
                        <span className="order-time"><Clock size={14}/> {order.time || 'Just now'}</span>
                      </div>
                      <h4>{order.customer}</h4>
                      <p className="order-items">{order.items}</p>
                      <div className="order-actions">
                        <button className="btn-action accept" onClick={() => handleStatusChange(order.id, 'prep')}>Accept</button>
                        <button className="btn-action decline" onClick={() => handleStatusChange(order.id, 'cancelled')}>Decline</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column: Preparing */}
            <div className="kanban-col">
              <div className="col-header">
                <h3><span className="dot dot-prep"></span> Preparing</h3>
              </div>
              <div className="col-content">
                {orders.filter(o => o.status === 'prep').map(order => (
                  <div key={order.id} className="order-card card">
                    <div className="order-image-wrapper">
                      <img 
                        src={order.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop'} 
                        alt="Food" 
                        className="order-image" 
                        onError={(e) => {
                          e.target.onerror = null; 
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop';
                        }}
                      />
                    </div>
                    <div className="order-details">
                      <div className="order-header">
                        <span className="order-id">#{order.id.substring(0,6)}</span>
                        <span className="order-time"><Clock size={14}/> {order.time || 'Just now'}</span>
                      </div>
                      <h4>{order.customer}</h4>
                      <p className="order-items">{order.items}</p>
                      <div className="order-actions">
                        <button className="btn-action ready" onClick={() => handleStatusChange(order.id, 'ready')}>Mark Ready</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column: Ready for Delivery */}
            <div className="kanban-col">
              <div className="col-header">
                <h3><span className="dot dot-ready"></span> Out for Delivery / Picked Up</h3>
              </div>
              <div className="col-content">
                {orders.filter(o => o.status === 'ready' || o.status === 'picked_up').map(order => (
                  <div key={order.id} className="order-card card">
                    <div className="order-image-wrapper">
                      <img 
                        src={order.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop'} 
                        alt="Food" 
                        className="order-image" 
                        onError={(e) => {
                          e.target.onerror = null; 
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop';
                        }}
                      />
                    </div>
                    <div className="order-details">
                      <div className="order-header">
                        <span className="order-id">#{order.id.substring(0,6)}</span>
                        <span className="order-time"><Clock size={14}/> {order.time || 'Just now'}</span>
                      </div>
                      <h4>{order.customer}</h4>
                      <p className="order-items">{order.items}</p>
                      <div className="delivery-info">
                        <span><MapPin size={12}/> {order.address || '123 Main St.'}</span>
                        <span><Phone size={12}/> Status: {order.status === 'picked_up' ? 'With Driver' : 'Waiting Driver'}</span>
                      </div>
                      <div className="order-actions" style={{marginTop: '15px'}}>
                        <button className="btn-action accept" onClick={() => handleStatusChange(order.id, 'delivered')}>Force Delivered</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      );
    }

    if (activeTab === 'menu') {
      return (
        <div className="tab-content animate-slide-up">
          <header className="topbar">
            <div>
              <h1>Menu Management</h1>
              <p className="text-gray">Update prices, edit names, or delete items.</p>
            </div>
            {menuItems.length === 0 && (
              <button className="btn-secondary" onClick={handleSeedData}>
                <Database size={16}/> Load Sample Data
              </button>
            )}
          </header>

          <div className="card list-container" style={{marginBottom: '20px', padding: '20px'}}>
             <h3 style={{marginBottom: '15px'}}>Add New Menu Item</h3>
             <form style={{display: 'flex', gap: '15px', alignItems: 'center'}} onSubmit={async (e) => {
               e.preventDefault();
               const newItem = {
                 name: e.target.name.value,
                 price: parseFloat(e.target.price.value),
                 category: e.target.category.value,
                 status: e.target.status.value,
                 notification: e.target.notification.value || '',
                 image: e.target.image.value || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c',
                 rating: 5.0,
                 prepTime: '15 min'
               };
               
                 
                 
               
               await addMenuItem(newItem);
               e.target.reset();
               addNotification("Item Added", `${newItem.name} is now on the menu!`, 'success');
             }}>
               <input name="name" placeholder="Item Name" className="table-input" style={{flex: 2}} required />
               <input type="number" step="0.01"  name="price" placeholder="Price (ETB)" className="table-input" style={{flex: 1}} required />
               <select name="category" className="table-select" style={{flex: 1}}>
                 <option value="Burgers">Burgers</option>
                 <option value="Pizza">Pizza</option>
                 <option value="Healthy">Healthy</option>
                 <option value="Drinks">Drinks</option>
                 <option value="Desserts">Desserts</option>
               </select>
               <input name="image" placeholder="Image URL (Optional)" className="table-input" style={{flex: 2}} />
               <select name="status" className="table-select" style={{flex: 1}}>
                 <option value="Available">Available</option>
                 <option value="Sold Out">Sold Out</option>
               </select>
               <input name="notification" placeholder="Notification (e.g. Alkoal)" className="table-input" style={{flex: 1}} />
               <button type="submit" className="btn-primary" style={{padding: '12px 20px', borderRadius: '8px'}}>Add</button>
             </form>
          </div>

          <div className="card list-container">
             <table className="data-table">
               <thead>
                 <tr>
                   <th>Item Name</th>
                   <th>Category</th>
                   <th>Price (ETB)</th>
                   <th>Status</th>
                   <th>Notification</th>
                   <th>Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {menuItems.map(item => (
                   editingMenuId === item.id ? (
                     <tr key={item.id}>
                       <td colSpan="6">
                         <form style={{display: 'flex', gap: '15px', alignItems: 'center'}} onSubmit={(e) => handleMenuSave(e, item.id)}>
                           <input name="name" defaultValue={item.name} className="table-input" style={{flex: 2}} required />
                           <select name="category" defaultValue={item.category || 'Burgers'} className="table-select" style={{flex: 1.5}}>
                             <option value="Burgers">Burgers</option>
                             <option value="Pizza">Pizza</option>
                             <option value="Healthy">Healthy</option>
                             <option value="Drinks">Drinks</option>
                             <option value="Desserts">Desserts</option>
                           </select>
                           <input type="number" step="0.01" min="10" name="price" defaultValue={item.price} className="table-input" style={{flex: 1}} required />
                           <select name="status" defaultValue={item.status} className="table-select" style={{flex: 1}}>
                             <option value="Available">Available</option>
                             <option value="Sold Out">Sold Out</option>
                           </select>
                           <input name="notification" defaultValue={item.notification || ''} placeholder="Notification" className="table-input" style={{flex: 1}} />
                           <div className="action-btns">
                             <button type="submit" className="btn-icon save" title="Save"><CheckCircle size={18}/></button>
                             <button type="button" className="btn-icon" onClick={() => setEditingMenuId(null)}><X size={18}/></button>
                           </div>
                         </form>
                       </td>
                     </tr>
                   ) : (
                     <tr key={item.id}>
                       <td className="primary-text font-bold">{item.name}</td>
                       <td><span style={{background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '12px', fontSize: '13px'}}>{item.category || 'N/A'}</span></td>
                       <td>{parseFloat(item.price).toFixed(2)} ETB</td>
                       <td>
                         <span className={`status-badge ${item.status === 'Available' ? 'active' : 'regular'}`}>
                           {item.status}
                         </span>
                       </td>
                       <td className="text-gray" style={{fontSize: '13px'}}>{item.notification || '-'}</td>
                       <td>
                         <div className="action-btns">
                           <button className="btn-icon edit" onClick={() => setEditingMenuId(item.id)}><Edit size={16}/></button>
                           <button className="btn-icon delete" onClick={() => handleMenuDelete(item.id)}><Trash2 size={16}/></button>
                         </div>
                       </td>
                     </tr>
                   )
                 ))}
                 {menuItems.length === 0 && (
                   <tr><td colSpan="5" className="text-center text-gray py-4">No menu items found. Click 'Load Sample Data' above.</td></tr>
                 )}
               </tbody>
             </table>
          </div>
        </div>
      );
    }

    if (activeTab === 'orders') {
      return (
        <div className="tab-content animate-slide-up">
          <header className="topbar">
            <div>
              <h1>All Orders</h1>
              <p className="text-gray">View and manage all past and present orders.</p>
            </div>
            <div className="search-box">
               <Search size={18} />
               <input 
                 type="text" 
                 placeholder="Search by ID or customer..." 
                 value={ordersSearch}
                 onChange={(e) => setOrdersSearch(e.target.value)}
               />
            </div>
          </header>
          <div className="card list-container">
             <table className="data-table">
               <thead>
                 <tr>
                   <th>Order ID</th>
                   <th>Customer</th>
                   <th>Items</th>
                   <th>Status</th>
                   <th>Time</th>
                 </tr>
               </thead>
               <tbody>
                 {filteredOrders.length > 0 ? filteredOrders.map(order => (
                   <tr key={order.id}>
                     <td className="primary-text font-bold">#{order.id.substring(0,8)}</td>
                     <td>{order.customer}</td>
                     <td>{order.items}</td>
                     <td>
                       <span className={`status-badge ${order.status}`}>
                         {order.status.toUpperCase()}
                       </span>
                     </td>
                     <td>{new Date(order.createdAt).toLocaleTimeString()}</td>
                   </tr>
                 )) : (
                   <tr>
                     <td colSpan="5" style={{textAlign: 'center', padding: '30px', color: 'var(--text-gray)'}}>No orders found.</td>
                   </tr>
                 )}
               </tbody>
             </table>
          </div>
        </div>
      );
    }

    if (activeTab === 'customers') {
      return (
        <div className="tab-content animate-slide-up">
          <header className="topbar">
            <div>
              <h1>Customers</h1>
              <p className="text-gray">Manage and edit your customer base.</p>
            </div>
            <div className="search-box">
               <Search size={18} />
               <input 
                 type="text" 
                 placeholder="Search customers..." 
                 value={customersSearch}
                 onChange={(e) => setCustomersSearch(e.target.value)}
               />
            </div>
          </header>
          <div className="card list-container">
             <table className="data-table">
               <thead>
                 <tr>
                   <th>Name</th>
                   <th>Email</th>
                   <th>Total Orders</th>
                   <th>Status</th>
                   <th>Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {filteredCustomers.length > 0 ? filteredCustomers.map((c) => (
                   editingCustomerId === c.id ? (
                    <tr key={c.id}>
                       <td colSpan="5">
                         <form style={{display: 'flex', gap: '15px', alignItems: 'center'}} onSubmit={(e) => handleCustomerSave(e, c.id)}>
                           <input name="name" defaultValue={c.name} className="table-input" style={{flex: 2}} required />
                           <input type="email" name="email" defaultValue={c.email} className="table-input" style={{flex: 2}} required />
                           <select name="display" defaultValue={c.display} className="table-select" style={{flex: 1}}>
                             <option value="VIP">VIP</option>
                             <option value="Regular">Regular</option>
                             <option value="New">New</option>
                             <option value="Banned">Banned</option>
                           </select>
                           <div className="action-btns">
                             <button type="submit" className="btn-icon save" title="Save"><CheckCircle size={18}/></button>
                             <button type="button" className="btn-icon" onClick={() => setEditingCustomerId(null)}><X size={18}/></button>
                           </div>
                         </form>
                       </td>
                     </tr>
                   ) : (
                    <tr key={c.id}>
                      <td className="font-bold">{c.name}</td>
                      <td>{c.email}</td>
                      <td>{c.orders || 0}</td>
                      <td><span className={`status-badge ${c.display === 'VIP' ? 'active' : 'regular'}`}>{c.display || 'New'}</span></td>
                      <td>
                        <div className="action-btns">
                          <button className="btn-icon edit" onClick={() => setEditingCustomerId(c.id)}><Edit size={16}/></button>
                          <button className="btn-icon delete" onClick={() => handleCustomerDelete(c.id)}><Trash2 size={16}/></button>
                        </div>
                      </td>
                    </tr>
                   )
                 )) : (
                   <tr>
                     <td colSpan="5" style={{textAlign: 'center', padding: '30px', color: 'var(--text-gray)'}}>No customers found.</td>
                   </tr>
                 )}
               </tbody>
             </table>
          </div>
        </div>
      );
    }

    if (activeTab === 'settings') {
      return (
        <div className="tab-content animate-slide-up">
          <header className="topbar">
            <div>
              <h1>Settings</h1>
              <p className="text-gray">Manage your restaurant preferences.</p>
            </div>
          </header>
          

          <div className="card settings-card" style={{marginBottom: '20px'}}>
            <form className="settings-group" onSubmit={saveSettings}>
              <h3 style={{marginBottom: '20px', fontSize: '18px'}}>Restaurant Profile</h3>
              <div className="input-group">
                <label>Restaurant Name</label>
                <input type="text" defaultValue="Food Delivery Hub" required />
              </div>
              <div className="input-group">
                <label>Contact Email</label>
                <input type="email" defaultValue="admin@food.com" required />
              </div>
              <button type="submit" className="btn-primary" style={{marginTop: '20px'}}>Save Changes</button>
            </form>
          </div>

          <div className="card settings-card">
            <div className="settings-group">
              <h3 style={{marginBottom: '20px', fontSize: '18px'}}>Database Utilities</h3>
              <p className="text-gray" style={{fontSize: '14px', marginBottom: '15px'}}>Populate the Firebase database with mock menu items or fix existing prices.</p>
              <div style={{display: 'flex', gap: '15px'}}>
                <button className="btn-secondary" onClick={handleSeedData}>
                  <Database size={16}/> Seed Mock Database
                </button>
                <button className="btn-primary" onClick={handleBulkPriceUpdate} style={{background: 'var(--secondary-color)', boxShadow: '0 4px 15px rgba(0, 208, 132, 0.3)'}}>
                  <RefreshCw size={16}/> Fix All Prices
                </button>
                <button className="btn-primary" onClick={handleResetMenu} style={{background: 'var(--primary-color)'}}>
                  <Utensils size={16}/> Reset & Update Menu
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'drivers') {
      return (
        <div className="tab-content animate-slide-up">
          <header className="topbar">
            <div>
              <h1>Delivery Drivers</h1>
              <p className="text-gray">Manage and add delivery personnel.</p>
            </div>
            <div className="search-box">
               <Search size={18} />
               <input 
                 type="text" 
                 placeholder="Search drivers..." 
                 value={driversSearch}
                 onChange={(e) => setDriversSearch(e.target.value)}
               />
            </div>
          </header>

          <div className="card list-container" style={{marginBottom: '20px', padding: '20px'}}>
             <h3 style={{marginBottom: '15px'}}>Add New Driver</h3>
             <form style={{display: 'flex', gap: '15px', alignItems: 'center'}} onSubmit={async (e) => {
               e.preventDefault();
               const email = e.target.email.value;
               const exists = await checkEmailExists(email);
               if (exists) {
                 addNotification('Error', 'This email is already in use by another user.', 'error');
                 return;
               }
               await createDriver({
                 name: e.target.name.value,
                 email: email,
                 password: e.target.password.value,
                 status: 'Active',
                 rating: 5.0,
                 deliveries: 0
               });
               e.target.reset();
             }}>
               <input name="name" placeholder="Driver Name" className="table-input" style={{flex: 1.5}} required />
               <input type="email" name="email" placeholder="Email Address" className="table-input" style={{flex: 1.5}} required />
               <input type="password" name="password" placeholder="Password" className="table-input" style={{flex: 1}} required />
               <button type="submit" className="btn-primary" style={{padding: '12px 20px', borderRadius: '8px'}}>Add</button>
             </form>
          </div>

          <div className="card list-container">
             <table className="data-table">
               <thead>
                 <tr>
                   <th>Name</th>
                   <th>Email</th>
                   <th>Total Deliveries</th>
                   <th>Status</th>
                   <th>Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {filteredDrivers.length > 0 ? filteredDrivers.map((d) => (
                   editingDriverId === d.id ? (
                    <tr key={d.id}>
                       <td colSpan="5">
                         <form style={{display: 'flex', gap: '15px', alignItems: 'center'}} onSubmit={(e) => handleDriverSave(e, d.id)}>
                           <input name="name" defaultValue={d.name} className="table-input" style={{flex: 2}} required />
                           <input type="email" name="email" defaultValue={d.email} className="table-input" style={{flex: 2}} required />
                           <select name="status" defaultValue={d.status} className="table-select" style={{flex: 1}}>
                             <option value="Active">Active</option>
                             <option value="Inactive">Inactive</option>
                           </select>
                           <div className="action-btns">
                             <button type="submit" className="btn-icon save" title="Save"><CheckCircle size={18}/></button>
                             <button type="button" className="btn-icon" onClick={() => setEditingDriverId(null)}><X size={18}/></button>
                           </div>
                         </form>
                       </td>
                     </tr>
                   ) : (
                    <tr key={d.id}>
                      <td className="font-bold">{d.name}</td>
                      <td>{d.email}</td>
                      <td>{d.deliveries || 0}</td>
                      <td><span className={`status-badge ${d.status === 'Active' ? 'active' : 'regular'}`}>{d.status || 'Active'}</span></td>
                      <td>
                        <div className="action-btns">
                          <button className="btn-icon edit" onClick={() => setEditingDriverId(d.id)}><Edit size={16}/></button>
                          <button className="btn-icon delete" onClick={() => handleDriverDelete(d.id)}><Trash2 size={16}/></button>
                        </div>
                      </td>
                    </tr>
                   )
                 )) : (
                   <tr>
                     <td colSpan="5" style={{textAlign: 'center', padding: '30px', color: 'var(--text-gray)'}}>No drivers found.</td>
                   </tr>
                 )}
               </tbody>
             </table>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="dashboard-layout animate-slide-up">
      {/* Sidebar Navigation */}
      <aside className="sidebar card">
        <div className="sidebar-brand">
          <div className="brand-icon-sm" style={{display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--primary-color)', width: '35px', height: '35px', borderRadius: '10px'}}>
            <ShoppingBag size={20} color="white" />
          </div>
          <h2>FoodExpress</h2>
        </div>
        
        <nav className="sidebar-nav">
          <a href="#" className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }}>
            <LayoutDashboard size={20}/> Dashboard
          </a>
          <a href="#" className={`nav-item ${activeTab === 'menu' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('menu'); }}>
            <Utensils size={20}/> Menu Items
          </a>
          <a href="#" className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('orders'); }}>
            <ShoppingBag size={20}/> Orders <span className="badge">{orders.length}</span>
          </a>
          <a href="#" className={`nav-item ${activeTab === 'customers' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('customers'); }}>
            <Users size={20}/> Customers
          </a>
          <a href="#" className={`nav-item ${activeTab === 'drivers' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('drivers'); }}>
            <Car size={20}/> Drivers
          </a>
          <a href="#" className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('settings'); }}>
            <Settings size={20}/> Settings
          </a>
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="avatar">{user ? user.charAt(0).toUpperCase() : 'A'}</div>
            <div className="user-info">
              <h4>{user || 'Admin'}</h4>
              <p>Manager</p>
            </div>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
};

export default AdminDashboard;
