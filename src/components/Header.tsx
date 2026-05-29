import React from "react";
import { Search, ShoppingCart, Store, Home } from "lucide-react";

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  cartCount: number;
  onCartClick: () => void;
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  cartCount,
  onCartClick,
  currentTab,
  setCurrentTab
}) => {
  return (
    <header className="header">
      <div className="container header-container">
        {/* Logo */}
        <div className="logo" onClick={() => setCurrentTab("home")} style={{ cursor: "pointer" }}>
          <span className="logo-save">Save</span>
          <span className="logo-4">4</span>
          <span className="logo-less">Less</span>
        </div>

        {/* Search Bar - only shown if on catalog/home view */}
        <div className="search-bar">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            className="search-input"
            placeholder="¿Qué estás buscando hoy?..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Navigation & Cart */}
        <nav className="header-nav">
          <button
            className={`btn-nav-tab nav-link ${currentTab === "home" ? "active" : ""}`}
            onClick={() => setCurrentTab("home")}
            style={{ background: "none", border: "none", display: "flex", alignItems: "center", gap: "6px" }}
          >
            <Home size={18} />
            <span>Inicio</span>
          </button>

          <button
            className={`btn-nav-tab nav-link ${currentTab === "sell" ? "active" : ""}`}
            onClick={() => setCurrentTab("sell")}
            style={{ background: "none", border: "none", display: "flex", alignItems: "center", gap: "6px" }}
          >
            <Store size={18} />
            <span>Vender</span>
          </button>

          {/* Cart Icon */}
          <button className="cart-btn" onClick={onCartClick} aria-label="Abrir carrito">
            <ShoppingCart size={24} />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>
        </nav>
      </div>
    </header>
  );
};
