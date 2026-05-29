import React, { useState } from "react";
import { X, CreditCard, Lock, ShieldAlert, Loader } from "lucide-react";
import { supabase } from "../supabaseClient";
import type { Product } from "../data/products";

interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderSummary {
  orderId: string;
  customerName: string;
  email: string;
  address: string;
  city: string;
  zipCode: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  couponApplied: string;
  onOrderComplete: (summary: OrderSummary) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  couponApplied,
  onOrderComplete
}) => {
  const [step, setStep] = useState(1); // 1: Shipping Info, 2: Payment Info
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stockError, setStockError] = useState("");

  // Form fields
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
    cardName: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvv: ""
  });

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  // Price calculations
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
  const shippingCost = subtotalWithDiscount >= 40 || subtotalWithDiscount === 0 ? 0 : 5.00;
  const total = subtotalWithDiscount + shippingCost;

  // Input handlers with formatting helpers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let formattedValue = value;

    if (name === "cardNumber") {
      const digits = value.replace(/\D/g, "").slice(0, 16);
      const matches = digits.match(/\d{1,4}/g);
      formattedValue = matches ? matches.join(" ") : "";
    } else if (name === "cardExpiry") {
      const digits = value.replace(/\D/g, "").slice(0, 4);
      if (digits.length >= 3) {
        formattedValue = `${digits.slice(0, 2)}/${digits.slice(2)}`;
      } else {
        formattedValue = digits;
      }
    } else if (name === "cardCvv") {
      formattedValue = value.replace(/\D/g, "").slice(0, 3);
    } else if (name === "phone") {
      formattedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormData({ ...formData, [name]: formattedValue });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validateStep1 = () => {
    const tempErrors: Record<string, string> = {};
    if (!formData.name.trim()) tempErrors.name = "El nombre completo es requerido.";
    if (!formData.email.trim()) {
      tempErrors.email = "El correo electrónico es requerido.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = "Formato de correo no válido.";
    }
    if (!formData.phone.trim()) {
      tempErrors.phone = "El teléfono es requerido.";
    } else if (formData.phone.length < 10) {
      tempErrors.phone = "Debe tener 10 dígitos.";
    }
    if (!formData.address.trim()) tempErrors.address = "La dirección de envío es requerida.";
    if (!formData.city.trim()) tempErrors.city = "La ciudad es requerida.";
    if (!formData.zipCode.trim()) {
      tempErrors.zipCode = "El código postal es requerido.";
    } else if (formData.zipCode.length < 4) {
      tempErrors.zipCode = "Código postal no válido.";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const validateStep2 = () => {
    const tempErrors: Record<string, string> = {};
    if (!formData.cardName.trim()) tempErrors.cardName = "El nombre en la tarjeta es requerido.";
    if (!formData.cardNumber.trim() || formData.cardNumber.replace(/\s/g, "").length !== 16) {
      tempErrors.cardNumber = "Número de tarjeta de 16 dígitos inválido.";
    }
    if (!formData.cardExpiry.trim() || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(formData.cardExpiry)) {
      tempErrors.cardExpiry = "Fecha inválida (MM/AA).";
    }
    if (!formData.cardCvv.trim() || formData.cardCvv.length < 3) {
      tempErrors.cardCvv = "CVV de 3 dígitos requerido.";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleCompleteOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep2() || isSubmitting) return;

    setIsSubmitting(true);
    setStockError("");

    try {
      // 1. Verify live stock in Supabase for each cart product
      const productIds = cartItems
        .filter(item => !item.product.seller_name)
        .map(item => item.product.id);
      
      const marketplaceIds = cartItems
        .filter(item => !!item.product.seller_name)
        .map(item => item.product.id);

      // Verify supermarket products
      if (productIds.length > 0) {
        const { data: dbProducts, error: fetchErr } = await supabase
          .from("products")
          .select("id, name, stock")
          .in("id", productIds);

        if (fetchErr) throw fetchErr;

        for (const item of cartItems.filter(item => !item.product.seller_name)) {
          const dbProd = dbProducts?.find(p => p.id === item.product.id);
          if (!dbProd || dbProd.stock < item.quantity) {
            setStockError(`El producto "${item.product.name}" solo tiene ${dbProd?.stock || 0} unidades disponibles.`);
            setIsSubmitting(false);
            return;
          }
        }
      }

      // Verify marketplace products
      if (marketplaceIds.length > 0) {
        const { data: dbMarketplace, error: fetchMarketplaceErr } = await supabase
          .from("marketplace_products")
          .select("id, name, stock")
          .in("id", marketplaceIds);

        if (fetchMarketplaceErr) throw fetchMarketplaceErr;

        for (const item of cartItems.filter(item => !!item.product.seller_name)) {
          const dbProd = dbMarketplace?.find(p => p.id === item.product.id);
          if (!dbProd || dbProd.stock < item.quantity) {
            setStockError(`El producto del vendedor "${item.product.name}" solo tiene ${dbProd?.stock || 0} unidades disponibles.`);
            setIsSubmitting(false);
            return;
          }
        }
      }

      // 2. Insert order record into Supabase orders table
      const { data: orderData, error: orderErr } = await supabase
        .from("orders")
        .insert({
          customer_name: formData.name,
          customer_email: formData.email,
          customer_phone: formData.phone,
          delivery_address: formData.address,
          city: formData.city,
          postal_code: formData.zipCode,
          subtotal: Number(subtotal.toFixed(2)),
          discount_total: Number(discountAmount.toFixed(2)),
          shipping_cost: Number(shippingCost.toFixed(2)),
          total: Number(total.toFixed(2)),
          payment_method: "card",
          payment_status: "paid",
          order_status: "pending"
        })
        .select()
        .single();

      if (orderErr) throw orderErr;

      // 3. Insert order items into Supabase order_items table
      const orderItemsPayload = cartItems.map((item) => {
        const itemPrice = getProductPrice(item.product);
        return {
          order_id: orderData.id,
          product_id: item.product.id,
          product_name: item.product.name,
          quantity: item.quantity,
          unit_price: Number(itemPrice.toFixed(2)),
          total_price: Number((itemPrice * item.quantity).toFixed(2))
        };
      });

      const { error: itemsErr } = await supabase
        .from("order_items")
        .insert(orderItemsPayload);

      if (itemsErr) throw itemsErr;

      // 4. Update/decrement stock in Supabase
      for (const item of cartItems) {
        const newStock = Math.max(0, item.product.stock - item.quantity);
        if (item.product.seller_name) {
          const { error: updateErr } = await supabase
            .from("marketplace_products")
            .update({ stock: newStock })
            .eq("id", item.product.id);
          if (updateErr) console.error("Error updating marketplace stock", updateErr);
        } else {
          const { error: updateErr } = await supabase
            .from("products")
            .update({ stock: newStock })
            .eq("id", item.product.id);
          if (updateErr) console.error("Error updating product stock", updateErr);
        }
      }

      // 5. Complete order locally and pass OrderSummary up
      onOrderComplete({
        orderId: orderData.id.slice(0, 8).toUpperCase(), // readable short ID
        customerName: formData.name,
        email: formData.email,
        address: formData.address,
        city: formData.city,
        zipCode: formData.zipCode,
        items: cartItems,
        subtotal,
        discount: discountAmount,
        shipping: shippingCost,
        total
      });
      
      setStep(1); // reset step
    } catch (err: any) {
      console.error("Error completing purchase in Supabase", err);
      setStockError("Ocurrió un error al procesar el pedido. Intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <h2 style={{ fontSize: "1.3rem", display: "flex", alignItems: "center", gap: "8px" }}>
            <CreditCard className="color-primary" />
            {step === 1 ? "Información de Envío" : "Método de Pago Simulador"}
          </h2>
          <button className="close-btn" onClick={onClose} aria-label="Cerrar modal" disabled={isSubmitting}>
            <X size={20} />
          </button>
        </div>

        {/* Simulator Warning bar */}
        <div 
          style={{
            backgroundColor: "var(--color-warning-light)",
            borderBottom: "1px solid var(--color-border)",
            padding: "8px 16px",
            fontSize: "0.8rem",
            color: "var(--color-warning)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: 600
          }}
        >
          <ShieldAlert size={16} />
          <span>ESTA TRANSACCIÓN ES TOTALMENTE SIMULADA. No ingreses datos reales de pago.</span>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {stockError && (
            <div 
              style={{
                backgroundColor: "var(--color-primary-light)",
                color: "var(--color-primary)",
                border: "1px solid var(--color-primary)",
                borderRadius: "8px",
                padding: "10px",
                marginBottom: "16px",
                fontSize: "0.85rem",
                fontWeight: 600
              }}
            >
              {stockError}
            </div>
          )}

          {step === 1 ? (
            /* STEP 1: SHIPPING FORM */
            <form onSubmit={handleNextStep}>
              <div className="form-grid">
                <div className="form-group form-full">
                  <label className="form-label" htmlFor="name">Nombre Completo</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="form-input"
                    placeholder="Juan Pérez"
                    value={formData.name}
                    onChange={handleInputChange}
                  />
                  {errors.name && <span className="form-error-msg">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="email">Correo Electrónico</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="form-input"
                    placeholder="juan.perez@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                  {errors.email && <span className="form-error-msg">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="phone">Teléfono (10 dígitos)</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    className="form-input"
                    placeholder="5512345678"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                  {errors.phone && <span className="form-error-msg">{errors.phone}</span>}
                </div>

                <div className="form-group form-full">
                  <label className="form-label" htmlFor="address">Dirección (Calle, Número, Depto)</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    className="form-input"
                    placeholder="Av. Reforma 123, Int. 4"
                    value={formData.address}
                    onChange={handleInputChange}
                  />
                  {errors.address && <span className="form-error-msg">{errors.address}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="city">Ciudad</label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    className="form-input"
                    placeholder="Ciudad de México"
                    value={formData.city}
                    onChange={handleInputChange}
                  />
                  {errors.city && <span className="form-error-msg">{errors.city}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="zipCode">Código Postal</label>
                  <input
                    type="text"
                    id="zipCode"
                    name="zipCode"
                    className="form-input"
                    placeholder="06700"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                  />
                  {errors.zipCode && <span className="form-error-msg">{errors.zipCode}</span>}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "24px" }}>
                <button type="button" className="btn btn-secondary" onClick={onClose}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Continuar al pago
                </button>
              </div>
            </form>
          ) : (
            /* STEP 2: SIMULATED PAYMENT FORM */
            <form onSubmit={handleCompleteOrder}>
              <div className="form-grid">
                <div className="form-group form-full">
                  <label className="form-label" htmlFor="cardName">Nombre en la Tarjeta</label>
                  <input
                    type="text"
                    id="cardName"
                    name="cardName"
                    className="form-input"
                    placeholder="JUAN PEREZ"
                    value={formData.cardName}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                  />
                  {errors.cardName && <span className="form-error-msg">{errors.cardName}</span>}
                </div>

                <div className="form-group form-full">
                  <label className="form-label" htmlFor="cardNumber">Número de Tarjeta (Ficticia)</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="text"
                      id="cardNumber"
                      name="cardNumber"
                      className="form-input"
                      style={{ paddingRight: "40px" }}
                      placeholder="4000 1234 5678 9010"
                      value={formData.cardNumber}
                      onChange={handleInputChange}
                      disabled={isSubmitting}
                    />
                    <CreditCard 
                      size={20} 
                      style={{ 
                        position: "absolute", 
                        right: "12px", 
                        top: "50%", 
                        transform: "translateY(-50%)", 
                        color: "var(--color-text-light)" 
                      }} 
                    />
                  </div>
                  {errors.cardNumber && <span className="form-error-msg">{errors.cardNumber}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="cardExpiry">Vencimiento (MM/AA)</label>
                  <input
                    type="text"
                    id="cardExpiry"
                    name="cardExpiry"
                    className="form-input"
                    placeholder="12/28"
                    value={formData.cardExpiry}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                  />
                  {errors.cardExpiry && <span className="form-error-msg">{errors.cardExpiry}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="cardCvv">CVV (3 dígitos)</label>
                  <input
                    type="password"
                    id="cardCvv"
                    name="cardCvv"
                    className="form-input"
                    placeholder="123"
                    value={formData.cardCvv}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                  />
                  {errors.cardCvv && <span className="form-error-msg">{errors.cardCvv}</span>}
                </div>
              </div>

              {/* Order total confirmation */}
              <div 
                style={{
                  backgroundColor: "var(--color-bg-subtle)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "8px",
                  padding: "12px",
                  marginTop: "16px",
                  display: "flex",
                  justifyContent: "space-between",
                  fontWeight: 700
                }}
              >
                <span>Total a Pagar:</span>
                <span className="color-primary">${total.toFixed(2)}</span>
              </div>

              <div 
                style={{
                  display: "flex", 
                  alignItems: "center", 
                  gap: "8px", 
                  marginTop: "16px", 
                  fontSize: "0.8rem", 
                  color: "var(--color-text-muted)"
                }}
              >
                <Lock size={14} />
                <span>Simulador de seguridad SSL activo. No se guardan registros reales de cobro.</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", marginTop: "24px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep(1)} disabled={isSubmitting}>
                  Atrás
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting} style={{ gap: "6px" }}>
                  {isSubmitting && <Loader className="animate-spin" size={16} />}
                  {isSubmitting ? "Procesando..." : "Confirmar Compra"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
