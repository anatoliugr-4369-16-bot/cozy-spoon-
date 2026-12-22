"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Instagram,
  Facebook,
  Twitter,
  ArrowLeft,
  ShoppingCart,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const getCount = () => {
      try {
        const raw = localStorage.getItem("cozy_cart");
        if (!raw) return 0;
        const c = JSON.parse(raw);
        return c.reduce((s, it) => s + (it.quantity || 0), 0);
      } catch (e) {
        return 0;
      }
    };
    const update = () => setCartCount(getCount());
    update();
    const onStorage = (e) => {
      if (e.key === "cozy_cart") update();
    };
    const onCustom = () => update();
    window.addEventListener("storage", onStorage);
    window.addEventListener("cozy_cart_updated", onCustom);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("cozy_cart_updated", onCustom);
    };
  }, []);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Menu" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "bg-black/90 backdrop-blur-sm py-3"
          : "bg-transparent py-4",
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <Link
          href="/"
          className="font-serif text-primary tracking-[6px] text-lg sm:text-xl"
        >
          THE COZY SPOON
        </Link>

        {pathname && pathname !== "/" && (
          <div className="absolute top-full left-6 sm:left-8 lg:left-10 mt-2 z-50">
            <button
              onClick={() => router.back()}
              className="text-amber-400 p-2 rounded border border-amber-400/40 hover:bg-amber-400/10 transition"
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </button>
          </div>
        )}

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-white text-sm hover:text-primary transition-colors",
                pathname === link.href && "text-primary",
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/order"
            className="text-white text-sm border border-white/20 px-4 py-2 rounded hover:border-primary hover:text-primary transition-all"
          >
            Order Online
          </Link>
          <Link
            href="/login"
            className="text-white text-sm border border-white/20 px-4 py-2 rounded hover:border-primary hover:text-primary transition-all"
          >
            Admin
          </Link>
          <Link
            href="/order"
            className="relative text-white hidden md:inline-flex mr-2"
          >
            <ShoppingCart size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-amber-400 text-black rounded-full text-xs w-5 h-5 flex items-center justify-center font-semibold">
                {cartCount}
              </span>
            )}
          </Link>

          <div className="flex items-center gap-3 ml-4">
            <a
              href="https://instagram.com"
              className="text-gray-300 hover:text-primary transition-colors"
            >
              <Instagram size={18} />
            </a>
            <a
              href="https://facebook.com"
              className="text-gray-300 hover:text-primary transition-colors"
            >
              <Facebook size={18} />
            </a>
            <a
              href="https://twitter.com"
              className="text-gray-300 hover:text-primary transition-colors"
            >
              <Twitter size={18} />
            </a>
          </div>
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-white p-2"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <nav className="md:hidden absolute top-full left-0 right-0 bg-black/95 backdrop-blur-sm py-6 px-4 flex flex-col items-center gap-4 animate-in slide-in-from-top-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-white text-lg hover:text-primary transition-colors",
                pathname === link.href && "text-primary",
              )}
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/order"
            className="text-white text-lg border border-white/20 px-6 py-2 rounded hover:border-primary hover:text-primary transition-all"
            onClick={() => setIsMenuOpen(false)}
          >
            Order Online
          </Link>
          <Link
            href="/login"
            className="text-white text-lg border border-white/20 px-6 py-2 rounded hover:border-primary hover:text-primary transition-all"
            onClick={() => setIsMenuOpen(false)}
          >
            Admin
          </Link>
          <div className="text-white">
            <Link
              href="/order"
              className="inline-flex items-center gap-2"
              onClick={() => setIsMenuOpen(false)}
            >
              <ShoppingCart size={18} />
              {typeof window !== "undefined" && (
                <span className="ml-1">
                  {/* badge will be rendered by client header */}
                </span>
              )}
            </Link>
          </div>
          <div className="flex items-center gap-4 mt-4">
            <a
              href="https://instagram.com"
              className="text-gray-300 hover:text-primary transition-colors"
            >
              <Instagram size={20} />
            </a>
            <a
              href="https://facebook.com"
              className="text-gray-300 hover:text-primary transition-colors"
            >
              <Facebook size={20} />
            </a>
            <a
              href="https://twitter.com"
              className="text-gray-300 hover:text-primary transition-colors"
            >
              <Twitter size={20} />
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
