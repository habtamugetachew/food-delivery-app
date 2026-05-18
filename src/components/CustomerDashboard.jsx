import React, { useState, useEffect } from 'react';
import { ShoppingCart, User, Search, Star, Clock, LogOut, Plus, Minus, X, CheckCircle, ShoppingBag, MapPin, Utensils, Package } from 'lucide-react';
import { listenToMenuItems, createOrder, listenToCustomerOrders, deleteOrder, updateOrderStatus } from '../services/db';
import { useNotification } from '../context/NotificationContext';
import './CustomerDashboard.css';

const CustomerDashboard = ({ user, onLogout }) => {
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('menu');
  const [activeCategory, setActiveCategory] = useState('All');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [editingProfile, setEditingProfile] = useState({ name: user || '', email: '' });
  const { addNotification } = useNotification();
  const prevOrdersRef = React.useRef([]);

  const categories = ['All', 'Burgers', 'Pizza', 'Healthy', 'Drinks', 'Desserts'];

  const categoryIcons = {
    All: '🍽️',
    Burgers: '🍔',
    Pizza: '🍕',
    Healthy: '🥗',
    Drinks: '🍹',
    Desserts: '🍰'
  };

  useEffect(() => {
    const unsubscribeMenu = listenToMenuItems((data) => {
      setMenuItems(data);
      setLoading(false);
    });
    const unsubscribeOrders = listenToCustomerOrders(user || 'Guest', (data) => {
      // Check for status changes to notify user
      if (prevOrdersRef.current && prevOrdersRef.current.length > 0) {
        data.forEach(order => {
          const prevOrder = prevOrdersRef.current.find(o => o.id === order.id);

          if (prevOrder && prevOrder.status !== order.status) {
            const statusMessages = {
              'prep': 'Chef is preparing your meal!',
              'ready': 'Your order is ready for delivery!',
              'picked_up': 'A driver has picked up your order and is on the way!',
              'delivered': 'Enjoy your meal! Order delivered successfully.',
              'cancelled': 'Your order has been cancelled by the restaurant.'
            };

            if (statusMessages[order.status]) {
              addNotification(
                'Order Update',
                `Order #${order.id.substring(0, 6)}: ${statusMessages[order.status]}`,
                (order.status === 'cancelled' ? 'error' : (order.status === 'delivered' ? 'success' : 'info'))
              );
            }
          }
        });
      }
      prevOrdersRef.current = data;
      setOrders(data);
    });
    return () => {
      unsubscribeMenu();
      unsubscribeOrders();
    };
  }, [user]);

  useEffect(() => {
    if (cart.length > 0) {
      setIsCartOpen(true);
    }
  }, [cart.length]);

  const filteredMenu = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) {
        return prev.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    addNotification("Added to Cart", `${item.name} has been added to your order`, 'success');
  };

  const updateQuantity = (id, amount) => {
    setCart(prev => prev.map(c => {
      if (c.id === id) {
        const nextQ = c.quantity + amount;
        return nextQ > 0 ? { ...c, quantity: nextQ } : c;
      }
      return c;
    }));
  };

  const removeItem = (id) => {
    setCart(prev => prev.filter(c => c.id !== id));
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    setShowProfile(false);
    addNotification("Profile Updated", "Your information has been successfully updated.", "success");
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    if (!deliveryLocation.trim()) {
      addNotification("Required", "Please add your delivery location", 'warning');
      return;
    }

    if (paymentMethod === 'chapa' && !paymentPhone.trim()) {
      addNotification("Required", "Please enter the Transaction ID to verify your payment", 'warning');
      return;
    }

    const itemsSummary = cart.map(c => `${c.quantity}x ${c.name}`).join(', ');
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const orderData = {
      customer: user || 'Guest',
      items: itemsSummary,
      cartItems: cart,
      total: parseFloat(totalAmount.toFixed(2)),
      status: 'new',
      image: cart[0].image,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      address: deliveryLocation,
      paymentMethod: paymentMethod,
      transactionRef: paymentMethod !== 'cash' ? paymentPhone : null
    };

    await createOrder(orderData);

    setCart([]);
    setIsCartOpen(false);
    addNotification("Order Placed", "Your delicious meal is on its way!", 'success');
    setShowCheckoutSuccess(true);
    setTimeout(() => setShowCheckoutSuccess(false), 5000);
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="customer-layout animate-slide-up">
      <nav className="customer-nav">
        <div className="nav-brand">
          <div className="brand-icon-sm" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--primary-color)', width: '35px', height: '35px', borderRadius: '10px' }}>
            <ShoppingBag size={20} color="white" />
          </div>
          <h2>FoodExpress</h2>
        </div>

        <div className="search-bar">
          <Search size={18} className="text-gray" />
          <input
            type="text"
            placeholder="Search for delicious food..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="nav-actions">
          <button className="btn-secondary" onClick={() => setActiveTab(activeTab === 'menu' ? 'orders' : 'menu')} style={{ marginRight: '10px' }}>
            {activeTab === 'menu' ? <><Package size={18} /> My Orders</> : <><Utensils size={18} /> Menu</>}
          </button>
          <button className="cart-btn" onClick={() => setIsCartOpen(!isCartOpen)}>
            <ShoppingCart size={20} />
            {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
          </button>
          <div className="user-profile" onClick={() => setShowProfile(!showProfile)} style={{ cursor: 'pointer', position: 'relative' }}>
            <div className="user-avatar-small">
              {(user || 'G').charAt(0).toUpperCase()}
            </div>
            <span style={{ fontWeight: '600', color: 'var(--text-light)' }}>{user || 'Guest'}</span>
            
            {/* Elegant Profile Dropdown */}
            {showProfile && (
              <div className="profile-dropdown" onClick={(e) => e.stopPropagation()}>
                <div className="dropdown-header">
                  <div className="user-avatar-small" style={{width: '45px', height: '45px', fontSize: '18px', margin: '0 auto 10px'}}>
                    {(user || 'G').charAt(0).toUpperCase()}
                  </div>
                  <h4>{user || 'Guest User'}</h4>
                  <p className="text-gray" style={{fontSize: '12px'}}>VIP Member</p>
                </div>
                <div className="dropdown-body">
                  <div className="dropdown-stat">
                    <span>Total Orders</span>
                    <span className="accent-cyan font-bold">{orders.length}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
          <button className="logout-btn-icon" onClick={onLogout} title="Logout">
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <main className={`customer-main ${isCartOpen ? 'with-cart' : ''}`}>
        <div className="content-area">

          <div className="hero-banner">
            <div className="banner-content animate-slide-up">
              <span className="promo-badge">🪐 SPACE LOGISTICS DELIVERY</span>
              <h1>Fastest Futuristic Food Delivery</h1>
              <p>Experience ultra-high speed logistics bringing delicious chef crafts straight to your station.</p>
              <div className="hero-stats">
                <div className="hero-stat">
                  <span className="stat-value">⚡ 15-20 Min</span>
                  <span className="stat-label">Hypersonic Speed</span>
                </div>
                <div className="hero-stat">
                  <span className="stat-value">⭐ 4.9/5.0</span>
                  <span className="stat-label">Customer Satisfaction</span>
                </div>
              </div>
            </div>
          </div>

          {/* New: Featured Offers Section */}
          <div className="featured-section animate-slide-up">
            <div className="section-header">
              <h2>Special Offers</h2>
            </div>
            <div className="offers-scroll">
              <div className="offer-card promo-orange">
                <div className="offer-info">
                  <h3>Coffee Time!</h3>
                  <p>Starting at just 50 ETB</p>
                  <button className="btn-white" onClick={() => {
                    setActiveCategory('Drinks');
                    setSearchQuery('Coffee');
                  }}>Order Now</button>
                </div>
                <div className="offer-icon"><Utensils size={40} /></div>
              </div>
              <div className="offer-card promo-blue">
                <div className="offer-info">
                  <h3>Pizza Weekend</h3>
                  <p>20% off on all Pizzas</p>
                  <button className="btn-white" onClick={() => setActiveCategory('Pizza')}>Grab Deal</button>
                </div>
                <div className="offer-icon"><Star size={40} /></div>
              </div>
            </div>
          </div>

          {activeTab === 'menu' ? (
            <div className="menu-section">

              <div className="categories-container">
                {categories.map(category => (
                  <button
                    key={category}
                    className={`category-pill ${activeCategory === category ? 'active' : ''}`}
                    onClick={() => setActiveCategory(category)}
                  >
                    <span style={{ marginRight: '8px' }}>{categoryIcons[category] || '🍽️'}</span>
                    {category}
                  </button>
                ))}
              </div>

              <div className="section-header">
                <h2>{searchQuery ? `Search Results for "${searchQuery}"` : (activeCategory === 'All' ? 'Popular Dishes' : `${activeCategory}`)}</h2>
              </div>

              {loading ? (
                <p className="text-gray">Loading menu from database...</p>
              ) : filteredMenu.length === 0 ? (
                <p className="text-gray">No items found.</p>
              ) : (
                <div className="menu-grid">
                  {filteredMenu.map(item => (
                    <div key={item.id} className="menu-card card">
                      <div className="menu-image-wrapper">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          onError={(e) => {
                            e.target.onerror = null; 
                            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop';
                          }} 
                        />
                      </div>
                      <div className="menu-details">
                        <div className="menu-header">
                          <h3>{item.name}</h3>
                          <span className="price">{parseFloat(item.price).toFixed(2)} ETB</span>
                        </div>
                        <div className="menu-meta">
                          <span><Star size={14} className="star-icon" /> {item.rating || 4.5}</span>
                          <span><Clock size={14} /> {item.prepTime || '15 min'}</span>
                        </div>

                        {item.notification && (
                          <div className="item-notification" style={{
                            background: item.status === 'Sold Out' ? 'rgba(255, 90, 95, 0.1)' : 'rgba(0, 208, 132, 0.1)',
                            color: item.status === 'Sold Out' ? 'var(--primary-color)' : 'var(--secondary-color)',
                            padding: '8px',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: '600',
                            marginBottom: '10px',
                            textAlign: 'center',
                            border: `1px solid ${item.status === 'Sold Out' ? 'rgba(255, 90, 95, 0.2)' : 'rgba(0, 208, 132, 0.2)'}`
                          }}>
                            {item.notification}
                          </div>
                        )}

                        <button
                          className={`btn-primary add-to-cart-btn ${item.status === 'Sold Out' ? 'disabled' : ''}`}
                          onClick={() => item.status !== 'Sold Out' && addToCart(item)}
                          disabled={item.status === 'Sold Out'}
                          style={item.status === 'Sold Out' ? { background: '#374151', cursor: 'not-allowed', opacity: 0.7 } : {}}
                        >
                          {item.status === 'Sold Out' ? 'Sold Out' : 'Add to Cart'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="menu-section orders-section animate-slide-up">
              <div className="section-header">
                <h2>My Recent Orders</h2>
              </div>

              {orders.length === 0 ? (
                <div className="no-orders card">
                  <Clock size={48} className="text-gray" />
                  <h3>No orders yet</h3>
                  <p>Hungry? Place your first order and it will appear here!</p>
                  <button className="btn-primary" onClick={() => setActiveTab('menu')}>Go to Menu</button>
                </div>
              ) : (
                <div className="orders-grid">
                  {orders.map(order => (
                    <div key={order.id} className="card order-modern-card">
                      <div className="order-card-header">
                        <div className="order-id-pill">#{order.id.substring(0, 8)}</div>
                        <span className={`status-badge-modern ${order.status}`}>
                          {order.status === 'prep' ? 'Preparing' :
                            order.status === 'ready' ? 'Ready' :
                              order.status === 'picked_up' ? 'With Driver' :
                                order.status === 'delivered' ? 'Delivered' :
                                  order.status === 'cancelled' ? 'Cancelled' : 'New'}
                        </span>
                      </div>

                      <div className="order-card-body">
                        <div className="order-image-thumb">
                          <img 
                            src={order.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop'} 
                            alt="Order" 
                            onError={(e) => {
                              e.target.onerror = null; 
                              e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop';
                            }}
                          />
                        </div>
                        <div className="order-info-main">
                          <h4>{order.items?.length > 50 ? order.items.substring(0, 50) + '...' : (order.items || 'Order Details')}</h4>
                          <div className="order-meta-info">
                            <span><Clock size={14} /> {order.time || 'Today'}</span>
                            <span><MapPin size={14} /> {order.address || 'Delivery Address'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="order-card-footer">
                        <div className="order-total-price">
                          <span className="label">Total Amount</span>
                          <span className="value">{parseFloat(order.total || 0).toFixed(2)} ETB</span>
                        </div>

                        <div className="order-actions-modern">
                          {order.status === 'new' && (
                            <>
                              <button className="btn-icon-modern cancel" onClick={() => updateOrderStatus(order.id, 'cancelled')} title="Cancel Order">
                                <X size={18} />
                              </button>
                              <button className="btn-primary-modern" onClick={() => {
                                setCart(order.cartItems || []);
                                updateOrderStatus(order.id, 'cancelled');
                                setActiveTab('menu');
                              }}>Edit</button>
                            </>
                          )}
                          {order.status === 'delivered' && (
                            <button className="btn-secondary-modern" onClick={() => {
                              // Simple reorder logic: add items to cart
                              if (order.cartItems) {
                                order.cartItems.forEach(item => addToCart(item));
                                setIsCartOpen(true);
                              }
                            }}>Reorder</button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Cart - Now integrated in Dashboard Grid */}
        {isCartOpen && (
          <div id="cart-panel" className="floating-cart">
            <div className="cart-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Your Order ({cartItemCount})</h3>
              <button
                onClick={() => setIsCartOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-gray)', cursor: 'pointer', padding: '5px' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="cart-items">
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-gray)' }}>
                  <ShoppingCart size={48} style={{ opacity: 0.2, marginBottom: '15px' }} />
                  <p>Your cart is currently empty.</p>
                  <p style={{ fontSize: '12px', marginTop: '10px' }}>Add some delicious meals to get started!</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-info">
                      <h4>{item.name}</h4>
                      <span className="cart-price">{(item.price * item.quantity).toFixed(2)} ETB</span>
                    </div>
                    <div className="cart-item-actions">
                      <button onClick={() => updateQuantity(item.id, -1)}><Minus size={14} /></button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)}><Plus size={14} /></button>
                      <button className="remove-btn" onClick={() => removeItem(item.id)}><X size={14} /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {cart.length > 0 && (
              <>
                <div className="cart-total" style={{ marginBottom: '15px' }}>Total: {total} ETB</div>
                <div className="checkout-form-section">
              <h4 style={{ marginBottom: '10px', fontSize: '14px', color: 'var(--text-gray)' }}>Delivery Address</h4>
              <input
                type="text"
                placeholder="e.g. Bole Road, House 12"
                value={deliveryLocation}
                onChange={(e) => setDeliveryLocation(e.target.value)}
                className="checkout-input"
              />

              <h4 style={{ margin: '15px 0 10px 0', fontSize: '14px', color: 'var(--text-gray)' }}>Payment Method</h4>
              <div className="payment-options">
                <div className={`pay-opt ${paymentMethod === 'cash' ? 'active' : ''}`} onClick={() => setPaymentMethod('cash')}>
                  <div className="pay-icon">💵</div>
                  <span>Cash on Delivery</span>
                </div>
                <div className={`pay-opt ${paymentMethod === 'chapa' ? 'active' : ''}`} onClick={() => setPaymentMethod('chapa')}>
                  <div className="pay-icon" style={{ background: '#00A859', color: 'white' }}>💳</div>
                  <span>Pay via Chapa</span>
                </div>
              </div>

              {paymentMethod === 'chapa' && (
                <div className="animate-slide-up" style={{ marginTop: '15px', padding: '15px', background: 'rgba(0, 168, 89, 0.1)', border: '1px solid rgba(0, 168, 89, 0.3)', borderRadius: '12px' }}>
                  <h4 style={{ marginBottom: '5px', fontSize: '14px', color: 'var(--text-light)' }}>
                    Transfer Payment
                  </h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-gray)', marginBottom: '10px' }}>
                    Please transfer the total amount ({total} ETB) to the following P.Number:
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-dark)', padding: '10px 15px', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '18px', fontWeight: '800', color: '#00A859', letterSpacing: '1px' }}>+251 942 306 750</span>
                    <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.1)', padding: '4px 8px', borderRadius: '4px', color: 'var(--text-light)' }}>Admin</span>
                  </div>
                  <div style={{ marginTop: '12px' }}>
                    <input
                      type="text"
                      placeholder="Enter Transaction ID (Required)"
                      value={paymentPhone}
                      onChange={(e) => setPaymentPhone(e.target.value)}
                      className="checkout-input"
                      style={{ padding: '10px', fontSize: '13px' }}
                    />
                  </div>
                </div>
              )}
            </div>

            <button className="btn-primary checkout-btn" onClick={handleCheckout}>Checkout ({total} ETB)</button>
              </>
            )}
          </div>
        )}
      </main>


    </div>
  );
};

export default CustomerDashboard;
