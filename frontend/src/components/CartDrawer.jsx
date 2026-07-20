import React, { useState } from 'react';
import { X, ShoppingBag, Plus, Minus, ArrowRight, CreditCard, ChevronLeft } from 'lucide-react';

const CartDrawer = ({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  user,
  onCheckoutSuccess,
  onAuthTrigger,
}) => {
  const [isCheckoutStep, setIsCheckoutStep] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    address: '',
    city: '',
    postalCode: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);

  const formatINR = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;
  const itemsPrice = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shippingPrice = itemsPrice > 300 || itemsPrice === 0 ? 0 : 40;
  const totalPrice = itemsPrice + shippingPrice;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleNextStep = () => {
    if (!user) {
      onAuthTrigger();
      return;
    }
    setIsCheckoutStep(true);
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!shippingAddress.address || !shippingAddress.city || !shippingAddress.postalCode || !shippingAddress.phone) {
      alert('Please fill out all shipping details.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          orderItems: cart.map((item) => ({
            name: item.name,
            qty: item.qty,
            price: item.price,
            image: item.image,
            food: item._id,
          })),
          shippingAddress,
          paymentMethod: 'Card',
          itemsPrice,
          shippingPrice,
          totalPrice,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        onCheckoutSuccess();
        setIsCheckoutStep(false);
        setShippingAddress({ address: '', city: '', postalCode: '', phone: '' });
        onClose();
      } else {
        alert(data.message || 'Something went wrong while placing the order.');
      }
    } catch (error) {
      console.error(error);
      alert('Could not connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`cart-drawer-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} id="cart-overlay">
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()} id="cart-drawer-container">
        <div className="cart-drawer-header">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingBag size={22} style={{ color: 'var(--primary)' }} />
            {isCheckoutStep ? 'Checkout' : 'Your Basket'}
          </h2>
          <button id="cart-close-btn" className="btn btn-outline" style={{ padding: '8px' }} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {cart.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px',
              textAlign: 'center',
              color: 'var(--text-muted)',
            }}
          >
            <ShoppingBag size={64} strokeWidth={1} style={{ marginBottom: '16px', color: 'var(--text-muted)' }} />
            <h3>Your basket is empty</h3>
            <p style={{ fontSize: '0.9rem', marginTop: '8px' }}>Add some delicious items from our menu to get started!</p>
          </div>
        ) : !isCheckoutStep ? (
          <>
            <div className="cart-drawer-items" id="cart-items-container">
              {cart.map((item) => (
                <div className="cart-item" key={item._id} id={`cart-item-${item._id}`}>
                  <img src={item.image} alt={item.name} className="cart-item-img" />
                  <div className="cart-item-info">
                    <h4 className="cart-item-title">{item.name}</h4>
                    <span className="cart-item-price">{formatINR(item.price * item.qty)}</span>
                  </div>
                  <div className="qty-selector">
                    <button
                      id={`cart-dec-${item._id}`}
                      className="qty-btn"
                      onClick={() => onUpdateQty(item._id, item.qty - 1)}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="qty-val" id={`cart-val-${item._id}`}>{item.qty}</span>
                    <button
                      id={`cart-inc-${item._id}`}
                      className="qty-btn"
                      onClick={() => onUpdateQty(item._id, item.qty + 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-drawer-footer">
              <div className="cart-price-summary">
                <div className="price-row">
                  <span>Subtotal</span>
                  <span>{formatINR(itemsPrice)}</span>
                </div>
                <div className="price-row">
                  <span>Delivery</span>
                  <span>{shippingPrice === 0 ? 'FREE' : formatINR(shippingPrice)}</span>
                </div>
                <div className="price-row total">
                  <span>Total</span>
                  <span>{formatINR(totalPrice)}</span>
                </div>
              </div>
              <button
                id="cart-checkout-btn"
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px' }}
                onClick={handleNextStep}
              >
                Proceed to Checkout
                <ArrowRight size={18} />
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmitOrder} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div className="cart-drawer-items" style={{ gap: '16px' }}>
              <button
                type="button"
                id="checkout-back-btn"
                className="btn btn-text"
                style={{ alignSelf: 'flex-start', paddingLeft: 0, marginBottom: '8px', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}
                onClick={() => setIsCheckoutStep(false)}
              >
                <ChevronLeft size={16} />
                Back to basket
              </button>

              <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Delivery Details</h3>

              <div className="form-group">
                <label className="form-label" htmlFor="checkout-address">Street Address</label>
                <input
                  type="text"
                  id="checkout-address"
                  name="address"
                  className="form-input"
                  placeholder="e.g. 123 Main St, Apt 4B"
                  value={shippingAddress.address}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="checkout-city">City</label>
                <input
                  type="text"
                  id="checkout-city"
                  name="city"
                  className="form-input"
                  placeholder="e.g. New York"
                  value={shippingAddress.city}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="checkout-postal">Postal / ZIP Code</label>
                <input
                  type="text"
                  id="checkout-postal"
                  name="postalCode"
                  className="form-input"
                  placeholder="e.g. 10001"
                  value={shippingAddress.postalCode}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="checkout-phone">Phone Number</label>
                <input
                  type="tel"
                  id="checkout-phone"
                  name="phone"
                  className="form-input"
                  placeholder="e.g. +1 555-0199"
                  value={shippingAddress.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div
                style={{
                  marginTop: '16px',
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--success-light)',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start',
                }}
              >
                <CreditCard size={20} style={{ color: 'var(--success)', marginTop: '2px' }} />
                <div>
                  <h4 style={{ fontSize: '0.9rem', color: 'var(--secondary)' }}>Mock Secure Payment</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Your order will be instantly approved and marked as Paid for this demonstration.
                  </p>
                </div>
              </div>
            </div>

            <div className="cart-drawer-footer">
              <div className="cart-price-summary">
                <div className="price-row total">
                  <span>Grand Total</span>
                  <span>{formatINR(totalPrice)}</span>
                </div>
              </div>
              <button
                type="submit"
                id="checkout-submit-btn"
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px' }}
                disabled={loading}
              >
                {loading ? 'Placing Order...' : `Pay & Place Order`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
