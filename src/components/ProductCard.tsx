import React, { useState, useEffect } from "react";
import { Star, Plus, Minus, ShoppingBag } from "lucide-react";
import type { Product } from "../data/products";

interface ProductCardProps {
  product: Product;
  cartQty: number;
  onAddToCart: (qty: number) => void;
  onUpdateCartQty: (qty: number) => void;
  onRemoveFromCart: () => void;
}

// Inline SVG grocery bag placeholder data URL (Base64 encoded for 100% browser compatibility)
const FALLBACK_IMAGE = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiB2aWV3Qm94PSIwIDAgMjQgMjQiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzcxODA5NiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik02IDJMMyA2djE0YTIgMiAwIDAgMCAyIDJoMTRhMiAyIDAgMCAwIDItMlY2bC0zLTR6Ij48L3BhdGg+PGxpbmUgeDE9IjMiIHkxPSI2IiB4Mj0iMjEiIHkyPSI2Ij48L2xpbmU+PHBhdGggZD0iTTE2IDEwYTQgNCAwIDAgMS04IDAiPjwvcGF0aD48L3N2Zz4=`;

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  cartQty,
  onAddToCart,
  onUpdateCartQty,
  onRemoveFromCart
}) => {
  const { 
    name, 
    price, 
    image_url, 
    description, 
    stock, 
    min_stock = 3, 
    unit = "pieza", 
    discount_percentage = 0, 
    is_offer = false, 
    rating = 5.0, 
    seller_name 
  } = product;

  // Stateful image to handle load failures gracefully
  const [imgSrc, setImgSrc] = useState<string>(image_url || FALLBACK_IMAGE);

  useEffect(() => {
    setImgSrc(image_url || FALLBACK_IMAGE);
  }, [image_url]);

  const handleImageError = () => {
    setImgSrc(FALLBACK_IMAGE);
  };

  // Calculate discounted price
  const hasDiscount = is_offer && discount_percentage > 0;
  const discountedPrice = hasDiscount 
    ? Number((price * (1 - discount_percentage / 100)).toFixed(2)) 
    : price;

  const isOutOfStock = stock <= 0;
  const isLowStock = !isOutOfStock && stock <= min_stock;

  const handleAddOne = () => {
    if (cartQty === 0) {
      onAddToCart(1);
    } else if (cartQty < stock) {
      onUpdateCartQty(cartQty + 1);
    }
  };

  const handleSubOne = () => {
    if (cartQty === 1) {
      onRemoveFromCart();
    } else {
      onUpdateCartQty(cartQty - 1);
    }
  };

  return (
    <div className={`product-card ${isOutOfStock ? "out-of-stock" : ""}`}>
      {/* Product Image & Badges */}
      <div className="product-img-wrapper">
        <img 
          src={imgSrc} 
          alt={name} 
          className="product-img" 
          onError={handleImageError}
          loading="lazy" 
        />
        
        <div className="product-badges">
          {hasDiscount && (
            <span className="badge badge-offer">-{discount_percentage}% Off</span>
          )}
          {rating >= 4.7 && (
            <span className="badge badge-popular">Popular</span>
          )}
          {seller_name && (
            <span className="badge" style={{ backgroundColor: "#E2E8F0", color: "#4A5568", fontSize: "0.7rem" }}>
              Socio: {seller_name}
            </span>
          )}
          {isOutOfStock && (
            <span className="badge" style={{ backgroundColor: "var(--color-danger)", color: "#FFF" }}>Agotado</span>
          )}
          {isLowStock && (
            <span className="badge" style={{ backgroundColor: "var(--color-warning)", color: "#FFF" }}>
              ¡Solo {stock} disp.!
            </span>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="product-info">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="product-category" style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>
            Unidad: {unit}
          </span>
          {/* Rating */}
          <div className="product-rating" style={{ margin: 0 }}>
            <Star size={14} fill="#D69E2E" color="#D69E2E" />
            <span style={{ fontWeight: 600 }}>{Number(rating).toFixed(1)}</span>
          </div>
        </div>

        <h3 className="product-name" title={name} style={{ marginBlock: "6px" }}>{name}</h3>

        <p className="product-desc" style={{ fontSize: "0.8rem", height: "36px", margin: 0 }}>
          {description || "Sin descripción disponible."}
        </p>

        {/* Stock Level Indicator text */}
        <div style={{ marginBlock: "8px", fontSize: "0.8rem", fontWeight: 600 }}>
          {isOutOfStock ? (
            <span style={{ color: "var(--color-danger)" }}>Agotado temporalmente</span>
          ) : isLowStock ? (
            <span style={{ color: "var(--color-warning)" }}>¡Stock bajo! Quedan {stock} {stock === 1 ? unit : unit + "s"}</span>
          ) : (
            <span style={{ color: "var(--color-success)" }}>Disponible: {stock} {stock === 1 ? unit : unit + "s"}</span>
          )}
        </div>

        {/* Price & Cart Actions */}
        <div className="product-footer" style={{ marginTop: "auto" }}>
          <div className="product-price-wrapper">
            {hasDiscount ? (
              <>
                <span className="product-price">${discountedPrice.toFixed(2)}</span>
                <span className="product-price-old">${Number(price).toFixed(2)}</span>
              </>
            ) : (
              <span className="product-price">${Number(price).toFixed(2)}</span>
            )}
          </div>

          {/* Add to Cart Actions */}
          {isOutOfStock ? (
            <button className="btn btn-secondary" disabled style={{ padding: "8px 12px", minHeight: "36px" }}>
              Sin stock
            </button>
          ) : cartQty > 0 ? (
            <div className="qty-selector">
              <button 
                className="qty-btn" 
                onClick={handleSubOne} 
                aria-label="Disminuir cantidad"
              >
                <Minus size={14} />
              </button>
              <span className="qty-val" aria-live="polite">{cartQty}</span>
              <button 
                className="qty-btn" 
                onClick={handleAddOne} 
                disabled={cartQty >= stock}
                aria-label="Aumentar cantidad"
              >
                <Plus size={14} />
              </button>
            </div>
          ) : (
            <button 
              className="btn btn-primary" 
              onClick={() => onAddToCart(1)}
              style={{ padding: "8px 12px", minHeight: "36px" }}
              aria-label={`Agregar ${name} al carrito`}
            >
              <ShoppingBag size={16} style={{ marginRight: "4px" }} />
              Agregar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
