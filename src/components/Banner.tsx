import React from "react";
import { ShieldCheck, Truck, Percent, Award, ArrowRight } from "lucide-react";

interface BannerProps {
  onExploreClick: () => void;
}

export const Banner: React.FC<BannerProps> = ({ onExploreClick }) => {
  return (
    <div className="banner-section">
      {/* Hero Promo Banner */}
      <div className="banner">
        <div className="banner-content">
          <div className="banner-tag">Oferta Especial de Apertura</div>
          <h1 className="banner-title">
            ¡Ahorra en tus compras diarias del súper!
          </h1>
          <p className="banner-desc">
            Usa el código <strong style={{ color: "#FFF", backgroundColor: "var(--color-primary)", padding: "2px 8px", borderRadius: "4px" }}>SAVE10</strong> para obtener un <strong>10% de descuento</strong> extra en tu primer pedido.
          </p>
          <button className="btn btn-primary" onClick={onExploreClick}>
            Explorar catálogo <ArrowRight size={18} />
          </button>
        </div>

        {/* Decorative background shapes */}
        <div 
          style={{
            position: "absolute",
            right: "-10%",
            bottom: "-20%",
            width: "400px",
            height: "400px",
            borderRadius: "50%",
            background: "radial-gradient(circle, var(--color-primary) 0%, transparent 70%)",
            opacity: 0.25,
            zIndex: 1,
            pointerEvents: "none"
          }}
        />
        <div 
          style={{
            position: "absolute",
            right: "15%",
            top: "-10%",
            width: "200px",
            height: "200px",
            borderRadius: "50%",
            background: "radial-gradient(circle, #FFF 0%, transparent 60%)",
            opacity: 0.05,
            zIndex: 1,
            pointerEvents: "none"
          }}
        />
      </div>

      {/* Benefits Section */}
      <div className="benefits-grid">
        <div className="benefit-card">
          <div className="benefit-icon-wrapper">
            <Truck size={36} />
          </div>
          <div>
            <h3 className="benefit-title">Envío rápido</h3>
            <p className="benefit-desc">Entrega a tu puerta en menos de 2 horas.</p>
          </div>
        </div>

        <div className="benefit-card">
          <div className="benefit-icon-wrapper">
            <Percent size={36} />
          </div>
          <div>
            <h3 className="benefit-title">Precios más bajos</h3>
            <p className="benefit-desc">Garantizamos ahorro en cada producto.</p>
          </div>
        </div>

        <div className="benefit-card">
          <div className="benefit-icon-wrapper">
            <ShieldCheck size={36} />
          </div>
          <div>
            <h3 className="benefit-title">Pago 100% seguro</h3>
            <p className="benefit-desc">Pasarela de pago cifrada y simulada.</p>
          </div>
        </div>

        <div className="benefit-card">
          <div className="benefit-icon-wrapper">
            <Award size={36} />
          </div>
          <div>
            <h3 className="benefit-title">Ofertas semanales</h3>
            <p className="benefit-desc">Descuentos nuevos todos los lunes.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
