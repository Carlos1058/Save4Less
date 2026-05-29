import React, { useState } from "react";
import { X, Trash2, Plus, Minus, Tag, AlertCircle, ShoppingBag } from "lucide-react";
import type { Product } from "../data/products";

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQty: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
  couponApplied: string;
  onApplyCoupon: (code: string) => boolean;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemove,
  onCheckout,
  couponApplied,
  onApplyCoupon
}) => {
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");

  if (!isOpen) return null;

  // Calculate prices using database fields
  const getProductPrice = (product: Product) => {
    const hasDiscount = product.is_offer && product.discount_percentage && product.discount_percentage > 0;
    return hasDiscount 
      ? Number((product.price * (1 - product.discount_percentage / 100)).toFixed(2)) 
      : product.price;
  };

  const subtotal = cartItems.reduce((acc, item) => {
    return acc + getProductPrice(item.product) * item.quantity;
  }, 0);

  const discountAmount = couponApplied ? Number((subtotal * 0.1).toFixed(2)) : 0;
  const subtotalWithDiscount = subtotal - discountAmount;

  // Free shipping threshold is $40.00
  const freeShippingThreshold = 40;
  const shippingCost = subtotalWithDiscount >= freeShippingThreshold || subtotalWithDiscount === 0 ? 0 : 5.00;
  const total = subtotalWithDiscount + shippingCost;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    const success = onApplyCoupon(couponInput.trim().toUpperCase());
    if (success) {
      setCouponInput("");
    } else {
      setCouponError("Cupón inválido. Intenta con 'SAVE10'");
    }
  };

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        {/* Cart Header */}
        <div className="cart-header">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <ShoppingBag size={24} />
            <h2 style={{ fontSize: "1.25rem" }}>Tu Carrito</h2>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Cerrar carrito">
            <X size={20} />
          </button>
        </div>

        {/* Cart Body */}
        {cartItems.length === 0 ? (
          <div className="empty-cart-state">
            <ShoppingBag size={64} strokeWidth={1} />
            <div>
              <h3>Tu carrito está vacío</h3>
              <p style={{ marginTop: "4px" }}>Agrega deliciosos productos para comenzar.</p>
            </div>
            <button className="btn btn-primary" onClick={onClose} style={{ marginTop: "12px" }}>
              Volver al catálogo
            </button>
          </div>
        ) : (
          <>
            {/* Items list */}
            <div className="cart-items-list">
              {cartItems.map((item) => {
                const itemPrice = getProductPrice(item.product);
                const hasDiscount = item.product.is_offer && item.product.discount_percentage && item.product.discount_percentage > 0;
                return (
                  <div key={item.product.id} className="cart-item">
                    <img 
                      src={item.product.image_url || `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM3MTgwOTYiIHN0cm9rZS13aWR0aD0iMiI+PHBhdGggZD0iTTUgMkwzIDZ2MTRhMiAyIDAgMCAwIDIgMmgxNGEyIDIgMCAwIDAgMi0yVjZsLTMtNHoiPjwvcGF0aD48L3N2Zz4=`} 
                      alt={item.product.name} 
                      className="cart-item-img" 
                      onError={(e) => {
                        e.currentTarget.src = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM3MTgwOTYiIHN0cm9rZS13aWR0aD0iMiI+PHBhdGggZD0iTTUgMkwzIDZ2MTRhMiAyIDAgMCAwIDIgMmgxNGEyIDIgMCAwIDAgMi0yVjZsLTMtNHoiPjwvcGF0aD48L3N2Zz4=`;
                      }}
                    />
                    
                    <div className="cart-item-details">
                      <div className="cart-item-name">{item.product.name}</div>
                      <div className="cart-item-price">
                        ${itemPrice.toFixed(2)}{" "}
                        {hasDiscount && (
                          <span style={{ fontSize: "0.75rem", color: "var(--color-primary)", marginLeft: "4px" }}>
                            (-{item.product.discount_percentage}%)
                          </span>
                        )}
                      </div>
                      
                      {/* Quantity selector inside cart item */}
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "8px" }}>
                        <div className="qty-selector">
                          <button 
                            className="qty-btn" 
                            style={{ width: "24px", height: "28px" }}
                            onClick={() => {
                              if (item.quantity === 1) {
                                onRemove(item.product.id);
                              } else {
                                onUpdateQty(item.product.id, item.quantity - 1);
                              }
                            }}
                          >
                            <Minus size={12} />
                          </button>
                          <span className="qty-val" style={{ width: "24px" }}>{item.quantity}</span>
                          <button 
                            className="qty-btn" 
                            style={{ width: "24px", height: "28px" }}
                            onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
                            disabled={item.quantity >= item.product.stock}
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                          Total: ${(itemPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <button 
                      className="cart-item-remove" 
                      onClick={() => onRemove(item.product.id)}
                      aria-label={`Eliminar ${item.product.name}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Summary & Checkout Area */}
            <div className="cart-summary">
              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="coupon-section">
                <input
                  type="text"
                  className="coupon-input"
                  placeholder="Código de descuento"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  disabled={!!couponApplied}
                />
                <button 
                  type="submit" 
                  className="btn btn-secondary coupon-btn"
                  disabled={!couponInput || !!couponApplied}
                >
                  {couponApplied ? "Aplicado" : "Aplicar"}
                </button>
              </form>

              {couponError && (
                <div style={{ color: "var(--color-danger)", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "4px", marginBottom: "8px" }}>
                  <AlertCircle size={14} />
                  <span>{couponError}</span>
                </div>
              )}

              {couponApplied && (
                <div style={{ color: "var(--color-success)", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "4px", marginBottom: "8px", fontWeight: 600 }}>
                  <Tag size={14} />
                  <span>¡Cupón {couponApplied} aplicado con éxito (10% descuento)!</span>
                </div>
              )}

              {/* Price Details */}
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              
              {couponApplied && (
                <div className="summary-row" style={{ color: "var(--color-success)" }}>
                  <span>Descuento (10%)</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="summary-row">
                <span>Envío</span>
                <span>{shippingCost === 0 ? "Gratis" : `$${shippingCost.toFixed(2)}`}</span>
              </div>

              {shippingCost > 0 && (
                <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", textAlign: "right" }}>
                  Agrega ${(freeShippingThreshold - subtotalWithDiscount).toFixed(2)} más para envío GRATIS.
                </div>
              )}

              <div className="summary-row total">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>

              <button 
                className="btn btn-primary" 
                style={{ width: "100%", marginTop: "10px", fontSize: "1.05rem" }}
                onClick={onCheckout}
              >
                Continuar al pago
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
