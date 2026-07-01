import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { Truck, Shield, Wrench, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

function StaggerGrid({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("stagger-visible");
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="stagger-grid">
      {children}
    </div>
  );
}

export default function Home() {
  const { data: categoriesData } = trpc.category.list.useQuery();
  const { data: productsData } = trpc.product.list.useQuery({ page: 1, limit: 6 });

  const categoryImages: Record<string, string> = {
    undercarriage: "/images/heavy-equipment-1.jpg",
    hydraulic: "/images/heavy-equipment-2.jpg",
    "ground-engaging-tools": "/images/heavy-equipment-3.jpg",
    "final-drives": "/images/heavy-equipment-4.jpg",
    "engine-parts": "/images/heavy-equipment-1.jpg",
    filters: "/images/heavy-equipment-2.jpg",
    electrical: "/images/heavy-equipment-3.jpg",
    attachments: "/images/heavy-equipment-4.jpg",
  };

  const features = [
    {
      icon: <Truck size={40} strokeWidth={1.5} className="text-[#f2cb05]" />,
      title: "Global Shipping",
      desc: "FedEx, UPS, and freight forwarding to 80+ countries. Most orders ship within 24 hours.",
    },
    {
      icon: <Shield size={40} strokeWidth={1.5} className="text-[#f2cb05]" />,
      title: "OEM Quality Guarantee",
      desc: "All parts meet or exceed OEM specifications. ISO 9001 certified manufacturing partners.",
    },
    {
      icon: <Wrench size={40} strokeWidth={1.5} className="text-[#f2cb05]" />,
      title: "Machine Compatibility",
      desc: "Search by machine model, not just part number. Our database covers 15,000+ machine models.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#050505]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Video Background */}
        <video
          autoPlay
          muted
          loop
          playsInline
          poster="/images/hero-poster.jpg"
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/images/hero-video.mp4" type="video/mp4" />
        </video>
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/30 to-[#050505]/70" />

        {/* Content */}
        <div className="relative z-10 text-center max-w-[800px] mx-auto px-6">
          <p className="font-mono-tech text-xs tracking-[0.15em] text-[#f2cb05] uppercase mb-4">
            Wholesale Excavator Parts
          </p>
          <h1
            className="text-white mb-6 leading-[1.1] tracking-[-0.02em]"
            style={{ fontSize: "clamp(2.8rem, 5vw, 4.5rem)" }}
          >
            Built for the Toughest Jobs on Earth
          </h1>
          <p className="text-[#999] text-lg max-w-[560px] mx-auto mb-8 leading-relaxed">
            OEM-quality undercarriage parts, hydraulic components, and ground engaging tools — shipped worldwide from our U.S. warehouse.
          </p>
          <Link
            to="/products"
            className="inline-block bg-[#f2cb05] text-black font-medium px-8 py-4 rounded-md hover:bg-[#d4b304] transition-colors"
          >
            Browse Catalog
          </Link>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="bg-[#1a1a1a] py-20">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="mb-12">
            <h2
              className="text-white mb-3"
              style={{ fontSize: "clamp(1.8rem, 3vw, 2.8rem)" }}
            >
              Browse by Category
            </h2>
            <p className="text-[#999]">
              Find parts organized by component type and machine compatibility.
            </p>
          </div>

          <StaggerGrid>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(categoriesData ?? []).slice(0, 4).map((cat, i) => (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.slug}`}
                  className="stagger-item group relative aspect-[3/2] rounded-md overflow-hidden card-lift block"
                  style={{ transitionDelay: `${i * 80}ms` }}
                >
                  <img
                    src={categoryImages[cat.slug] || "/images/heavy-equipment-1.jpg"}
                    alt={cat.name}
                    className="card-img absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-white text-lg font-bold group-hover:text-[#f2cb05] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="font-mono-tech text-xs text-[#999] uppercase mt-1">
                      {cat.description?.slice(0, 30)}...
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </StaggerGrid>
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-[#050505] py-20">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2
                className="text-white mb-3"
                style={{ fontSize: "clamp(1.8rem, 3vw, 2.8rem)" }}
              >
                Featured Products
              </h2>
              <p className="text-[#999]">
                Our most requested replacement parts in stock and ready to ship.
              </p>
            </div>
            <Link
              to="/products"
              className="hidden sm:flex items-center gap-2 text-[#f2cb05] text-sm font-medium hover:underline"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <StaggerGrid>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {(productsData?.products ?? []).slice(0, 6).map((product, i) => (
                <div
                  key={product.id}
                  className="stagger-item bg-[#1c1c1c] rounded-md overflow-hidden card-lift"
                  style={{ transitionDelay: `${i * 80}ms` }}
                >
                  <Link to={`/products/${product.slug}`} className="block">
                    <div className="aspect-[4/3] bg-[#141414] relative overflow-hidden">
                      <img
                        src={(product.images?.[0]) || "/images/product-track-roller.jpg"}
                        alt={product.name}
                        className="card-img absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                  </Link>
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                          product.stockStatus === "AVAILABLE"
                            ? "bg-green-500/20 text-green-400"
                            : product.stockStatus === "LOW_STOCK"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {product.stockStatus === "AVAILABLE"
                          ? "In Stock"
                          : product.stockStatus === "LOW_STOCK"
                          ? "Low Stock"
                          : product.stockStatus === "BACKORDER"
                          ? "Backorder"
                          : "Discontinued"}
                      </span>
                    </div>
                    <Link to={`/products/${product.slug}`}>
                      <h3 className="text-white font-bold text-sm leading-snug mb-1 hover:text-[#f2cb05] transition-colors line-clamp-2">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="font-mono-tech text-xs text-[#777] mb-3">
                      OEM: {product.oemNumber || "N/A"}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-white font-bold text-lg">
                        ${product.priceMin}
                        <span className="text-xs text-[#777] font-normal ml-1">per unit</span>
                      </span>
                      <Link
                        to="/quote"
                        className="text-xs font-medium text-[#f2cb05] border border-[#f2cb05] px-3 py-1.5 rounded-sm hover:bg-[#f2cb05] hover:text-black transition-colors"
                      >
                        Add to Quote
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </StaggerGrid>

          <div className="mt-8 text-center sm:hidden">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-[#f2cb05] text-sm font-medium"
            >
              View All Products <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-[#1a1a1a] py-20">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="text-center mb-12">
            <h2
              className="text-white mb-3"
              style={{ fontSize: "clamp(1.8rem, 3vw, 2.8rem)" }}
            >
              The HeavyParts Advantage
            </h2>
            <p className="text-[#999]">
              What sets us apart in the replacement parts industry.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-[#141414] rounded-md p-8"
              >
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-white font-bold text-xl mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-[#999] leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-[#f2cb05] py-16">
        <div className="max-w-[1400px] mx-auto px-6 flex flex-col md:flex-row items-center justify-center gap-8">
          <h2
            className="text-[#050505]"
            style={{ fontSize: "clamp(1.8rem, 3vw, 2.8rem)" }}
          >
            Ready to Order?
          </h2>
          <div className="flex gap-4">
            <Link
              to="/quote"
              className="bg-[#050505] text-white font-medium px-6 py-3 rounded-md hover:bg-[#1a1a1a] transition-colors"
            >
              Request a Quote
            </Link>
            <Link
              to="/products"
              className="border border-[#050505] text-[#050505] font-medium px-6 py-3 rounded-md hover:bg-[#050505] hover:text-white transition-colors"
            >
              Browse Catalog
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
