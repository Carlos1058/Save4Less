import { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { Banner } from "./components/Banner";
import { CategoryList } from "./components/CategoryList";
import { ProductCard } from "./components/ProductCard";
import { ProductFilters } from "./components/ProductFilters";
import { CartDrawer } from "./components/CartDrawer";
import { CheckoutModal } from "./components/CheckoutModal";
import type { OrderSummary } from "./components/CheckoutModal";
import { SuccessScreen } from "./components/SuccessScreen";
import { SellProductForm } from "./components/SellProductForm";
import type { Product } from "./data/products";
import { supabase } from "./supabaseClient";
import { AlertCircle, ShoppingBag, Loader, RefreshCw } from "lucide-react";

function App() {
  // --- States ---
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  
  const [cart, setCart] = useState<{ productId: string; quantity: number }[]>(() => {
    const localCart = localStorage.getItem("save4less_cart");
    if (localCart) {
      try {
        return JSON.parse(localCart);
      } catch (e) {
        console.error("Error loading cart from localStorage", e);
      }
    }
    return [];
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [filters, setFilters] = useState({
    sortBy: "popular",
    showOnlyOffers: false,
    showOnlySellers: false
  });

  const [currentTab, setCurrentTab] = useState("home"); // "home" | "sell"
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [couponApplied, setCouponApplied] = useState("");
  const [completedOrder, setCompletedOrder] = useState<OrderSummary | null>(null);
  
  // Async states
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Toast notifications state
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null);

  // --- Data Fetching ---
  const loadSupabaseData = async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      // 1. Fetch categories
      const { data: catData, error: catError } = await supabase
        .from("categories")
        .select("id, name")
        .eq("is_active", true);

      if (catError) throw catError;
      setCategories(catData || []);

      // 2. Fetch standard products
      const { data: prodData, error: prodError } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true);

      if (prodError) throw prodError;

      // 3. Fetch custom marketplace products
      const { data: marketData, error: marketError } = await supabase
        .from("marketplace_products")
        .select("*")
        .eq("status", "active");

      if (marketError) throw marketError;

      // Format marketplace products to match standard Product structure
      const formattedMarketplace: Product[] = (marketData || []).map((p) => ({
        id: p.id,
        name: p.name,
        category_id: p.category_id,
        price: p.price,
        image_url: p.image_url,
        description: p.description,
        stock: p.stock,
        min_stock: 2,
        unit: "pieza",
        is_active: true,
        is_featured: false,
        is_offer: false,
        discount_percentage: 0,
        rating: 5.0,
        seller_name: p.seller_name,
        seller_email: p.seller_email
      }));

      // Combine lists
      setProducts([...(prodData || []), ...formattedMarketplace]);
    } catch (e) {
      console.error("Error loading data from Supabase", e);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSupabaseData();
  }, []);

  // Persist cart to localStorage
  useEffect(() => {
    localStorage.setItem("save4less_cart", JSON.stringify(cart));
  }, [cart]);

  // --- Helpers ---
  const showToast = (message: string) => {
    const id = Date.now();
    setToast({ message, id });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3000);
  };

  // --- Cart Actions ---
  const handleAddToCart = (productId: string, qty: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    if (product.stock <= 0) {
      showToast(`El producto "${product.name}" está agotado.`);
      return;
    }

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.productId === productId);
      if (existing) {
        const newQty = Math.min(product.stock, existing.quantity + qty);
        showToast(`Agregado al carrito: ${product.name} (x${qty})`);
        return prevCart.map((item) =>
          item.productId === productId ? { ...item, quantity: newQty } : item
        );
      } else {
        showToast(`Agregado al carrito: ${product.name}`);
        return [...prevCart, { productId, quantity: Math.min(product.stock, qty) }];
      }
    });
  };

  const handleUpdateCartQty = (productId: string, qty: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(product.stock, qty) }
          : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.productId !== productId));
  };

  const handleApplyCoupon = (code: string) => {
    if (code === "SAVE10") {
      setCouponApplied("SAVE10");
      showToast("¡Cupón SAVE10 aplicado!");
      return true;
    }
    return false;
  };

  // --- Checkout Actions ---
  const handleOrderComplete = (summary: OrderSummary) => {
    setCompletedOrder(summary);
    setCart([]);
    setCouponApplied("");
    loadSupabaseData(); // Refetch stocks in real time from database
    showToast("¡Pedido completado con éxito!");
  };

  // --- Seller Actions ---
  const handleAddProduct = async (newProdData: {
    name: string;
    category_id: string;
    price: number;
    description: string;
    image_url: string;
    stock: number;
    seller_name: string;
  }) => {
    try {
      const { error } = await supabase
        .from("marketplace_products")
        .insert({
          name: newProdData.name,
          category_id: newProdData.category_id,
          price: newProdData.price,
          description: newProdData.description,
          image_url: newProdData.image_url,
          stock: newProdData.stock,
          seller_name: newProdData.seller_name,
          status: "active"
        });

      if (error) throw error;

      showToast(`¡Producto "${newProdData.name}" publicado con éxito!`);
      await loadSupabaseData(); // refresh list
      return true;
    } catch (e) {
      console.error("Error inserting seller product into Supabase", e);
      showToast("Error al publicar el producto en la base de datos.");
      return false;
    }
  };

  const handleRemoveProduct = async (productId: string) => {
    try {
      const { error } = await supabase
        .from("marketplace_products")
        .delete()
        .eq("id", productId);

      if (error) throw error;

      showToast("Producto eliminado del inventario.");
      // Also remove from cart if present
      handleRemoveFromCart(productId);
      await loadSupabaseData(); // refresh list
    } catch (e) {
      console.error("Error deleting seller product from Supabase", e);
      showToast("Error al eliminar el producto.");
    }
  };

  // --- Filter and Search logic ---
  const getDiscountedPrice = (p: Product) => {
    const hasDiscount = p.is_offer && p.discount_percentage && p.discount_percentage > 0;
    return hasDiscount ? p.price * (1 - p.discount_percentage / 100) : p.price;
  };

  const filteredProducts = products
    .filter((p) => {
      // Category filter
      if (selectedCategory && p.category_id !== selectedCategory) return false;
      // Search query filter
      if (
        searchQuery &&
        !p.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !p.description.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      // Offers filter
      if (filters.showOnlyOffers && !p.is_offer) return false;
      // Seller filter
      if (filters.showOnlySellers && !p.seller_name) return false;

      return true;
    })
    .sort((a, b) => {
      // Sorting
      if (filters.sortBy === "price-asc") {
        return getDiscountedPrice(a) - getDiscountedPrice(b);
      }
      if (filters.sortBy === "price-desc") {
        return getDiscountedPrice(b) - getDiscountedPrice(a);
      }
      if (filters.sortBy === "name-asc") {
        return a.name.localeCompare(b.name);
      }
      // default "popular" - sorted by rating
      return Number(b.rating) - Number(a.rating);
    });

  // Map cart items with their full product details
  const cartItemsWithDetails = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { product, quantity: item.quantity } : null;
    })
    .filter((item): item is { product: Product; quantity: number } => item !== null);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const sellerProducts = products.filter((p) => p.seller_name !== undefined);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {/* Header */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          setCompletedOrder(null); // Reset checkout success view when navigating
        }}
      />

      {/* Main Content Area */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {completedOrder ? (
          /* SUCCESS VIEW */
          <SuccessScreen
            order={completedOrder}
            onContinueShopping={() => setCompletedOrder(null)}
          />
        ) : currentTab === "sell" ? (
          /* SELLER PORTAL */
          isLoading ? (
            <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
              <Loader className="animate-spin" size={48} color="var(--color-primary)" />
            </div>
          ) : (
            <SellProductForm
              categories={categories}
              onAddProduct={handleAddProduct}
              sellerProducts={sellerProducts}
              onRemoveProduct={handleRemoveProduct}
            />
          )
        ) : (
          /* HOME & CATALOG VIEW */
          <div className="container" style={{ paddingBlock: "var(--space-md)", flex: 1, display: "flex", flexDirection: "column" }}>
            {/* Show promo Banner only if no search or category filters are active */}
            {!searchQuery && !selectedCategory && (
              <Banner onExploreClick={() => {
                const element = document.getElementById("catalog-heading");
                if (element) {
                  element.scrollIntoView({ behavior: "smooth" });
                }
              }} />
            )}

            {hasError ? (
              /* CONNECTION ERROR STATE */
              <div 
                style={{ 
                  textAlign: "center", 
                  padding: "64px var(--space-md)", 
                  backgroundColor: "var(--color-primary-light)", 
                  border: "1px solid var(--color-primary)",
                  borderRadius: "12px",
                  color: "var(--color-text-main)",
                  marginBlock: "var(--space-lg)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "12px"
                }}
              >
                <AlertCircle size={48} color="var(--color-primary)" />
                <h3>Error de conexión a la base de datos</h3>
                <p style={{ color: "var(--color-text-muted)", maxWidth: "450px" }}>
                  No pudimos conectarnos al servidor de Supabase. Revisa las variables de entorno o tu conexión a internet.
                </p>
                <button className="btn btn-primary" onClick={loadSupabaseData} style={{ marginTop: "8px", gap: "8px" }}>
                  <RefreshCw size={16} /> Reintentar
                </button>
              </div>
            ) : isLoading ? (
              /* LOADING SKELETON STATE */
              <div style={{ textAlign: "center", padding: "80px var(--space-md)", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", flex: 1 }}>
                <Loader className="animate-spin" size={48} color="var(--color-primary)" />
                <span style={{ color: "var(--color-text-muted)", fontWeight: 600 }}>Cargando catálogo en tiempo real...</span>
              </div>
            ) : (
              /* DYNAMIC CATALOG DATA */
              <>
                {/* Categories */}
                <CategoryList
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelectCategory={(catId) => {
                    setSelectedCategory(catId);
                    setCompletedOrder(null);
                  }}
                />

                {/* Catalog Heading */}
                <h2 
                  id="catalog-heading" 
                  style={{ textAlign: "left", marginBottom: "var(--space-md)", marginTop: "var(--space-lg)" }}
                >
                  {selectedCategory 
                    ? `Catálogo: ${categories.find(c => c.id === selectedCategory)?.name || ""}` 
                    : "Nuestro Catálogo"}
                </h2>

                {/* Filters */}
                <ProductFilters
                  filters={filters}
                  onFilterChange={setFilters}
                  resultCount={filteredProducts.length}
                />

                {/* Products Grid */}
                {filteredProducts.length === 0 ? (
                  <div 
                    style={{ 
                      textAlign: "center", 
                      padding: "48px", 
                      backgroundColor: "var(--color-bg-main)", 
                      border: "1px solid var(--color-border)",
                      borderRadius: "12px",
                      color: "var(--color-text-muted)" 
                    }}
                  >
                    <AlertCircle size={48} style={{ margin: "0 auto 10px auto", color: "var(--color-text-light)" }} />
                    <h3>No se encontraron productos</h3>
                    <p style={{ marginTop: "4px" }}>Intenta cambiando tus filtros o términos de búsqueda.</p>
                  </div>
                ) : (
                  <div className="grid-products">
                    {filteredProducts.map((product) => {
                      const cartItem = cart.find((item) => item.productId === product.id);
                      const qty = cartItem ? cartItem.quantity : 0;
                      return (
                        <ProductCard
                          key={product.id}
                          product={product}
                          cartQty={qty}
                          onAddToCart={(q) => handleAddToCart(product.id, q)}
                          onUpdateCartQty={(q) => handleUpdateCartQty(product.id, q)}
                          onRemoveFromCart={() => handleRemoveFromCart(product.id)}
                        />
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Slide-out Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItemsWithDetails}
        onUpdateQty={handleUpdateCartQty}
        onRemove={handleRemoveFromCart}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        couponApplied={couponApplied}
        onApplyCoupon={handleApplyCoupon}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItemsWithDetails}
        couponApplied={couponApplied}
        onOrderComplete={handleOrderComplete}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="toast">
          <ShoppingBag size={18} />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;
