import React from "react";

export const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container">
        {/* Footer Top Links */}
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo">
              <span className="logo-save">Save</span>
              <span className="logo-4">4</span>
              <span className="logo-less">Less</span>
            </div>
            <p style={{ fontSize: "0.9rem", color: "var(--color-text-light)", marginTop: "10px" }}>
              Tu supermercado de confianza. Productos frescos, precios bajos y entrega rápida directo a tu puerta.
            </p>
          </div>

          <div className="footer-col">
            <span className="footer-col-title">Categorías</span>
            <span className="footer-link">Frutas y verduras</span>
            <span className="footer-link">Carnes y pescados</span>
            <span className="footer-link">Lácteos y quesos</span>
            <span className="footer-link">Snacks y bebidas</span>
          </div>

          <div className="footer-col">
            <span className="footer-col-title">Nosotros</span>
            <span className="footer-link">Quiénes somos</span>
            <span className="footer-link">Bolsa de trabajo</span>
            <span className="footer-link">Vender con nosotros</span>
            <span className="footer-link">Prensa y noticias</span>
          </div>

          <div className="footer-col">
            <span className="footer-col-title">Ayuda & Soporte</span>
            <span className="footer-link">Preguntas Frecuentes</span>
            <span className="footer-link">Políticas de Devolución</span>
            <span className="footer-link">Términos de Servicio</span>
            <span className="footer-link">Contacto y Ayuda</span>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div>
            &copy; {new Date().getFullYear()} Save4Less Supermercados S.A. Todos los derechos reservados. Proyecto de simulación e-commerce.
          </div>
          <div style={{ display: "flex", gap: "15px" }}>
            <span className="footer-link">Privacidad</span>
            <span className="footer-link">Cookies</span>
            <span className="footer-link">Condiciones</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
