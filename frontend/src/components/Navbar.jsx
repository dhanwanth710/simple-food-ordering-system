import React from 'react';
import { ShoppingBag, User, LogOut, ShieldAlert, ClipboardList } from 'lucide-react';

const Navbar = ({
  cart,
  user,
  onCartClick,
  onAuthClick,
  onLogout,
  onViewChange,
  currentView,
}) => {
  const cartItemsCount = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <nav className="navbar" id="main-nav">
      <div className="nav-brand" onClick={() => onViewChange('menu')} id="nav-logo">
        <ShoppingBag className="brand-icon" style={{ color: 'var(--primary)' }} />
        <span className="brand-text">BiteDash</span>
      </div>

      <div className="nav-actions">
        {/* Navigation tabs based on role */}
        {user && (
          <button
            id="nav-menu-btn"
            className={`btn btn-text ${currentView === 'menu' ? 'active' : ''}`}
            onClick={() => onViewChange('menu')}
          >
            Menu
          </button>
        )}

        {user && user.role === 'admin' && (
          <button
            id="nav-admin-btn"
            className={`btn btn-text ${currentView === 'admin' ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            onClick={() => onViewChange('admin')}
          >
            <ShieldAlert size={16} />
            Admin Panel
          </button>
        )}

        {user && user.role === 'user' && (
          <button
            id="nav-orders-btn"
            className={`btn btn-text ${currentView === 'orders' ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            onClick={() => onViewChange('orders')}
          >
            <ClipboardList size={16} />
            My Orders
          </button>
        )}

        {/* Cart Drawer Trigger */}
        <button
          id="nav-cart-trigger"
          className="btn-cart"
          onClick={onCartClick}
          aria-label="View Cart"
        >
          <ShoppingBag size={20} />
          {cartItemsCount > 0 && (
            <span className="cart-badge" id="nav-cart-count">
              {cartItemsCount}
            </span>
          )}
        </button>

        {/* User Auth Info */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Hi, {user.name.split(' ')[0]}
            </span>
            <button
              id="nav-logout-btn"
              className="btn btn-outline"
              style={{ padding: '8px 12px' }}
              onClick={onLogout}
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button
            id="nav-login-btn"
            className="btn btn-primary"
            onClick={onAuthClick}
          >
            <User size={16} />
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
