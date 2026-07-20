import React, { useState, useEffect } from 'react';
import { ShoppingBag, Users, Plus, ShieldCheck, ChevronRight, X, Image } from 'lucide-react';

const AdminDashboard = ({ user, foods, onFoodMutated }) => {
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'menu'
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [editingFood, setEditingFood] = useState(null); // null when adding
  const [foodForm, setFoodForm] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category: 'Pizza',
    isAvailable: true,
  });

  const categories = ['Pizza', 'Burger', 'Pasta', 'Salads', 'Desserts', 'Drinks'];
  const formatINR = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

  // Fetch all orders
  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setOrders(data);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order._id === orderId ? { ...order, status: newStatus } : order
          )
        );
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to update order status');
      }
    } catch (error) {
      console.error(error);
      alert('Error updating status');
    }
  };

  const handleOpenAddModal = () => {
    setEditingFood(null);
    setFoodForm({
      name: '',
      description: '',
      price: '',
      image: '',
      category: 'Pizza',
      isAvailable: true,
    });
    setShowFoodModal(true);
  };

  const handleOpenEditModal = (food) => {
    setEditingFood(food);
    setFoodForm({
      name: food.name,
      description: food.description,
      price: food.price.toString(),
      image: food.image,
      category: food.category,
      isAvailable: food.isAvailable,
    });
    setShowFoodModal(true);
  };

  const handleDeleteFood = async (foodId) => {
    if (!window.confirm('Are you sure you want to delete this food item?')) return;

    try {
      const response = await fetch(`http://localhost:5000/api/foods/${foodId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      if (response.ok) {
        onFoodMutated(); // trigger refetch in App.jsx
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to delete food item');
      }
    } catch (error) {
      console.error(error);
      alert('Error deleting item');
    }
  };

  const handleFoodSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...foodForm,
      price: parseFloat(foodForm.price),
    };

    const url = editingFood
      ? `http://localhost:5000/api/foods/${editingFood._id}`
      : 'http://localhost:5000/api/foods';

    const method = editingFood ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setShowFoodModal(false);
        onFoodMutated(); // trigger refetch in App.jsx
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to save food item');
      }
    } catch (error) {
      console.error(error);
      alert('Error saving food item');
    }
  };

  const getNextStatusText = (status) => {
    switch (status) {
      case 'Pending':
        return 'Prepare Order';
      case 'Preparing':
        return 'Ship Order';
      case 'Out for Delivery':
        return 'Mark Delivered';
      default:
        return null;
    }
  };

  const getNextStatusValue = (status) => {
    switch (status) {
      case 'Pending':
        return 'Preparing';
      case 'Preparing':
        return 'Out for Delivery';
      case 'Out for Delivery':
        return 'Delivered';
      default:
        return null;
    }
  };

  return (
    <div className="admin-dashboard-container" id="admin-panel">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          backgroundColor: 'var(--secondary)',
          color: '#fff',
          padding: '24px',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '32px',
        }}
      >
        <ShieldCheck size={36} style={{ color: 'var(--primary)' }} />
        <div>
          <h2 style={{ color: '#fff', fontSize: '1.5rem' }}>Admin Control Center</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            Manage the food menu, configure ingredients, and process user deliveries.
          </p>
        </div>
      </div>

      <div className="tabs-container">
        <button
          id="tab-orders"
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Manage Orders ({orders.length})
        </button>
        <button
          id="tab-menu"
          className={`tab-btn ${activeTab === 'menu' ? 'active' : ''}`}
          onClick={() => setActiveTab('menu')}
        >
          Manage Menu ({foods.length})
        </button>
      </div>

      {activeTab === 'orders' && (
        <div className="admin-order-grid" id="admin-orders-list">
          {loadingOrders ? (
            <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading active orders...</p>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', backgroundColor: '#fff', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <ShoppingBag size={48} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
              <h3>No orders yet</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '8px' }}>Orders placed by customers will appear here.</p>
            </div>
          ) : (
            orders.map((order) => (
              <div className="order-card" key={order._id} id={`admin-order-${order._id}`}>
                <div className="order-card-header">
                  <div>
                    <span className="order-id">ORDER ID: {order._id}</span>
                    <h3 style={{ fontSize: '1.1rem', marginTop: '4px' }}>
                      Customer: {order.user ? order.user.name : 'Unknown User'} ({order.user ? order.user.email : ''})
                    </h3>
                  </div>
                  <span className={`order-badge ${order.status.toLowerCase().replace(/ /g, '-')}`}>
                    {order.status}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div>
                    <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Items Ordered</h4>
                    <div className="order-items-list">
                      {order.orderItems.map((item, idx) => (
                        <div className="order-item-desc" key={idx}>
                          <span>
                            {item.qty}x {item.name}
                          </span>
                          <span style={{ fontWeight: 600 }}>{formatINR(item.price * item.qty)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Shipping Address</h4>
                    <p style={{ fontSize: '0.9rem', lineHeight: 1.4 }}>
                      {order.shippingAddress.address}<br />
                      {order.shippingAddress.city}, {order.shippingAddress.postalCode}<br />
                      <strong>Phone:</strong> {order.shippingAddress.phone}
                    </p>
                  </div>
                </div>

                <div className="order-card-footer">
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Payment: </span>
                    <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--success)' }}>PAID (Mock)</span>
                    <span style={{ margin: '0 8px', color: 'var(--border-color)' }}>|</span>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>Total: {formatINR(order.totalPrice)}</span>
                  </div>

                  {getNextStatusValue(order.status) && (
                    <button
                      id={`order-status-btn-${order._id}`}
                      className="btn btn-primary"
                      onClick={() => handleUpdateStatus(order._id, getNextStatusValue(order.status))}
                    >
                      {getNextStatusText(order.status)}
                      <ChevronRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'menu' && (
        <div id="admin-menu-list">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
            <button id="admin-add-food-btn" className="btn btn-primary" onClick={handleOpenAddModal}>
              <Plus size={16} />
              Add Menu Item
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: '20px',
            }}
          >
            {foods.map((food) => (
              <div
                className="food-card"
                key={food._id}
                style={{ padding: '0', display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ height: '150px', overflow: 'hidden', position: 'relative' }}>
                  <img src={food.image} alt={food.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '8px',
                      left: '8px',
                      backgroundColor: 'rgba(0,0,0,0.6)',
                      color: '#fff',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: '4px',
                    }}
                  >
                    {food.category}
                  </span>
                </div>
                <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3 style={{ fontSize: '1rem' }}>{food.name}</h3>
                    <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{formatINR(food.price)}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', flex: 1 }}>{food.description}</p>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                    <button
                      id={`menu-edit-btn-${food._id}`}
                      className="btn btn-outline"
                      style={{ flex: 1, padding: '6px 12px', fontSize: '0.8rem' }}
                      onClick={() => handleOpenEditModal(food)}
                    >
                      Edit
                    </button>
                    <button
                      id={`menu-delete-btn-${food._id}`}
                      className="btn btn-outline"
                      style={{ flex: 1, padding: '6px 12px', fontSize: '0.8rem', color: 'var(--danger)', borderColor: 'rgba(239,68,68,0.2)' }}
                      onClick={() => handleDeleteFood(food._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Food Modal */}
      {showFoodModal && (
        <div className="modal-overlay" onClick={() => setShowFoodModal(false)} id="food-form-overlay">
          <div className="modal-content" onClick={(e) => e.stopPropagation()} id="food-form-container">
            <div className="modal-header">
              <h2>{editingFood ? 'Edit Dish Details' : 'Add New Dish'}</h2>
              <button id="food-modal-close" className="btn btn-outline" style={{ padding: '8px' }} onClick={() => setShowFoodModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFoodSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="food-form-name">Dish Name</label>
                  <input
                    type="text"
                    id="food-form-name"
                    className="form-input"
                    placeholder="e.g. Buffalo Wings"
                    value={foodForm.name}
                    onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="food-form-desc">Description</label>
                  <textarea
                    id="food-form-desc"
                    className="form-input"
                    style={{ minHeight: '80px', resize: 'vertical' }}
                    placeholder="Describe the taste, ingredients, portion size..."
                    value={foodForm.description}
                    onChange={(e) => setFoodForm({ ...foodForm, description: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="food-form-price">Price (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      id="food-form-price"
                      className="form-input"
                      placeholder="e.g. 199"
                      value={foodForm.price}
                      onChange={(e) => setFoodForm({ ...foodForm, price: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="food-form-category">Category</label>
                    <select
                      id="food-form-category"
                      className="form-input"
                      value={foodForm.category}
                      onChange={(e) => setFoodForm({ ...foodForm, category: e.target.value })}
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="food-form-image">Image URL</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="url"
                      id="food-form-image"
                      className="form-input"
                      style={{ paddingLeft: '40px' }}
                      placeholder="https://images.unsplash.com/..."
                      value={foodForm.image}
                      onChange={(e) => setFoodForm({ ...foodForm, image: e.target.value })}
                      required
                    />
                    <Image
                      size={18}
                      style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                  <input
                    type="checkbox"
                    id="food-form-available"
                    checked={foodForm.isAvailable}
                    onChange={(e) => setFoodForm({ ...foodForm, isAvailable: e.target.checked })}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label htmlFor="food-form-available" style={{ fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer' }}>
                    Item is Available in Inventory
                  </label>
                </div>
              </div>

              <div
                style={{
                  padding: '16px 24px',
                  borderTop: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-main)',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '12px',
                }}
              >
                <button
                  type="button"
                  id="food-form-cancel"
                  className="btn btn-outline"
                  onClick={() => setShowFoodModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" id="food-form-submit" className="btn btn-primary">
                  {editingFood ? 'Save Changes' : 'Create Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
