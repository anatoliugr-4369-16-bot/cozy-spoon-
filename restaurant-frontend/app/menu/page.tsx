"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Search, ShoppingCart, Loader2 } from "lucide-react";
import { getMenu } from "@/lib/api";

// Define the MenuItem interface based on your schema
interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: "Ethiopian" | "International" | "Drinks" | "Fasting" | "other";
  image?: string;
  available: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export default function MenuPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch menu items from API
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getMenu();
        setMenuItems(data);
      } catch (err) {
        console.error("Error fetching menu items:", err);
        setError("Failed to load menu. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, []);

  const addToCartLocal = (item: MenuItem) => {
    try {
      const key = "cozy_cart";
      const raw = localStorage.getItem(key);
      const cart = raw ? JSON.parse(raw) : [];

      // Create a cart item object with the necessary properties
      const cartItem = {
        id: item._id,
        name: item.name,
        price: item.price,
        image: item.image || "/placeholder.svg",
        description: item.description,
        quantity: 1,
      };

      const existing = cart.find((c: any) => c.id === item._id);
      if (existing) {
        existing.quantity = (existing.quantity || 1) + 1;
      } else {
        cart.push(cartItem);
      }
      localStorage.setItem(key, JSON.stringify(cart));

      try {
        window.dispatchEvent(new Event("cozy_cart_updated"));
      } catch (e) {
        console.log("Event dispatch failed:", e);
      }

      // Show toast notification
      try {
        const toast = document.createElement("div");
        toast.textContent = `${item.name} added to cart`;
        Object.assign(toast.style, {
          position: "fixed",
          right: "20px",
          bottom: "30px",
          background: "rgba(0,0,0,0.8)",
          color: "white",
          padding: "10px 14px",
          borderRadius: "8px",
          zIndex: 9999,
          boxShadow: "0 6px 18px rgba(0,0,0,0.5)",
          opacity: "0",
          transition: "opacity 200ms ease-in-out, transform 200ms ease-in-out",
          transform: "translateY(8px)",
          fontFamily: "system-ui, sans-serif",
        });
        document.body.appendChild(toast);
        requestAnimationFrame(() => {
          toast.style.opacity = "1";
          toast.style.transform = "translateY(0)";
        });
        setTimeout(() => {
          toast.style.opacity = "0";
          toast.style.transform = "translateY(8px)";
          setTimeout(() => toast.remove(), 300);
        }, 2200);
      } catch (e) {
        console.log("Toast creation failed:", e);
      }
    } catch (e) {
      console.error("Failed to add to cart", e);
    }
  };

  // Filter menu items based on category and search query
  const filteredItems = menuItems.filter((item) => {
    // Only show available items
    if (!item.available) return false;

    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });


  const categories = [
    "All",
    ...new Set(
      menuItems.filter((item) => item.available).map((item) => item.category),
    ),
  ];

  // Format price to display
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-ET", {
      style: "currency",
      currency: "ETB",
      minimumFractionDigits: 2,
    }).format(price);
  };

  // Loading state
  if (loading) {
    return (
      <>
        <Header />
        <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
              <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground">Loading menu...</p>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Error state
  if (error) {
    return (
      <>
        <Header />
        <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
              <div className="bg-red-900/20 border border-red-800 text-red-400 px-6 py-4 rounded-lg mb-4">
                <p className="font-semibold">Error Loading Menu</p>
                <p className="text-sm mt-1">{error}</p>
              </div>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-primary tracking-[4px] text-sm mb-2 uppercase">
              Discover
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-white mb-8">
              Our Menu
            </h1>

            {/* Search Bar */}
            <div className="max-w-md mx-auto mb-8">
              <div className="relative">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search dishes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-card border border-border rounded-full py-3 pl-12 pr-4 text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Category Filters - Only show if we have categories */}
            {categories.length > 1 && (
              <div className="flex flex-wrap justify-center gap-3 mb-12">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${activeCategory === category
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-white border border-border hover:border-primary"
                      }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Menu Grid */}
          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredItems.map((item) => (
                <div
                  key={item._id}
                  className="bg-card rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all duration-300 group"
                >
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={encodeURI(item.image || "/placeholder.svg")}
                      alt={item.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

                    <button
                      onClick={() => addToCartLocal(item)}
                      aria-label={`Add ${item.name} to cart`}
                      className="absolute right-3 top-3 z-20 bg-black/60 text-white p-2 rounded-full hover:bg-primary transition"
                    >
                      <ShoppingCart size={18} />
                    </button>
                  </div>
                  <div className="p-5">
                    <h3 className="text-white text-lg font-semibold mb-2">
                      {item.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-primary font-bold">
                        {formatPrice(item.price)}
                      </span>
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                        {item.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                {searchQuery || activeCategory !== "All"
                  ? "No dishes found matching your search."
                  : "No menu items available at the moment."}
              </p>
              {(searchQuery || activeCategory !== "All") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("All");
                  }}
                  className="mt-4 px-4 py-2 text-sm bg-primary/20 text-primary border border-primary/30 rounded-lg hover:bg-primary/30 transition-colors"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
