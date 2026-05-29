import React from "react";

interface FilterState {
  sortBy: string;
  showOnlyOffers: boolean;
  showOnlySellers: boolean;
}

interface ProductFiltersProps {
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  resultCount: number;
}

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  filters,
  onFilterChange,
  resultCount
}) => {
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, sortBy: e.target.value });
  };

  const handleOfferToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, showOnlyOffers: e.target.checked });
  };

  const handleSellerToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, showOnlySellers: e.target.checked });
  };

  return (
    <div className="filters-section">
      <div className="filter-group">
        <span style={{ fontWeight: 600, color: "var(--color-text-muted)" }}>
          {resultCount} {resultCount === 1 ? "producto encontrado" : "productos encontrados"}
        </span>
      </div>

      <div className="filter-group">
        {/* Toggle Offers */}
        <label className="checkbox-label">
          <input
            type="checkbox"
            className="checkbox-input"
            checked={filters.showOnlyOffers}
            onChange={handleOfferToggle}
          />
          <span>Solo en Oferta</span>
        </label>

        {/* Toggle Seller products */}
        <label className="checkbox-label">
          <input
            type="checkbox"
            className="checkbox-input"
            checked={filters.showOnlySellers}
            onChange={handleSellerToggle}
          />
          <span>Venta por Vendedores</span>
        </label>

        {/* Sort Select */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--color-text-muted)" }}>Ordenar por:</span>
          <select
            className="select-filter"
            value={filters.sortBy}
            onChange={handleSortChange}
            aria-label="Ordenar productos"
          >
            <option value="popular">Más populares</option>
            <option value="price-asc">Precio: menor a mayor</option>
            <option value="price-desc">Precio: mayor a menor</option>
            <option value="name-asc">Nombre: A-Z</option>
          </select>
        </div>
      </div>
    </div>
  );
};
