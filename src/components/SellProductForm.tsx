import React, { useState } from "react";
import { PlusCircle, ShoppingBag, Trash2, Check, AlertCircle, Loader } from "lucide-react";
import type { Product } from "../data/products";

interface Category {
  id: string;
  name: string;
}

interface SellProductFormProps {
  categories: Category[];
  onAddProduct: (product: {
    name: string;
    category_id: string;
    price: number;
    description: string;
    image_url: string;
    stock: number;
    seller_name: string;
  }) => Promise<boolean>;
  sellerProducts: Product[];
  onRemoveProduct: (productId: string) => Promise<void>;
}

export const SellProductForm: React.FC<SellProductFormProps> = ({
  categories,
  onAddProduct,
  sellerProducts,
  onRemoveProduct
}) => {
  const [formData, setFormData] = useState({
    name: "",
    category_id: categories[0]?.id || "",
    price: "",
    description: "",
    image_url: "",
    stock: "10",
    sellerName: ""
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Set default category when categories list loads
  React.useEffect(() => {
    if (categories.length > 0 && !formData.category_id) {
      setFormData(prev => ({ ...prev, category_id: categories[0].id }));
    }
  }, [categories]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validateForm = () => {
    const tempErrors: Record<string, string> = {};
    if (!formData.name.trim()) tempErrors.name = "El nombre del producto es requerido.";
    if (!formData.sellerName.trim()) tempErrors.sellerName = "Tu nombre o marca es requerido.";
    if (!formData.description.trim()) tempErrors.description = "La descripción es requerida.";
    if (!formData.category_id) tempErrors.category_id = "La categoría es requerida.";
    
    const priceNum = parseFloat(formData.price);
    if (!formData.price) {
      tempErrors.price = "El precio es requerido.";
    } else if (isNaN(priceNum) || priceNum <= 0) {
      tempErrors.price = "El precio debe ser un número mayor a 0.";
    }

    const stockNum = parseInt(formData.stock, 10);
    if (!formData.stock) {
      tempErrors.stock = "El stock es requerido.";
    } else if (isNaN(stockNum) || stockNum < 1) {
      tempErrors.stock = "El stock debe ser al menos 1.";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || isSubmitting) return;

    setIsSubmitting(true);

    // Default image if blank
    const defaultImg = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80";
    const finalImage = formData.image_url.trim() ? formData.image_url.trim() : defaultImg;

    const success = await onAddProduct({
      name: formData.name.trim(),
      category_id: formData.category_id,
      price: parseFloat(formData.price),
      description: formData.description.trim(),
      image_url: finalImage,
      stock: parseInt(formData.stock, 10),
      seller_name: formData.sellerName.trim()
    });

    setIsSubmitting(false);

    if (success) {
      // Reset form fields except seller name
      setFormData({
        name: "",
        category_id: categories[0]?.id || "",
        price: "",
        description: "",
        image_url: "",
        stock: "10",
        sellerName: formData.sellerName
      });

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    await onRemoveProduct(id);
    setDeletingId(null);
  };

  // Helper to map category ID to name
  const getCategoryName = (id: string) => {
    return categories.find((c) => c.id === id)?.name || "Sin categoría";
  };

  return (
    <div className="container section">
      <div className="seller-header-banner">
        <h1>Vender en Save4Less</h1>
        <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "1.1rem" }}>
          Publica tus propios productos directamente en Supabase y haz que aparezcan en el catálogo del supermercado.
        </p>
      </div>

      <div className="seller-container">
        {/* Form Column */}
        <div className="seller-form-wrapper">
          <h2 style={{ fontSize: "1.2rem", marginBottom: "var(--space-md)", display: "flex", alignItems: "center", gap: "8px" }}>
            <PlusCircle className="color-primary" />
            Publicar Nuevo Producto
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="sellerName">Nombre del Vendedor / Marca</label>
              <input
                type="text"
                id="sellerName"
                name="sellerName"
                className="form-input"
                placeholder="Ej. Distribuidora Orgánica Sol"
                value={formData.sellerName}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
              {errors.sellerName && <span className="form-error-msg">{errors.sellerName}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="name">Nombre del Producto</label>
              <input
                type="text"
                id="name"
                name="name"
                className="form-input"
                placeholder="Ej. Plátanos Rojos Exóticos"
                value={formData.name}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
              {errors.name && <span className="form-error-msg">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="category_id">Categoría</label>
              <select
                id="category_id"
                name="category_id"
                className="form-select"
                value={formData.category_id}
                onChange={handleInputChange}
                disabled={isSubmitting || categories.length === 0}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category_id && <span className="form-error-msg">{errors.category_id}</span>}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div className="form-group">
                <label className="form-label" htmlFor="price">Precio ($)</label>
                <input
                  type="number"
                  step="0.01"
                  id="price"
                  name="price"
                  className="form-input"
                  placeholder="3.50"
                  value={formData.price}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                />
                {errors.price && <span className="form-error-msg">{errors.price}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="stock">Stock Inicial</label>
                <input
                  type="number"
                  id="stock"
                  name="stock"
                  className="form-input"
                  placeholder="10"
                  value={formData.stock}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                />
                {errors.stock && <span className="form-error-msg">{errors.stock}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="image_url">URL de Imagen (Opcional)</label>
              <input
                type="url"
                id="image_url"
                name="image_url"
                className="form-input"
                placeholder="https://images.unsplash.com/..."
                value={formData.image_url}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
              <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "2px" }}>
                Deja en blanco para usar una imagen por defecto.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="description">Descripción del Producto</label>
              <textarea
                id="description"
                name="description"
                className="form-textarea"
                rows={3}
                placeholder="Describe los beneficios, peso, origen, etc."
                value={formData.description}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
              {errors.description && <span className="form-error-msg">{errors.description}</span>}
            </div>

            {showSuccess && (
              <div 
                style={{
                  backgroundColor: "var(--color-success-light)",
                  color: "var(--color-success)",
                  padding: "10px",
                  borderRadius: "8px",
                  marginBottom: "12px",
                  fontSize: "0.85rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontWeight: 600
                }}
              >
                <Check size={16} />
                <span>¡Producto publicado con éxito!</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={isSubmitting || categories.length === 0}>
              {isSubmitting ? (
                <>
                  <Loader className="animate-spin" size={16} style={{ marginRight: "6px" }} />
                  Publicando...
                </>
              ) : (
                "Publicar Producto"
              )}
            </button>
          </form>
        </div>

        {/* Live inventory / My products column */}
        <div>
          <h2 style={{ fontSize: "1.2rem", marginBottom: "var(--space-md)", display: "flex", alignItems: "center", gap: "8px" }}>
            <ShoppingBag size={20} />
            Mis Productos Publicados ({sellerProducts.length})
          </h2>

          {sellerProducts.length === 0 ? (
            <div 
              style={{
                backgroundColor: "var(--color-bg-main)",
                border: "1px dashed var(--color-border-dark)",
                borderRadius: "12px",
                padding: "48px",
                textAlign: "center",
                color: "var(--color-text-muted)"
              }}
            >
              <AlertCircle size={40} style={{ margin: "0 auto 10px auto", color: "var(--color-text-light)" }} />
              <p style={{ fontWeight: 600 }}>Aún no has publicado ningún producto.</p>
              <p style={{ fontSize: "0.85rem", marginTop: "4px" }}>Llena el formulario para empezar a vender.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {sellerProducts.map((prod) => (
                <div 
                  key={prod.id} 
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    backgroundColor: "var(--color-bg-main)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "12px",
                    padding: "12px",
                    boxShadow: "var(--shadow-sm)"
                  }}
                >
                  <img 
                    src={prod.image_url || `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM3MTgwOTYiIHN0cm9rZS13aWR0aD0iMiI+PHJlY3QgeD0iMyIgeT0iMyIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiByeD0iMiIvPjwvc3ZnPg==`} 
                    alt={prod.name} 
                    style={{ width: "60px", height: "60px", borderRadius: "8px", objectFit: "cover" }} 
                    onError={(e) => {
                      e.currentTarget.src = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM3MTgwOTYiIHN0cm9rZS13aWR0aD0iMiI+PHJlY3QgeD0iMyIgeT0iMyIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiByeD0iMiIvPjwvc3ZnPg==`;
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>{prod.name}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                      Categoría: {getCategoryName(prod.category_id || "")} | Vendedor: {prod.seller_name}
                    </div>
                    <div style={{ display: "flex", gap: "10px", marginTop: "4px", fontSize: "0.85rem", fontWeight: 700 }}>
                      <span className="color-primary">${Number(prod.price).toFixed(2)}</span>
                      <span style={{ color: "var(--color-text-muted)" }}>Stock: {prod.stock}</span>
                    </div>
                  </div>
                  <button 
                    className="btn-remove-prod" 
                    onClick={() => handleDelete(prod.id)}
                    disabled={deletingId === prod.id}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--color-text-light)",
                      cursor: "pointer",
                      padding: "8px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all var(--transition-fast)"
                    }}
                    onMouseEnter={(e) => {
                      if (deletingId !== prod.id) {
                        e.currentTarget.style.color = "var(--color-primary)";
                        e.currentTarget.style.backgroundColor = "var(--color-primary-light)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "var(--color-text-light)";
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                    aria-label={`Eliminar ${prod.name}`}
                  >
                    {deletingId === prod.id ? (
                      <Loader className="animate-spin" size={18} />
                    ) : (
                      <Trash2 size={18} />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
