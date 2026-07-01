import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Search, User, ShoppingCart, Menu, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const navLinks = [
    { label: "Products", href: "/products" },
    { label: "Brands", href: "/products" },
    { label: "Categories", href: "/products" },
    { label: "Quote", href: "/quote" },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#050505]/95 backdrop-blur-xl border-b border-[#3a3a3a]"
            : "bg-transparent"
        }`}
        style={{ height: 56 }}
      >
        <div className="max-w-[1400px] mx-auto h-full flex items-center justify-between px-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            <span className="text-[13px] font-bold tracking-[0.08em] text-white uppercase">
              HeavyParts
            </span>
          </Link>

          {/* Center Nav (desktop) */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="text-[13px] font-medium tracking-[0.05em] uppercase text-white/80 hover:text-[#f2cb05] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Icons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              className="text-white/80 hover:text-[#f2cb05] transition-colors"
            >
              <Search size={20} />
            </button>
            {isAuthenticated && user?.role === "admin" && (
              <Link
                to="/admin"
                className="hidden md:block text-[13px] font-medium tracking-[0.05em] uppercase text-white/80 hover:text-[#f2cb05] transition-colors"
              >
                Admin
              </Link>
            )}
            {isAuthenticated ? (
              <button
                onClick={logout}
                className="text-white/80 hover:text-[#f2cb05] transition-colors"
              >
                <User size={20} />
              </button>
            ) : (
              <Link
                to="/login"
                className="text-white/80 hover:text-[#f2cb05] transition-colors"
              >
                <User size={20} />
              </Link>
            )}
            <button className="text-white/80 hover:text-[#f2cb05] transition-colors relative">
              <ShoppingCart size={20} />
              <span className="absolute -top-1 -right-1 w-[18px] h-[18px] bg-[#f2cb05] rounded-full text-[10px] font-bold text-black flex items-center justify-center">
                0
              </span>
            </button>
            <button
              className="md:hidden text-white/80 hover:text-[#f2cb05] transition-colors"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </nav>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-lg flex items-start justify-center pt-[15vh]"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-[640px] mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <form onSubmit={handleSearch}>
              <input
                autoFocus
                type="text"
                placeholder="Search by part number, machine model, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#1a1a1a] border border-[#3a3a3a] rounded-md px-4 py-3 text-xl text-white placeholder-[#777] outline-none focus:border-[#f2cb05] focus:ring-1 focus:ring-[#f2cb05]"
              />
            </form>
            <p className="text-[#777] text-xs mt-3 text-center">
              Press Enter to search, ESC to close
            </p>
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[150] bg-[#050505]">
          <div className="flex justify-end p-4">
            <button
              onClick={() => setMobileOpen(false)}
              className="text-white hover:text-[#f2cb05]"
            >
              <X size={24} />
            </button>
          </div>
          <div className="flex flex-col items-center gap-6 pt-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-2xl font-light text-white hover:text-[#f2cb05] transition-colors"
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && user?.role === "admin" && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-2xl font-light text-[#f2cb05] hover:text-white transition-colors"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
