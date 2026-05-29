import React from "react";
import { 
  Apple, 
  Beef, 
  Milk, 
  Croissant, 
  CupSoda, 
  Sparkles, 
  Heart, 
  Package, 
  Snowflake, 
  Cookie,
  Grid
} from "lucide-react";

interface Category {
  id: string;
  name: string;
}

interface CategoryListProps {
  categories: Category[];
  selectedCategory: string; // Will store the selected category ID (or "" for all)
  onSelectCategory: (categoryId: string) => void;
}

// Icon mapper for categories
const getCategoryIcon = (categoryName: string) => {
  switch (categoryName) {
    case "Frutas y verduras":
      return <Apple size={24} />;
    case "Carnes y pescados":
      return <Beef size={24} />;
    case "Lácteos":
      return <Milk size={24} />;
    case "Panadería":
      return <Croissant size={24} />;
    case "Bebidas":
      return <CupSoda size={24} />;
    case "Limpieza":
      return <Sparkles size={24} />;
    case "Higiene personal":
      return <Heart size={24} />;
    case "Despensa":
      return <Package size={24} />;
    case "Congelados":
      return <Snowflake size={24} />;
    case "Snacks":
      return <Cookie size={24} />;
    default:
      return <Grid size={24} />;
  }
};

export const CategoryList: React.FC<CategoryListProps> = ({
  categories,
  selectedCategory,
  onSelectCategory
}) => {
  return (
    <div className="category-section">
      <h2 style={{ marginBottom: "var(--space-md)", textAlign: "left" }}>Explorar por categorías</h2>
      <div className="category-grid">
        {/* "Todas" Option */}
        <div
          className={`category-card ${selectedCategory === "" ? "active" : ""}`}
          onClick={() => onSelectCategory("")}
        >
          <div className="category-icon-wrapper">
            <Grid size={24} />
          </div>
          <span className="category-name">Todas</span>
        </div>

        {/* Dynamic Categories */}
        {categories.map((category) => (
          <div
            key={category.id}
            className={`category-card ${selectedCategory === category.id ? "active" : ""}`}
            onClick={() => onSelectCategory(category.id)}
          >
            <div className="category-icon-wrapper">
              {getCategoryIcon(category.name)}
            </div>
            <span className="category-name">{category.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
