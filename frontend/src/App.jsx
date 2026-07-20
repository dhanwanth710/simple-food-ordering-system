import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import FoodCard from './components/FoodCard';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import AdminDashboard from './components/AdminDashboard';
import { Search, Compass, Clock, MapPin, CheckCircle, Package } from 'lucide-react';
import { ShoppingBag } from "lucide-react";

const App = () => {
  // Authentication & View state
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [currentView, setCurrentView] = useState('menu'); // 'menu' | 'orders' | 'admin'

  // Cart state
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Foods state
  const [foods, setFoods] = useState([]);
  const [loadingFoods, setLoadingFoods] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Orders state (for regular user)
  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Notification state
  const [notification, setNotification] = useState(null);

  const categories = ['All', 'Pizza', 'Burger', 'Pasta', 'Salads', 'Desserts', 'Drinks'];
  const formatINR = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;
  const hotelMenuItems = [
    {
      _id: 'hotel-breakfast-platter',
      name: 'Classic Breakfast Platter',
      description: 'Scrambled eggs, toast, fresh fruit, and coffee served hot.',
      price: 320,
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&auto=format&fit=crop&q=60',
      category: 'Breakfast',
      rating: 4.7,
      isVeg: true,
      isAvailable: true,
    },
    {
      _id: 'hotel-lunch-combo',
      name: 'Chef’s Lunch Combo',
      description: 'Rice, curry, salad, and naan served with a fresh side garnish.',
      price: 420,
      image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=500&auto=format&fit=crop&q=60',
      category: 'Lunch',
      rating: 4.8,
      isVeg: true,
      isAvailable: true,
    },
    {
      _id: 'hotel-dinner-bowl',
      name: 'Signature Dinner Bowl',
      description: 'A hearty bowl of grilled vegetables, rice, and herb sauce.',
      price: 480,
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop&q=60',
      category: 'Dinner',
      rating: 4.9,
      isVeg: true,
      isAvailable: true,
    },
    {
      _id: 'hotel-dessert-plate',
      name: 'Hotel Dessert Plate',
      description: 'Mini pastry, chocolate mousse, and seasonal fruit compote.',
      price: 260,
      image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500&auto=format&fit=crop&q=60',
      category: 'Desserts',
      rating: 4.8,
      isVeg: true,
      isAvailable: true,
    },
    {
      _id: 'hotel-cold-drink',
      name: 'Fresh Citrus Cooler',
      description: 'A chilled citrus drink with mint and a burst of freshness.',
      price: 160,
      image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=500&auto=format&fit=crop&q=60',
      category: 'Drinks',
      rating: 4.6,
      isVeg: true,
      isAvailable: true,
    },
  ];

  // Persistence
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Toast Notification helper
  const triggerNotification = (message) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // Fetch foods catalog
  const fetchFoods = async () => {
    setLoadingFoods(true);
    try {
      let url = 'http://localhost:5000/api/foods';
      const params = [];
      if (selectedCategory && selectedCategory !== 'All') {
        params.push(`category=${selectedCategory}`);
      }
      if (searchQuery) {
        params.push(`keyword=${searchQuery}`);
      }
      if (params.length > 0) {
        url += `?${params.join('&')}`;
      }

      const response = await fetch(url);
      const data = await response.json();
      if (response.ok) {
        setFoods(data);
      }
    } catch (error) {
      console.error('Error fetching foods:', error);
      triggerNotification('Could not load food menu. Make sure backend is running.');
    } finally {
      setLoadingFoods(false);
    }
  };

  useEffect(() => {
    fetchFoods();
  }, [selectedCategory, searchQuery]);

  // Fetch logged in user orders
  const fetchMyOrders = async () => {
    if (!user) return;
    setLoadingOrders(true);
    try {
      const response = await fetch('http://localhost:5000/api/orders/myorders', {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setMyOrders(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (currentView === 'orders') {
      fetchMyOrders();
    }
  }, [currentView, user]);

  // Cart operations
  const handleAddToCart = (food) => {
    setCart((prev) => {
      const existing = prev.find((item) => item._id === food._id);
      if (existing) {
        return prev.map((item) =>
          item._id === food._id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      triggerNotification(`${food.name} added to basket!`);
      return [...prev, { ...food, qty: 1 }];
    });
  };

  const handleUpdateCartQty = (foodId, newQty) => {
    if (newQty <= 0) {
      const item = cart.find((i) => i._id === foodId);
      if (item) {
        triggerNotification(`${item.name} removed from basket.`);
      }
      setCart((prev) => prev.filter((item) => item._id !== foodId));
    } else {
      setCart((prev) =>
        prev.map((item) => (item._id === foodId ? { ...item, qty: newQty } : item))
      );
    }
  };

  // Auth operations
  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    triggerNotification(`Logged in successfully as ${userData.name}!`);
    if (userData.role === 'admin') {
      setCurrentView('admin');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setCurrentView('menu');
    setCart([]);
    triggerNotification('Logged out successfully.');
  };

  const handleCheckoutSuccess = () => {
    setCart([]);
    triggerNotification('Order placed! Bon appétit!');
    setCurrentView('orders');
  };

  return (
    <div className="app-container">
      {/* Navigation bar */}
      <Navbar
        cart={cart}
        user={user}
        onCartClick={() => setIsCartOpen(true)}
        onAuthClick={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onViewChange={(view) => setCurrentView(view)}
        currentView={currentView}
      />

      <main className="main-content">
        {currentView === 'menu' && (
          <div id="menu-view">
            {/* Hero banner */}
            <div className="hero-banner">
              <div className="hero-text-wrapper">
                <h1 className="hero-title">Hungry? You're in the right place.</h1>
                <p className="hero-subtitle">
                  Order delicious food from your local favorite spots, hand-delivered in record time.
                </p>
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#cbd5e1' }}>
                    <Compass size={18} style={{ color: 'var(--primary)' }} />
                    <span>Wide selection</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#cbd5e1' }}>
                    <Clock size={18} style={{ color: 'var(--primary)' }} />
                    <span>Fast Delivery</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Search Input */}
            <div className="search-wrapper">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                id="menu-search-input"
                className="search-input"
                placeholder="Search for dishes, cuisines, or ingredients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Category selection */}
            <div className="category-container" id="menu-category-chips">
              {categories.map((cat) => (
                <button
                  key={cat}
                  id={`cat-chip-${cat.toLowerCase()}`}
                  className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Live Hotel Menu */}
            <div style={{ marginTop: '28px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '1.35rem', margin: 0 }}>Live Hotel Menu</h2>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Order from our in-house dining selection</span>
              </div>
              <div className="food-grid" id="hotel-menu-grid">
                {hotelMenuItems.map((item) => (
                  <FoodCard
                    key={item._id}
                    food={item}
                    cartItem={cart.find((cartItem) => cartItem._id === item._id)}
                    onAddToCart={handleAddToCart}
                    onUpdateQty={handleUpdateCartQty}
                    isAdmin={false}
                    onEditClick={() => {}}
                    onDeleteClick={() => {}}
                  />
                ))}
              </div>
            </div>

            {/* Foods Grid listing */}
            {loadingFoods ? (
              <p style={{ textAlign: 'center', padding: '60px', fontSize: '1.1rem', color: 'var(--text-muted)' }}>
                Loading gourmet delights...
              </p>
            ) : foods.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '80px 20px', backgroundColor: '#fff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                <ShoppingBag size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
                <h3>No dishes found</h3>
                <p style={{ color: 'var(--text-muted)', marginTop: '8px', fontSize: '0.95rem' }}>
                  Try adjusting your search criteria or choosing another category.
                </p>
              </div>
            ) : (
              <div className="food-grid" id="menu-food-grid">
                {foods.map((food) => (
                  <FoodCard
                    key={food._id}
                    food={food}
                    cartItem={cart.find((item) => item._id === food._id)}
                    onAddToCart={handleAddToCart}
                    onUpdateQty={handleUpdateCartQty}
                    isAdmin={user && user.role === 'admin'}
                    // Administrative triggers on food card itself for direct access
                    onEditClick={(item) => {
                      setCurrentView('admin');
                      // Wait, we want the admin view to handle editing, so we transition over.
                      // Admin panel has modal built-in so this is super clean.
                    }}
                    onDeleteClick={async (foodId) => {
                      if (!window.confirm('Are you sure you want to delete this food item?')) return;
                      try {
                        const response = await fetch(`http://localhost:5000/api/foods/${foodId}`, {
                          method: 'DELETE',
                          headers: {
                            Authorization: `Bearer ${user.token}`,
                          },
                        });
                        if (response.ok) {
                          fetchFoods();
                          triggerNotification('Item deleted successfully.');
                        }
                      } catch (error) {
                        console.error(error);
                      }
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {currentView === 'orders' && (
          <div id="orders-view">
            <h2 style={{ fontSize: '1.75rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Clock size={28} style={{ color: 'var(--primary)' }} />
              Track Your Orders
            </h2>

            {loadingOrders ? (
              <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading your orders...</p>
            ) : myOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px', backgroundColor: '#fff', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <Clock size={48} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
                <h3>No active orders</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '8px' }}>
                  Your past and current food orders will show up here. Place your first order now!
                </p>
                <button
                  id="orders-go-menu"
                  className="btn btn-primary"
                  style={{ marginTop: '16px' }}
                  onClick={() => setCurrentView('menu')}
                >
                  Browse Menu
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} id="user-orders-list">
                {myOrders.map((order) => (
                  <div className="order-card" key={order._id} id={`user-order-${order._id}`}>
                    <div className="order-card-header">
                      <div>
                        <span className="order-id">ORDER #{order._id.slice(-6).toUpperCase()}</span>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                          Placed on: {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <span className={`order-badge ${order.status.toLowerCase().replace(/ /g, '-')}`}>
                        {order.status}
                      </span>
                    </div>

                    {/* Progress visual tracker */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        position: 'relative',
                        padding: '16px 8px 32px',
                        borderBottom: '1px solid var(--border-color)',
                        marginBottom: '16px',
                      }}
                    >
                      {/* Tracking steps */}
                      {[
                        { title: 'Ordered', status: 'Pending' },
                        { title: 'Preparing', status: 'Preparing' },
                        { title: 'In Transit', status: 'Out for Delivery' },
                        { title: 'Delivered', status: 'Delivered' },
                      ].map((step, idx) => {
                        const statuses = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];
                        const currentIdx = statuses.indexOf(order.status);
                        const stepIdx = statuses.indexOf(step.status);
                        const isDone = stepIdx <= currentIdx;
                        const isActive = stepIdx === currentIdx;

                        return (
                          <div
                            key={step.status}
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              flex: 1,
                              zIndex: 2,
                            }}
                          >
                            <div
                              style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                backgroundColor: isDone ? 'var(--primary)' : '#e2e8f0',
                                color: isDone ? '#fff' : 'var(--text-muted)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                border: isActive ? '4px solid var(--primary-light)' : 'none',
                                transition: 'all 0.3s ease',
                              }}
                            >
                              {isDone ? <CheckCircle size={16} /> : idx + 1}
                            </div>
                            <span
                              style={{
                                position: 'absolute',
                                bottom: '4px',
                                fontSize: '0.75rem',
                                fontWeight: isActive ? 700 : 500,
                                color: isActive ? 'var(--secondary)' : 'var(--text-muted)',
                                transition: 'all 0.3s ease',
                              }}
                            >
                              {step.title}
                            </span>
                          </div>
                        );
                      })}

                      {/* Connection bar */}
                      <div
                        style={{
                          position: 'absolute',
                          top: '32px',
                          left: '12.5%',
                          width: '75%',
                          height: '4px',
                          backgroundColor: '#e2e8f0',
                          zIndex: 1,
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: '32px',
                          left: '12.5%',
                          // Calculate width based on progress index (0 to 3)
                          width: `${(Math.min(3, ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'].indexOf(order.status)) / 3) * 75}%`,
                          height: '4px',
                          backgroundColor: 'var(--primary)',
                          zIndex: 1,
                          transition: 'width 0.5s ease',
                        }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
                      <div className="order-items-list">
                        {order.orderItems.map((item, idx) => (
                          <div className="order-item-desc" key={idx}>
                            <span>
                              {item.qty}x {item.name}
                            </span>
                            <span>{formatINR(item.price * item.qty)}</span>
                          </div>
                        ))}
                      </div>

                      <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '20px' }}>
                        <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Delivery Address</h4>
                        <p style={{ fontSize: '0.8rem', lineHeight: 1.3 }}>
                          {order.shippingAddress.address}<br />
                          {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                        </p>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderTop: '1px solid var(--border-color)',
                        paddingTop: '12px',
                        marginTop: '12px',
                        fontSize: '0.95rem',
                      }}
                    >
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        Paid with Credit Card (Mock)
                      </span>
                      <strong style={{ fontSize: '1.05rem' }}>Total Price: {formatINR(order.totalPrice)}</strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentView === 'admin' && user && user.role === 'admin' && (
          <AdminDashboard
            user={user}
            foods={foods}
            onFoodMutated={fetchFoods}
          />
        )}
      </main>

      {/* Floating cart drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateCartQty}
        user={user}
        onCheckoutSuccess={handleCheckoutSuccess}
        onAuthTrigger={() => {
          setIsCartOpen(false);
          setIsAuthOpen(true);
        }}
      />

      {/* Floating Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Alert toast notification */}
      {notification && (
        <div className="toast-notification" id="toast-notification">
          <Package size={18} style={{ color: 'var(--primary)' }} />
          <span>{notification}</span>
        </div>
      )}
    </div>
  );
};

export default App;
