import React from 'react';
import { Star, Plus, Minus, Edit, Trash2 } from 'lucide-react';

const FoodCard = ({
  food,
  cartItem,
  onAddToCart,
  onUpdateQty,
  isAdmin,
  onEditClick,
  onDeleteClick,
}) => {
  const { _id, name, price, description, image, category, rating, isAvailable, isVeg = true } = food;

  return (
    <div className={`food-card ${!isAvailable ? 'unavailable' : ''}`} id={`food-card-${_id}`}>
      <div className="food-card-img-wrapper">
        <img
          src={image}
          alt={name}
          className="food-card-img"
          loading="lazy"
        />
        <div className="food-rating-badge">
          <Star size={14} className="rating-star-icon" fill="currentColor" />
          <span>{rating.toFixed(1)}</span>
        </div>
        {!isAvailable && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 700,
              fontSize: '1.1rem',
            }}
          >
            Sold Out
          </div>
        )}
      </div>

      <div className="food-card-content">
        <div className="food-card-title-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
            <span className={`diet-indicator ${isVeg ? 'veg' : 'non-veg'}`} title={isVeg ? 'Veg' : 'Non-Veg'}>
              <span className="diet-dot"></span>
            </span>
            <h3 className="food-card-title" style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{name}</h3>
          </div>
          <span className="food-card-price">₹{Number(price).toLocaleString('en-IN')}</span>
        </div>
        
        <p className="food-card-desc">{description}</p>
        
        <span
          style={{
            alignSelf: 'flex-start',
            fontSize: '0.75rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            backgroundColor: 'var(--border-color)',
            padding: '2px 8px',
            borderRadius: '4px',
            color: 'var(--text-muted)',
            marginBottom: '16px',
          }}
        >
          {category}
        </span>

        <div className="food-card-footer">
          {isAdmin ? (
            <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
              <button
                id={`admin-edit-food-${_id}`}
                className="btn btn-outline"
                style={{ flex: 1, padding: '8px 12px' }}
                onClick={() => onEditClick(food)}
              >
                <Edit size={16} />
                Edit
              </button>
              <button
                id={`admin-delete-food-${_id}`}
                className="btn btn-outline"
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  color: 'var(--danger)',
                  borderColor: 'rgba(239, 68, 68, 0.2)',
                }}
                onClick={() => onDeleteClick(_id)}
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          ) : isAvailable ? (
            cartItem ? (
              <div className="qty-selector" style={{ width: '100%', justifyContent: 'space-between' }}>
                <button
                  id={`card-qty-dec-${_id}`}
                  className="qty-btn"
                  onClick={() => onUpdateQty(_id, cartItem.qty - 1)}
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} />
                </button>
                <span className="qty-val" id={`card-qty-val-${_id}`}>{cartItem.qty}</span>
                <button
                  id={`card-qty-inc-${_id}`}
                  className="qty-btn"
                  onClick={() => onUpdateQty(_id, cartItem.qty + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={16} />
                </button>
              </div>
            ) : (
              <button
                id={`add-to-cart-btn-${_id}`}
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => onAddToCart(food)}
              >
                <Plus size={16} />
                Add to Cart
              </button>
            )
          ) : (
            <button className="btn btn-outline" style={{ width: '100%', cursor: 'not-allowed' }} disabled>
              Unavailable
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodCard;
