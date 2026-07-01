import { useState } from "react";
import { useParams, Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { ArrowLeft, Download, Loader2, Package, Minus, Plus } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: product, isLoading } = trpc.product.bySlug.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );
  const { data: related } = trpc.product.related.useQuery(
    { productId: product?.id || 0 },
    { enabled: !!product?.id }
  );
  const [quantity, setQuantity] = useState(2);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 size={40} className="animate-spin text-[#f2cb05]" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center">
        <Package size={48} className="text-[#3a3a3a] mb-4" />
        <h2 className="text-white text-xl font-bold mb-2">Product Not Found</h2>
        <Link to="/products" className="text-[#f2cb05] hover:underline">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    AVAILABLE: "bg-green-500/20 text-green-400",
    LOW_STOCK: "bg-yellow-500/20 text-yellow-400",
    BACKORDER: "bg-red-500/20 text-red-400",
    DISCONTINUED: "bg-gray-500/20 text-gray-400",
  };

  const statusLabels: Record<string, string> = {
    AVAILABLE: "In Stock",
    LOW_STOCK: "Low Stock",
    BACKORDER: "Backorder",
    DISCONTINUED: "Discontinued",
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Navbar />

      <div className="pt-[56px]">
        {/* Breadcrumb */}
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-sm text-[#999] hover:text-[#f2cb05] transition-colors"
          >
            <ArrowLeft size={14} />
            Back to Catalog
          </Link>
        </div>

        {/* Product Hero */}
        <div className="max-w-[1400px] mx-auto px-6 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Image Gallery */}
            <div>
              <div className="aspect-square bg-[#141414] rounded-md overflow-hidden relative">
                <img
                  src={(product.images?.[0]) || "/images/product-track-roller.jpg"}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Product Info */}
            <div>
              {/* Breadcrumb path */}
              <p className="text-sm text-[#777] mb-2">
                <Link to="/products" className="hover:text-[#f2cb05]">Home</Link>
                {" / "}
                <Link to={`/products?category=${product.category?.slug}`} className="hover:text-[#f2cb05]">
                  {product.category?.name}
                </Link>
              </p>

              <h1 className="text-white text-3xl font-bold mb-2">{product.name}</h1>

              <p className="font-mono-tech text-sm text-[#f2cb05] mb-3">
                SKU: {product.sku}
              </p>

              <div className="flex items-center gap-3 mb-4">
                <span className={`text-xs font-semibold uppercase px-3 py-1 rounded-full ${statusColors[product.stockStatus] || statusColors.AVAILABLE}`}>
                  {statusLabels[product.stockStatus] || "In Stock"}
                  {product.stockStatus === "AVAILABLE" && product.leadTimeDays === 1 && " — Ships within 24h"}
                </span>
              </div>

              <p className="text-white text-2xl font-bold mb-2">
                ${product.priceMin}
                <span className="text-sm text-[#777] font-normal ml-2">per unit</span>
              </p>

              {product.moq && product.moq > 1 && (
                <p className="text-sm text-[#777] mb-4">
                  Minimum order: {product.moq} units
                </p>
              )}

              <p className="text-[#999] text-sm leading-relaxed mb-6">
                {product.description || product.shortDescription || "No description available."}
              </p>

              {/* Specs Table */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {product.oemNumber && (
                  <div className="bg-[#141414] rounded-sm p-3">
                    <p className="text-[11px] text-[#777] uppercase tracking-wider">OEM Reference</p>
                    <p className="font-mono-tech text-sm text-white">{product.oemNumber}</p>
                  </div>
                )}
                {product.weight && (
                  <div className="bg-[#141414] rounded-sm p-3">
                    <p className="text-[11px] text-[#777] uppercase tracking-wider">Weight</p>
                    <p className="font-mono-tech text-sm text-white">{product.weight} {product.weightUnit}</p>
                  </div>
                )}
                {product.material && (
                  <div className="bg-[#141414] rounded-sm p-3">
                    <p className="text-[11px] text-[#777] uppercase tracking-wider">Material</p>
                    <p className="text-sm text-white">{product.material}</p>
                  </div>
                )}
                {product.dimensions && (
                  <div className="bg-[#141414] rounded-sm p-3">
                    <p className="text-[11px] text-[#777] uppercase tracking-wider">Dimensions</p>
                    <p className="font-mono-tech text-sm text-white">{product.dimensions}</p>
                  </div>
                )}
                <div className="bg-[#141414] rounded-sm p-3">
                  <p className="text-[11px] text-[#777] uppercase tracking-wider">Warranty</p>
                  <p className="text-sm text-white">{product.warrantyMonths} months</p>
                </div>
                <div className="bg-[#141414] rounded-sm p-3">
                  <p className="text-[11px] text-[#777] uppercase tracking-wider">Condition</p>
                  <p className="text-sm text-white">{product.condition}</p>
                </div>
              </div>

              {/* Compatibility */}
              {product.compatibilities && product.compatibilities.length > 0 && (
                <div className="mb-6">
                  <p className="text-xs font-medium text-white uppercase tracking-wider mb-2">
                    Fits Models
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.compatibilities.map((comp) => (
                      <span
                        key={comp.id}
                        className="bg-[#141414] text-white text-xs px-3 py-1.5 rounded-full"
                      >
                        {comp.brand?.name} {comp.machineModel?.model}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-4 mb-4">
                {/* Quantity */}
                <div className="flex items-center border border-[#3a3a3a] rounded-sm h-10">
                  <button
                    onClick={() => setQuantity((q) => Math.max(product.moq || 1, q - 1))}
                    className="w-10 h-full flex items-center justify-center bg-[#1a1a1a] hover:bg-[#2a2a2a] transition-colors"
                  >
                    <Minus size={16} className="text-white" />
                  </button>
                  <input
                    type="text"
                    readOnly
                    value={quantity}
                    className="w-12 h-full bg-transparent text-center text-white text-sm outline-none"
                  />
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-10 h-full flex items-center justify-center bg-[#1a1a1a] hover:bg-[#2a2a2a] transition-colors"
                  >
                    <Plus size={16} className="text-white" />
                  </button>
                </div>

                <Link
                  to="/quote"
                  className="flex-1 bg-[#f2cb05] text-black font-medium text-center py-3 rounded-sm hover:bg-[#d4b304] transition-colors"
                >
                  Add to Quote Request
                </Link>
              </div>

              <button className="inline-flex items-center gap-2 text-sm text-[#f2cb05] hover:underline">
                <Download size={16} />
                Download Spec Sheet
              </button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related && related.length > 0 && (
          <div className="bg-[#1a1a1a] py-16">
            <div className="max-w-[1400px] mx-auto px-6">
              <h2 className="text-white text-xl font-bold mb-8">
                Frequently Purchased Together
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {related.slice(0, 4).map((rp) => (
                  <Link
                    key={rp.id}
                    to={`/products/${rp.slug}`}
                    className="bg-[#1c1c1c] rounded-md overflow-hidden card-lift block"
                  >
                    <div className="aspect-[4/3] bg-[#141414] relative overflow-hidden">
                      <img
                        src={(rp.images?.[0]) || "/images/product-track-roller.jpg"}
                        alt={rp.name}
                        className="card-img absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="text-white text-sm font-bold line-clamp-2 hover:text-[#f2cb05] transition-colors">
                        {rp.name}
                      </h3>
                      <p className="text-white font-bold mt-2">
                        ${rp.priceMin}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
