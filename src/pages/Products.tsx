import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { trpc } from "@/providers/trpc";
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight, Loader2, Package } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState(1);

  const search = searchParams.get("search") || undefined;
  const categorySlug = searchParams.get("category") || undefined;
  const brandSlug = searchParams.get("brand") || undefined;
  const stockStatus = searchParams.get("stock") || undefined;

  const { data: categories } = trpc.category.list.useQuery();
  const { data: brands } = trpc.brand.list.useQuery();
  const { data, isLoading } = trpc.product.list.useQuery({
    page,
    limit: 12,
    categorySlug,
    brandSlug,
    search,
    stockStatus,
  });

  const updateFilter = (key: string, value: string | undefined) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    setSearchParams(params);
    setPage(1);
  };

  const clearFilters = () => {
    setSearchParams({});
    setPage(1);
  };

  const hasFilters = search || categorySlug || brandSlug || stockStatus;

  return (
    <div className="min-h-screen bg-[#050505]">
      <Navbar />

      <div className="pt-[56px]">
        {/* Header */}
        <div className="bg-[#1a1a1a] border-b border-[#3a3a3a] py-8">
          <div className="max-w-[1400px] mx-auto px-6">
            <h1 className="text-white text-3xl font-bold mb-2">Product Catalog</h1>
            <p className="text-[#999]">
              {data?.total ?? 0} parts available for excavators and heavy machinery
            </p>
          </div>
        </div>

        <div className="max-w-[1400px] mx-auto px-6 py-8 flex gap-6">
          {/* Sidebar Filters */}
          <aside className={`${sidebarOpen ? "fixed inset-0 z-40 bg-[#050505] p-6" : "hidden lg:block"} lg:relative lg:w-[260px] lg:shrink-0`}>
            {sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden absolute top-4 right-4 text-white"
              >
                <X size={24} />
              </button>
            )}

            <div className="space-y-6">
              {/* Search */}
              <div>
                <label className="text-xs font-medium text-white uppercase tracking-wider mb-2 block">
                  Search
                </label>
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777]" />
                  <input
                    type="text"
                    placeholder="Part number or keyword..."
                    value={search || ""}
                    onChange={(e) => updateFilter("search", e.target.value || undefined)}
                    className="w-full bg-[#1a1a1a] border border-[#3a3a3a] rounded-sm pl-9 pr-3 py-2 text-sm text-white placeholder-[#777] outline-none focus:border-[#f2cb05]"
                  />
                </div>
              </div>

              {/* Categories */}
              <div>
                <label className="text-xs font-medium text-white uppercase tracking-wider mb-2 block">
                  Category
                </label>
                <div className="space-y-1">
                  <button
                    onClick={() => updateFilter("category", undefined)}
                    className={`w-full text-left text-sm px-2 py-1.5 rounded-sm transition-colors ${
                      !categorySlug ? "text-[#f2cb05] bg-[#f2cb05]/10" : "text-[#999] hover:text-white hover:bg-[#1a1a1a]"
                    }`}
                  >
                    All Categories
                  </button>
                  {(categories ?? []).map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => updateFilter("category", cat.slug)}
                      className={`w-full text-left text-sm px-2 py-1.5 rounded-sm transition-colors ${
                        categorySlug === cat.slug ? "text-[#f2cb05] bg-[#f2cb05]/10" : "text-[#999] hover:text-white hover:bg-[#1a1a1a]"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brands */}
              <div>
                <label className="text-xs font-medium text-white uppercase tracking-wider mb-2 block">
                  Brand
                </label>
                <div className="space-y-1">
                  <button
                    onClick={() => updateFilter("brand", undefined)}
                    className={`w-full text-left text-sm px-2 py-1.5 rounded-sm transition-colors ${
                      !brandSlug ? "text-[#f2cb05] bg-[#f2cb05]/10" : "text-[#999] hover:text-white hover:bg-[#1a1a1a]"
                    }`}
                  >
                    All Brands
                  </button>
                  {(brands ?? []).map((brand) => (
                    <button
                      key={brand.id}
                      onClick={() => updateFilter("brand", brand.slug)}
                      className={`w-full text-left text-sm px-2 py-1.5 rounded-sm transition-colors ${
                        brandSlug === brand.slug ? "text-[#f2cb05] bg-[#f2cb05]/10" : "text-[#999] hover:text-white hover:bg-[#1a1a1a]"
                      }`}
                    >
                      {brand.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stock Status */}
              <div>
                <label className="text-xs font-medium text-white uppercase tracking-wider mb-2 block">
                  Availability
                </label>
                <div className="space-y-1">
                  <button
                    onClick={() => updateFilter("stock", undefined)}
                    className={`w-full text-left text-sm px-2 py-1.5 rounded-sm transition-colors ${
                      !stockStatus ? "text-[#f2cb05] bg-[#f2cb05]/10" : "text-[#999] hover:text-white hover:bg-[#1a1a1a]"
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => updateFilter("stock", "AVAILABLE")}
                    className={`w-full text-left text-sm px-2 py-1.5 rounded-sm transition-colors ${
                      stockStatus === "AVAILABLE" ? "text-[#f2cb05] bg-[#f2cb05]/10" : "text-[#999] hover:text-white hover:bg-[#1a1a1a]"
                    }`}
                  >
                    In Stock
                  </button>
                  <button
                    onClick={() => updateFilter("stock", "LOW_STOCK")}
                    className={`w-full text-left text-sm px-2 py-1.5 rounded-sm transition-colors ${
                      stockStatus === "LOW_STOCK" ? "text-[#f2cb05] bg-[#f2cb05]/10" : "text-[#999] hover:text-white hover:bg-[#1a1a1a]"
                    }`}
                  >
                    Low Stock
                  </button>
                </div>
              </div>

              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-[#f2cb05] hover:underline"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-[#999]">
                Showing {data?.products.length ?? 0} of {data?.total ?? 0} products
              </p>
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden flex items-center gap-2 text-sm text-white bg-[#1a1a1a] border border-[#3a3a3a] px-3 py-2 rounded-sm"
              >
                <SlidersHorizontal size={16} />
                Filters
              </button>
            </div>

            {/* Active Filters */}
            {hasFilters && (
              <div className="flex flex-wrap gap-2 mb-6">
                {search && (
                  <span className="inline-flex items-center gap-1 bg-[#f2cb05]/10 text-[#f2cb05] text-xs px-2 py-1 rounded-full">
                    Search: {search}
                    <button onClick={() => updateFilter("search", undefined)}><X size={12} /></button>
                  </span>
                )}
                {categorySlug && (
                  <span className="inline-flex items-center gap-1 bg-[#f2cb05]/10 text-[#f2cb05] text-xs px-2 py-1 rounded-full">
                    {categories?.find((c) => c.slug === categorySlug)?.name}
                    <button onClick={() => updateFilter("category", undefined)}><X size={12} /></button>
                  </span>
                )}
                {brandSlug && (
                  <span className="inline-flex items-center gap-1 bg-[#f2cb05]/10 text-[#f2cb05] text-xs px-2 py-1 rounded-full">
                    {brands?.find((b) => b.slug === brandSlug)?.name}
                    <button onClick={() => updateFilter("brand", undefined)}><X size={12} /></button>
                  </span>
                )}
              </div>
            )}

            {/* Loading */}
            {isLoading && (
              <div className="flex items-center justify-center py-20">
                <Loader2 size={32} className="animate-spin text-[#f2cb05]" />
              </div>
            )}

            {/* Empty State */}
            {!isLoading && data?.products.length === 0 && (
              <div className="text-center py-20">
                <Package size={48} className="mx-auto text-[#3a3a3a] mb-4" />
                <p className="text-white font-medium mb-2">No products found</p>
                <p className="text-[#999] text-sm mb-4">Try adjusting your filters or search terms.</p>
                <button
                  onClick={clearFilters}
                  className="text-[#f2cb05] text-sm hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}

            {/* Grid */}
            {!isLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {data?.products.map((product) => (
                  <div
                    key={product.id}
                    className="bg-[#1c1c1c] rounded-md overflow-hidden card-lift"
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
                              : product.stockStatus === "BACKORDER"
                              ? "bg-red-500/20 text-red-400"
                              : "bg-gray-500/20 text-gray-400"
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
                        {product.condition && (
                          <span className="text-[11px] text-[#777] uppercase">
                            {product.condition}
                          </span>
                        )}
                      </div>
                      <Link to={`/products/${product.slug}`}>
                        <h3 className="text-white font-bold text-sm leading-snug mb-1 hover:text-[#f2cb05] transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-[#777] mb-1">
                        {product.brand?.name} &middot; {product.category?.name}
                      </p>
                      <p className="font-mono-tech text-xs text-[#777] mb-3">
                        SKU: {product.sku}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-white font-bold">
                          ${product.priceMin}
                          <span className="text-xs text-[#777] font-normal ml-1">/ unit</span>
                        </span>
                        {product.moq && product.moq > 1 && (
                          <span className="text-[11px] text-[#777]">
                            MOQ: {product.moq}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {data && data.pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-2 rounded-sm text-white disabled:opacity-30 hover:bg-[#1a1a1a] transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                {Array.from({ length: Math.min(5, data.pages) }, (_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-8 h-8 rounded-sm text-sm font-medium transition-colors ${
                        page === pageNum
                          ? "bg-[#f2cb05] text-black"
                          : "text-white hover:bg-[#1a1a1a]"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
                  disabled={page >= data.pages}
                  className="p-2 rounded-sm text-white disabled:opacity-30 hover:bg-[#1a1a1a] transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
