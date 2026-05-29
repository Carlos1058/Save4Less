import React from "react";
import { CheckCircle2, ShoppingBag } from "lucide-react";
import type { OrderSummary } from "./CheckoutModal";

interface SuccessScreenProps {
  order: OrderSummary;
  onContinueShopping: () => void;
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({
  order,
  onContinueShopping
}) => {
  return (
    <div className="container success-screen">
      <div className="success-icon-wrapper">
        <CheckCircle2 size={48} />
      </div>

      <h1 style={{ marginBottom: "var(--space-xs)" }}>¡Gracias por tu compra!</h1>
      <p style={{ color: "var(--color-text-muted)", fontSize: "1.1rem" }}>
        Tu pedido ha sido procesado de forma simulada exitosamente.
      </p>

      <div className="order-summary-box">
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--color-border)", paddingBottom: "10px", marginBottom: "15px" }}>
          <div>
            <strong>Número de Orden:</strong>
            <div style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: "1.1rem" }}>{order.orderId}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <strong>Fecha:</strong>
            <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>
              {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Delivery Details */}
        <div style={{ marginBottom: "15px" }}>
          <h4 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--color-text-muted)", marginBottom: "4px" }}>Detalles de Envío</h4>
          <p style={{ fontSize: "0.95rem" }}><strong>Cliente:</strong> {order.customerName} ({order.email})</p>
          <p style={{ fontSize: "0.95rem" }}><strong>Dirección:</strong> {order.address}, {order.city}, CP {order.zipCode}</p>
          <p style={{ fontSize: "0.85rem", color: "var(--color-warning)", fontWeight: 600, marginTop: "6px" }}>
            ⏰ Tiempo de entrega estimado: 60 - 120 minutos
          </p>
        </div>

        {/* Items purchased */}
        <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "15px", marginBottom: "15px" }}>
          <h4 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--color-text-muted)", marginBottom: "6px" }}>Productos</h4>
          {order.items.map((item) => (
            <div key={item.product.id} className="order-item-row">
              <span>
                {item.product.name} <span style={{ color: "var(--color-text-muted)" }}>x{item.quantity}</span>
              </span>
              <span>
                ${(
                  (item.product.is_offer && item.product.discount_percentage && item.product.discount_percentage > 0
                    ? item.product.price * (1 - item.product.discount_percentage / 100) 
                    : item.product.price) * item.quantity
                ).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        {/* Prices list */}
        <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "10px", display: "flex", flexDirection: "column", gap: "4px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
            <span>Subtotal:</span>
            <span>${order.subtotal.toFixed(2)}</span>
          </div>
          {order.discount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", color: "var(--color-success)" }}>
              <span>Descuento (Cupón):</span>
              <span>-${order.discount.toFixed(2)}</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
            <span>Envío:</span>
            <span>{order.shipping === 0 ? "Gratis" : `$${order.shipping.toFixed(2)}`}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "1.1rem", borderTop: "1px dashed var(--color-border)", paddingTop: "8px", marginTop: "4px" }}>
            <span>Total Pagado:</span>
            <span>${order.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <button className="btn btn-primary" onClick={onContinueShopping} style={{ gap: "8px" }}>
        <ShoppingBag size={18} />
        Seguir comprando
      </button>
    </div>
  );
};
