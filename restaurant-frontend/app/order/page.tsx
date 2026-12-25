"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import {
  Minus,
  Plus,
  Trash2,
  CheckCircle,
  ShoppingBag,
  CreditCard,
  Search,
  X,
  Loader2,
} from "lucide-react";

// Define interfaces
interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: "Ethiopian" | "International" | "Drinks" | "Fasting" | "other";
  image?: string;
  available: boolean;
}

interface CartItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  quantity: number;
  category: "Ethiopian" | "International" | "Drinks" | "Fasting" | "other";
}

import { API_URL, createOrder, getMenu } from "@/lib/api";

export default function OrderPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    notes: "",
    orderType: "Delivery",
  });
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderData, setPlacedOrderData] = useState<{
    cart: CartItem[];
    formData: typeof formData;
    totalWithFee: number;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Fetch menu items from API
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getMenu();
        // Only show available items
        setMenuItems(data.filter((item: MenuItem) => item.available));
      } catch (err) {
        console.error("Error fetching menu items:", err);
        setError("Failed to load menu. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, []);

  // Load cart from localStorage and set up sync
  useEffect(() => {
    const loadCartFromStorage = () => {
      try {
        const raw = localStorage.getItem("cozy_cart");
        if (raw) {
          const parsedCart = JSON.parse(raw);
          // Validate cart items structure and migrate id to _id if needed
          const validCart = parsedCart
            .filter(
              (item: any) =>
                item && (item._id || item.id) && item.name && item.price !== undefined,
            )
            .map((item: any) => ({
              ...item,
              _id: item._id || item.id, // Ensure _id exists
            }));
          setCart(validCart);
        }
      } catch (e) {
        console.error("Failed to load cart from localStorage:", e);
      }
    };

    // Initial load
    loadCartFromStorage();

    // Listen for storage events (when MenuPage updates cart)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "cozy_cart") {
        loadCartFromStorage();
      }
    };

    // Listen for custom events (when MenuPage dispatches event)
    const handleCartUpdated = () => {
      loadCartFromStorage();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("cozy_cart_updated", handleCartUpdated);

    // Set up interval to check for cart updates (for same-tab sync)
    const intervalId = setInterval(loadCartFromStorage, 1000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("cozy_cart_updated", handleCartUpdated);
      clearInterval(intervalId);
    };
  }, []);

  // Save cart to localStorage
  const saveCartToStorage = (updatedCart: CartItem[]) => {
    try {
      localStorage.setItem("cozy_cart", JSON.stringify(updatedCart));
      // Dispatch event for other components to know about the change
      window.dispatchEvent(new Event("cozy_cart_updated"));
    } catch (e) {
      console.error("Failed to save cart to localStorage:", e);
    }
  };

  // Update cart and save to storage
  const updateCart = (newCart: CartItem[]) => {
    setCart(newCart);
    saveCartToStorage(newCart);
  };

  // Filter items based on search and category
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;
    const matchesSearch =
      searchQuery === "" ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Extract unique categories from menu items
  const categories = [
    "All",
    ...new Set(menuItems.map((item) => item.category)),
  ];

  const addToCart = (item: MenuItem) => {
    const newCart = [...cart];
    const existing = newCart.find((cartItem) => cartItem._id === item._id);

    if (existing) {
      existing.quantity += 1;
    } else {
      newCart.push({
        ...item,
        quantity: 1,
      });
    }

    updateCart(newCart);
    setSearchQuery("");
    setShowResults(false);

    // Show immediate feedback
    const toast = document.createElement("div");
    toast.textContent = `Added ${item.name} to cart`;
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
    }, 1500);
  };

  const updateQuantity = (id: string, delta: number) => {
    const newCart = cart
      .map((item) =>
        item._id === id
          ? { ...item, quantity: Math.max(0, item.quantity + delta) }
          : item,
      )
      .filter((item) => item.quantity > 0);

    updateCart(newCart);
  };

  const removeFromCart = (id: string) => {
    const newCart = cart.filter((item) => item._id !== id);
    updateCart(newCart);
  };

  const clearCart = () => {
    updateCart([]);
  };

  const total = cart.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  const DELIVERY_FEE = 30; // ETB
  const totalWithFee =
    formData.orderType === "Delivery" ? total + DELIVERY_FEE : total;

  // Format price to display
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-ET", {
      style: "currency",
      currency: "ETB",
      minimumFractionDigits: 2,
    }).format(price);
  };

  // Close search results when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (formData.orderType === "Delivery" && !formData.address.trim()) {
      alert("Please provide an address for delivery.");
      return;
    }

    try {
      setLoading(true);
      // Transform cart items to match backend schema
      const orderItems = cart.map((item) => ({
        menuItem: item._id,
        quantity: item.quantity,
        price: item.price,
      }));

      // Combine address with notes if notes exist
      let address = formData.orderType === "Delivery" ? formData.address : "Pickup";
      if (formData.notes && formData.notes.trim()) {
        address += ` (Notes: ${formData.notes})`;
      }

      const orderData = {
        customerName: formData.name,
        phone: formData.phone,
        address: address,
        items: orderItems,
        totalAmount: totalWithFee,
        status: "pending",
      };

      await createOrder(orderData);
      // Save order data before clearing cart
      setPlacedOrderData({
        cart: [...cart],
        formData: { ...formData },
        totalWithFee,
      });
      setOrderPlaced(true);
      clearCart(); // Clear cart after successful order
    } catch (error: any) {
      console.error("Error placing order:", error);
      alert(error.message || "Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <>
        <Header />
        <main className="pt-24 pb-16 px-4 min-h-screen flex items-center justify-center">
          <div className="text-center max-w-md">
            <CheckCircle className="text-green-500 mx-auto mb-6" size={80} />
            <h1 className="font-serif text-3xl text-white mb-4">
              Order Placed!
            </h1>
            <p className="text-muted-foreground mb-4">
              Thank you for your order, {placedOrderData?.formData.name || "customer"}!{" "}
              {placedOrderData?.formData.orderType === "Delivery"
                ? "We'll prepare your delicious meal and deliver it to you shortly."
                : "We'll prepare your order; it will be ready for pickup shortly."}
            </p>
            {placedOrderData && (
              <div className="bg-card rounded-xl p-6 border border-border mb-8 text-left">
                <h3 className="text-white font-semibold mb-4">Order Summary</h3>
                {placedOrderData.cart.map((item) => (
                  <div
                    key={item._id}
                    className="flex justify-between text-sm mb-2"
                  >
                    <span className="text-muted-foreground">
                      {item.name} x {item.quantity}
                    </span>
                    <span className="text-white">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="text-sm mt-3">
                  <strong className="text-white">Method: </strong>
                  <span className="text-muted-foreground">
                    {placedOrderData.formData.orderType}
                  </span>
                </div>
                <div className="border-t border-border mt-4 pt-4 text-sm">
                  {placedOrderData.formData.orderType === "Delivery" && (
                    <div className="flex justify-between mb-2">
                      <span className="text-muted-foreground">Delivery fee</span>
                      <span className="text-white">
                        {formatPrice(DELIVERY_FEE)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold">
                    <span className="text-white">Total</span>
                    <span className="text-primary">
                      {formatPrice(placedOrderData.totalWithFee)}
                    </span>
                  </div>
                </div>
              </div>
            )}
            <button
              onClick={() => {
                setOrderPlaced(false);
                setPlacedOrderData(null);
                setFormData({
                  name: "",
                  phone: "",
                  address: "",
                  notes: "",
                  orderType: "Delivery",
                });
              }}
              className="bg-primary text-primary-foreground px-8 py-3 rounded-md font-semibold hover:bg-primary/90 transition-colors"
            >
              Place Another Order
            </button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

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
          <h1 className="font-serif text-3xl sm:text-4xl text-center mb-12">
            <span className="text-primary">Order</span> Now
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Order Form */}
            <div>
              <div className="bg-card border border-border rounded-xl p-8 mb-8">
                <h2 className="text-white text-xl font-semibold mb-6 flex items-center gap-2">
                  <ShoppingBag size={24} className="text-primary" />
                  Add Items to Cart
                </h2>

                {/* Category Filter Buttons */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setActiveCategory(category)}
                      className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                        activeCategory === category
                          ? "bg-primary text-primary-foreground"
                          : "bg-background text-muted-foreground border border-border hover:border-primary hover:text-primary"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div className="relative" ref={searchRef}>
                  <div className="relative">
                    <Search
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                      size={20}
                    />
                    <input
                      type="text"
                      placeholder="Search dishes..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowResults(true);
                      }}
                      onFocus={() => setShowResults(true)}
                      className="w-full bg-background border border-border rounded-md py-3 pl-12 pr-4 text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setShowResults(false);
                        }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white"
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>

                  {/* Search Results Dropdown */}
                  {showResults && filteredItems.length > 0 && (
                    <div className="absolute z-20 top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl max-h-80 overflow-y-auto shadow-xl">
                      {filteredItems.map((item) => (
                        <button
                          key={item._id}
                          onClick={() => addToCart(item)}
                          className="w-full flex items-center gap-4 p-4 hover:bg-background transition-colors border-b border-border last:border-b-0 text-left"
                        >
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
                            <Image
                              src={item.image || "/placeholder.svg"}
                              alt={item.name}
                              fill
                              className="object-cover"
                              sizes="56px"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-white font-medium truncate">
                              {item.name}
                            </h4>
                            <p className="text-muted-foreground text-xs truncate">
                              {item.description}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-primary font-semibold">
                              {formatPrice(item.price)}
                            </p>
                            <span className="text-xs text-muted-foreground">
                              {item.category}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <p className="text-muted-foreground text-sm mt-3">
                  Search for dishes or filter by category, then click to add to
                  cart. Items added from the menu page will appear here
                  automatically.
                </p>
              </div>

              <div className="bg-card border border-border rounded-xl p-8">
                <h2 className="text-white text-xl font-semibold mb-6 flex items-center gap-2">
                  <CreditCard size={24} className="text-primary" />
                  Delivery Details
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-muted-foreground text-sm">
                        Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Your name"
                        className="w-full bg-background border border-border rounded-md py-3 px-4 text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-muted-foreground text-sm">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        placeholder="Your number"
                        className="w-full bg-background border border-border rounded-md py-3 px-4 text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none mt-1"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-muted-foreground text-sm">
                        Address {formData.orderType === "Delivery" ? "*" : ""}
                      </label>
                      <input
                        type="text"
                        required={formData.orderType === "Delivery"}
                        disabled={formData.orderType === "Pickup"}
                        value={formData.address}
                        onChange={(e) =>
                          setFormData({ ...formData, address: e.target.value })
                        }
                        placeholder={
                          formData.orderType === "Pickup"
                            ? "Address not required for pickup"
                            : "Your address"
                        }
                        className="w-full bg-background border border-border rounded-md py-3 px-4 text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none mt-1"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Order Type
                    </label>
                    <div className="flex gap-4 mt-1">
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="radio"
                          name="orderType"
                          value="Delivery"
                          checked={formData.orderType === "Delivery"}
                          onChange={() =>
                            setFormData({ ...formData, orderType: "Delivery" })
                          }
                        />
                        <span className="text-white">Delivery</span>
                      </label>
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="radio"
                          name="orderType"
                          value="Pickup"
                          checked={formData.orderType === "Pickup"}
                          onChange={() =>
                            setFormData({
                              ...formData,
                              orderType: "Pickup",
                              address: "",
                            })
                          }
                        />
                        <span className="text-white">Pickup</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Special Instructions (optional)
                    </label>
                    <textarea
                      rows={3}
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      placeholder="Any special requests..."
                      className="w-full bg-background border border-border rounded-md py-3 px-4 text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none mt-1 resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={cart.length === 0}
                    className="w-full bg-secondary text-secondary-foreground py-4 rounded-md font-bold text-lg hover:bg-secondary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {cart.length === 0
                      ? "Add items to cart first"
                      : `Place Order - ${formatPrice(totalWithFee)}`}
                  </button>
                </form>
              </div>
            </div>

            {/* Cart Summary */}
            <div>
              <div className="bg-card border border-border rounded-xl p-8 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-white text-xl font-semibold">
                    Your Cart ({cart.length}{" "}
                    {cart.length === 1 ? "item" : "items"})
                  </h2>
                  {cart.length > 0 && (
                    <button
                      onClick={clearCart}
                      className="text-red-500 text-sm hover:text-red-400 transition-colors flex items-center gap-1"
                    >
                      <Trash2 size={14} />
                      Clear All
                    </button>
                  )}
                </div>

                {cart.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag
                      className="text-muted-foreground mx-auto mb-4"
                      size={48}
                    />
                    <p className="text-muted-foreground">Your cart is empty</p>
                    <p className="text-muted-foreground text-sm mt-1">
                      Add items from the menu page or search above
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                      {cart.map((item) => (
                        <div
                          key={item._id}
                          className="flex items-center gap-4 border-b border-border pb-4"
                        >
                          <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                            <Image
                              src={item.image || "/placeholder.svg"}
                              alt={item.name}
                              fill
                              className="object-cover"
                              sizes="64px"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-white font-medium truncate">
                              {item.name}
                            </h4>
                            <p className="text-primary text-sm">
                              {formatPrice(item.price)}
                            </p>
                            <p className="text-muted-foreground text-xs truncate">
                              {item.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item._id, -1)}
                              className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-8 text-center text-white font-medium">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item._id, 1)}
                              className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
                            >
                              <Plus size={14} />
                            </button>
                            <button
                              onClick={() => removeFromCart(item._id)}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-red-500 hover:bg-red-500/10 transition-colors ml-2"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-border mt-6 pt-6">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="text-white">{formatPrice(total)}</span>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-muted-foreground">Delivery</span>
                        <span className="text-white">
                          {formData.orderType === "Delivery"
                            ? formatPrice(DELIVERY_FEE)
                            : "Free"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-lg font-bold pt-4 border-t border-border">
                        <span className="text-white">Total</span>
                        <span className="text-primary">
                          {formatPrice(totalWithFee)}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Cart Sync Info */}
              <div className="mt-4 text-center">
                <p className="text-muted-foreground text-sm">
                  Cart syncs automatically with menu page. Items added there
                  appear here.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
