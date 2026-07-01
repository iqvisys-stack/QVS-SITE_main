import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  Package,
  FileText,
  Search,
  Upload,
  Download,
  CheckCircle,
  AlertCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  ArrowLeft,
} from "lucide-react";

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className="bg-[#141414] rounded-md p-5">
      <p className={`text-3xl font-bold ${accent ? "text-[#f2cb05]" : "text-white"} mb-1`}>
        {value}
      </p>
      <p className="text-xs text-[#777] uppercase tracking-wider">{label}</p>
    </div>
  );
}

export default function Admin() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"dashboard" | "products" | "quotes" | "import">("dashboard");
  const [csvText, setCsvText] = useState("");
  const [importFilename, setImportFilename] = useState("");
  const [quoteStatusFilter, setQuoteStatusFilter] = useState<string | undefined>(undefined);
  const [productSearch, setProductSearch] = useState("");
  const [productPage, setProductPage] = useState(1);
  const [quotePage, setQuotePage] = useState(1);
  const [selectedQuote, setSelectedQuote] = useState<number | null>(null);

  // Check admin access
  if (!authLoading && (!isAuthenticated || user?.role !== "admin")) {
    navigate("/login");
    return null;
  }

  // Queries
  const { data: productCount } = trpc.product.count.useQuery();
  const { data: quoteStats } = trpc.quote.stats.useQuery(undefined, { enabled: isAuthenticated && user?.role === "admin" });
  const { data: productsData, isLoading: productsLoading } = trpc.product.list.useQuery(
    { page: productPage, limit: 20, search: productSearch || undefined },
    { enabled: activeTab === "products" && isAuthenticated && user?.role === "admin" }
  );
  const { data: quotesData, refetch: refetchQuotes } = trpc.quote.list.useQuery(
    { page: quotePage, limit: 20, status: quoteStatusFilter },
    { enabled: activeTab === "quotes" && isAuthenticated && user?.role === "admin" }
  );
  const { data: selectedQuoteData } = trpc.quote.byId.useQuery(
    { id: selectedQuote || 0 },
    { enabled: !!selectedQuote && isAuthenticated && user?.role === "admin" }
  );

  // Mutations
  const importMutation = trpc.import.process.useMutation({
    onSuccess: () => {
      setCsvText("");
      setImportFilename("");
    },
  });
  const updateQuoteStatus = trpc.quote.updateStatus.useMutation({
    onSuccess: () => {
      refetchQuotes();
      setSelectedQuote(null);
    },
  });

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCsvText(text);
      setImportFilename(file.name);
    };
    reader.readAsText(file);
  };

  const handleImport = () => {
    if (!csvText || !importFilename) return;
    importMutation.mutate({ csvText, filename: importFilename });
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && (file.name.endsWith(".csv") || file.name.endsWith(".xlsx"))) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCsvText(event.target?.result as string);
        setImportFilename(file.name);
      };
      reader.readAsText(file);
    }
  };

  const sidebarItems = [
    { id: "dashboard" as const, label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { id: "products" as const, label: "Products", icon: <Package size={18} /> },
    { id: "quotes" as const, label: "Quotes", icon: <FileText size={18} /> },
    { id: "import" as const, label: "Import", icon: <Upload size={18} /> },
  ];

  const statusColors: Record<string, string> = {
    NEW: "bg-blue-500/20 text-blue-400",
    IN_REVIEW: "bg-yellow-500/20 text-yellow-400",
    QUOTED: "bg-green-500/20 text-green-400",
    ACCEPTED: "bg-emerald-500/20 text-emerald-400",
    DECLINED: "bg-red-500/20 text-red-400",
    EXPIRED: "bg-gray-500/20 text-gray-400",
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#f2cb05]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505]">
      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 h-14 bg-[#0a0a0a] border-b border-[#3a3a3a] flex items-center justify-between px-6 z-30">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-white hover:text-[#f2cb05] transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <span className="text-white font-bold text-sm">Admin Dashboard</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-[#999]">{user?.name || user?.email}</span>
          <button onClick={logout} className="text-[#999] hover:text-red-400 transition-colors">
            <LogOut size={18} />
          </button>
        </div>
      </div>

      <div className="flex pt-14 min-h-screen">
        {/* Sidebar */}
        <aside className="w-60 bg-[#0a0a0a] border-r border-[#3a3a3a] hidden md:block">
          <nav className="p-3 space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-sm text-sm transition-colors ${
                  activeTab === item.id
                    ? "text-[#f2cb05] bg-[#141414] border-l-[3px] border-[#f2cb05]"
                    : "text-[#777] hover:text-white hover:bg-[#141414]"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Mobile Tab Bar */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0a0a0a] border-t border-[#3a3a3a] flex justify-around p-2 z-30">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 text-xs ${
                activeTab === item.id ? "text-[#f2cb05]" : "text-[#777]"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <main className="flex-1 p-6 pb-20 md:pb-6 overflow-auto">
          {/* Dashboard Tab */}
          {activeTab === "dashboard" && (
            <div>
              <h2 className="text-white text-2xl font-bold mb-6">Overview</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard label="Products" value={productCount || 0} />
                <StatCard label="Pending Quotes" value={quoteStats?.new || 0} accent />
                <StatCard label="In Review" value={quoteStats?.inReview || 0} />
                <StatCard label="Total Quotes" value={quoteStats?.total || 0} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Activity */}
                <div className="bg-[#141414] rounded-md p-6">
                  <h3 className="text-white font-bold mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <button
                      onClick={() => setActiveTab("products")}
                      className="w-full flex items-center gap-3 bg-[#1c1c1c] hover:bg-[#2a2a2a] transition-colors p-4 rounded-sm text-left"
                    >
                      <Package size={20} className="text-[#f2cb05]" />
                      <div>
                        <p className="text-white text-sm font-medium">Manage Products</p>
                        <p className="text-xs text-[#777]">View and edit your product catalog</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setActiveTab("quotes")}
                      className="w-full flex items-center gap-3 bg-[#1c1c1c] hover:bg-[#2a2a2a] transition-colors p-4 rounded-sm text-left"
                    >
                      <FileText size={20} className="text-[#f2cb05]" />
                      <div>
                        <p className="text-white text-sm font-medium">Review Quotes</p>
                        <p className="text-xs text-[#777]">{quoteStats?.new || 0} new quote requests pending</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setActiveTab("import")}
                      className="w-full flex items-center gap-3 bg-[#1c1c1c] hover:bg-[#2a2a2a] transition-colors p-4 rounded-sm text-left"
                    >
                      <Upload size={20} className="text-[#f2cb05]" />
                      <div>
                        <p className="text-white text-sm font-medium">Bulk Import</p>
                        <p className="text-xs text-[#777]">Upload CSV to add/update products</p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Quote Summary */}
                <div className="bg-[#141414] rounded-md p-6">
                  <h3 className="text-white font-bold mb-4">Quote Status Breakdown</h3>
                  <div className="space-y-3">
                    {["NEW", "IN_REVIEW", "QUOTED", "ACCEPTED", "DECLINED"].map((status) => {
                      const count = quoteStats?.[status.toLowerCase() as keyof typeof quoteStats] || 0;
                      const total = quoteStats?.total || 1;
                      const pct = Math.round((count / total) * 100);
                      return (
                        <div key={status}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-[#999]">{status.replace("_", " ")}</span>
                            <span className="text-white">{count}</span>
                          </div>
                          <div className="h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                status === "NEW" ? "bg-blue-500" :
                                status === "IN_REVIEW" ? "bg-yellow-500" :
                                status === "QUOTED" ? "bg-green-500" :
                                status === "ACCEPTED" ? "bg-emerald-500" :
                                "bg-red-500"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === "products" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-white text-2xl font-bold">Products</h2>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777]" />
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={productSearch}
                      onChange={(e) => { setProductSearch(e.target.value); setProductPage(1); }}
                      className="bg-[#1a1a1a] border border-[#3a3a3a] rounded-sm pl-9 pr-3 py-2 text-sm text-white placeholder-[#777] outline-none focus:border-[#f2cb05]"
                    />
                  </div>
                </div>
              </div>

              {/* Product Table */}
              <div className="bg-[#141414] rounded-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-[#1a1a1a]">
                        <th className="text-left text-xs text-[#777] uppercase tracking-wider px-4 py-3">SKU</th>
                        <th className="text-left text-xs text-[#777] uppercase tracking-wider px-4 py-3">Product Name</th>
                        <th className="text-left text-xs text-[#777] uppercase tracking-wider px-4 py-3">Category</th>
                        <th className="text-left text-xs text-[#777] uppercase tracking-wider px-4 py-3">Stock</th>
                        <th className="text-left text-xs text-[#777] uppercase tracking-wider px-4 py-3">Price</th>
                        <th className="text-left text-xs text-[#777] uppercase tracking-wider px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productsLoading && (
                        <tr>
                          <td colSpan={6} className="text-center py-10">
                            <Loader2 size={24} className="animate-spin text-[#f2cb05] mx-auto" />
                          </td>
                        </tr>
                      )}
                      {!productsLoading && productsData?.products.map((product) => (
                        <tr
                          key={product.id}
                          className="border-t border-[#1a1a1a] hover:bg-[#1c1c1c] transition-colors"
                        >
                          <td className="font-mono-tech text-xs text-[#f2cb05] px-4 py-3">{product.sku}</td>
                          <td className="text-sm text-white px-4 py-3">
                            <Link to={`/products/${product.slug}`} className="hover:text-[#f2cb05] transition-colors">
                              {product.name}
                            </Link>
                          </td>
                          <td className="text-xs text-[#999] px-4 py-3">{product.category?.name}</td>
                          <td className="text-xs text-[#999] px-4 py-3">{product.stockQuantity}</td>
                          <td className="text-sm text-white px-4 py-3">${product.priceMin}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                              product.stockStatus === "AVAILABLE" ? "bg-green-500/20 text-green-400" : product.stockStatus === "LOW_STOCK" ? "bg-yellow-500/20 text-yellow-400" : "bg-red-500/20 text-red-400"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${product.stockStatus === "AVAILABLE" ? "bg-green-400" : product.stockStatus === "LOW_STOCK" ? "bg-yellow-400" : "bg-red-400"}`} />
                              {product.stockStatus === "AVAILABLE" ? "Active" : product.stockStatus === "LOW_STOCK" ? "Low" : "Backorder"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              {productsData && productsData.pages > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-[#999]">
                  <p>Showing {(productPage - 1) * 20 + 1}-{Math.min(productPage * 20, productsData.total)} of {productsData.total}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setProductPage((p) => Math.max(1, p - 1))}
                      disabled={productPage <= 1}
                      className="p-1 hover:text-white disabled:opacity-30"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      onClick={() => setProductPage((p) => Math.min(productsData.pages, p + 1))}
                      disabled={productPage >= productsData.pages}
                      className="p-1 hover:text-white disabled:opacity-30"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quotes Tab */}
          {activeTab === "quotes" && (
            <div>
              <h2 className="text-white text-2xl font-bold mb-6">Quote Requests</h2>

              {/* Status Tabs */}
              <div className="flex gap-2 mb-6 overflow-x-auto">
                {[
                  { label: "All", value: undefined },
                  { label: "New", value: "NEW" },
                  { label: "In Review", value: "IN_REVIEW" },
                  { label: "Quoted", value: "QUOTED" },
                  { label: "Accepted", value: "ACCEPTED" },
                  { label: "Declined", value: "DECLINED" },
                ].map((tab) => (
                  <button
                    key={tab.label}
                    onClick={() => { setQuoteStatusFilter(tab.value); setQuotePage(1); }}
                    className={`px-4 py-2 rounded-sm text-sm font-medium whitespace-nowrap transition-colors ${
                      quoteStatusFilter === tab.value
                        ? "bg-[#f2cb05] text-black"
                        : "bg-[#1a1a1a] text-[#999] hover:text-white"
                    }`}
                  >
                    {tab.label}
                    {tab.value === "NEW" && quoteStats?.new ? (
                      <span className="ml-1 text-xs">({quoteStats.new})</span>
                    ) : null}
                  </button>
                ))}
              </div>

              {/* Quote Detail Modal */}
              {selectedQuote && selectedQuoteData && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-10 px-4 overflow-auto">
                  <div className="bg-[#1c1c1c] rounded-md max-w-2xl w-full p-6 mb-10">
                    <div className="flex items-center justify-between mb-6 border-b border-[#3a3a3a] pb-4">
                      <div>
                        <p className="font-mono-tech text-sm text-[#f2cb05]">{selectedQuoteData.quoteNumber}</p>
                        <p className="text-xs text-[#777]">
                          {selectedQuoteData.createdAt ? new Date(selectedQuoteData.createdAt).toLocaleDateString() : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-semibold uppercase px-3 py-1 rounded-full ${statusColors[selectedQuoteData.status]}`}>
                          {selectedQuoteData.status}
                        </span>
                        <button
                          onClick={() => setSelectedQuote(null)}
                          className="text-[#777] hover:text-white"
                        >
                          Close
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div>
                        <p className="text-xs text-[#777] uppercase">Company</p>
                        <p className="text-white text-sm font-medium">{selectedQuoteData.customerCompany || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#777] uppercase">Contact</p>
                        <p className="text-white text-sm">{selectedQuoteData.customerName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#777] uppercase">Email</p>
                        <p className="text-white text-sm">{selectedQuoteData.customerEmail}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#777] uppercase">Phone</p>
                        <p className="text-white text-sm">{selectedQuoteData.customerPhone || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#777] uppercase">Country</p>
                        <p className="text-white text-sm">{selectedQuoteData.customerCountry || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#777] uppercase">Machine</p>
                        <p className="text-white text-sm">
                          {selectedQuoteData.machineBrand} {selectedQuoteData.machineModel}
                        </p>
                      </div>
                    </div>

                    {/* Items Table */}
                    <div className="mb-6">
                      <p className="text-xs text-[#777] uppercase mb-2">Parts Requested</p>
                      <div className="bg-[#141414] rounded-sm overflow-hidden">
                        <table className="w-full">
                          <thead>
                            <tr className="text-left">
                              <th className="text-xs text-[#777] px-3 py-2">Part</th>
                              <th className="text-xs text-[#777] px-3 py-2">OEM</th>
                              <th className="text-xs text-[#777] px-3 py-2 text-right">Qty</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedQuoteData.items?.map((item) => (
                              <tr key={item.id} className="border-t border-[#1a1a1a]">
                                <td className="text-sm text-white px-3 py-2">{item.partName}</td>
                                <td className="font-mono-tech text-xs text-[#999] px-3 py-2">{item.partOemNumber || "N/A"}</td>
                                <td className="text-sm text-white px-3 py-2 text-right">{item.quantity}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {selectedQuoteData.notes && (
                      <div className="mb-6">
                        <p className="text-xs text-[#777] uppercase mb-1">Notes</p>
                        <p className="text-sm text-[#999] bg-[#141414] rounded-sm p-3">{selectedQuoteData.notes}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3">
                      {selectedQuoteData.status === "NEW" && (
                        <button
                          onClick={() => updateQuoteStatus.mutate({ id: selectedQuoteData.id, status: "IN_REVIEW" })}
                          className="flex-1 bg-[#f2cb05] text-black font-medium py-2 rounded-sm hover:bg-[#d4b304] transition-colors"
                        >
                          Mark as In Review
                        </button>
                      )}
                      {selectedQuoteData.status === "IN_REVIEW" && (
                        <button
                          onClick={() => updateQuoteStatus.mutate({ id: selectedQuoteData.id, status: "QUOTED" })}
                          className="flex-1 bg-[#f2cb05] text-black font-medium py-2 rounded-sm hover:bg-[#d4b304] transition-colors"
                        >
                          Generate Quote
                        </button>
                      )}
                      <button
                        onClick={() => updateQuoteStatus.mutate({ id: selectedQuoteData.id, status: "DECLINED" })}
                        className="px-4 py-2 border border-red-500/30 text-red-400 rounded-sm hover:bg-red-500/10 transition-colors"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Quote Cards */}
              <div className="space-y-3">
                {quotesData?.quotes.map((quote) => (
                  <div
                    key={quote.id}
                    className="bg-[#141414] rounded-md p-5 cursor-pointer hover:bg-[#1c1c1c] transition-colors"
                    onClick={() => setSelectedQuote(quote.id)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tech text-sm text-[#f2cb05]">{quote.quoteNumber}</span>
                        <span className="text-xs text-[#777]">
                          {quote.createdAt ? new Date(quote.createdAt).toLocaleDateString() : ""}
                        </span>
                      </div>
                      <span className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full ${statusColors[quote.status]}`}>
                        {quote.status}
                      </span>
                    </div>
                    <p className="text-white font-medium text-sm mb-1">{quote.customerCompany || quote.customerName}</p>
                    <p className="text-xs text-[#777]">
                      {quote.items?.length || 0} parts — {quote.items?.map((i) => i.partName).slice(0, 3).join(", ")}
                      {(quote.items?.length || 0) > 3 ? "..." : ""}
                    </p>
                    <div className="flex items-center gap-4 mt-3">
                      <span className="text-xs text-[#777]">{quote.customerEmail}</span>
                      {quote.machineModel && (
                        <span className="text-xs text-[#f2cb05]">{quote.machineBrand} {quote.machineModel}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {quotesData && quotesData.pages > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-[#999]">
                  <p>Page {quotePage} of {quotesData.pages}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setQuotePage((p) => Math.max(1, p - 1))}
                      disabled={quotePage <= 1}
                      className="p-1 hover:text-white disabled:opacity-30"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      onClick={() => setQuotePage((p) => Math.min(quotesData.pages, p + 1))}
                      disabled={quotePage >= quotesData.pages}
                      className="p-1 hover:text-white disabled:opacity-30"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Import Tab */}
          {activeTab === "import" && (
            <div>
              <h2 className="text-white text-2xl font-bold mb-2">Bulk Product Import</h2>
              <p className="text-[#999] mb-6">Upload a CSV file to add or update products in bulk.</p>

              {/* Upload Zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleFileDrop}
                className="border-2 border-dashed border-[#3a3a3a] rounded-md p-12 text-center mb-6 hover:border-[#f2cb05] transition-colors"
              >
                <Upload size={48} className="mx-auto text-[#777] mb-4" />
                <p className="text-white font-medium mb-1">
                  {importFilename || "Drag & drop your file here"}
                </p>
                <p className="text-sm text-[#f2cb05] mb-3">or click to browse</p>
                <p className="text-xs text-[#777]">Supports .csv, .xlsx, .xls (max 10MB)</p>
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleCsvUpload}
                  className="hidden"
                  id="csv-upload"
                />
                <label
                  htmlFor="csv-upload"
                  className="inline-block mt-4 bg-[#1a1a1a] text-white text-sm px-4 py-2 rounded-sm hover:bg-[#2a2a2a] transition-colors cursor-pointer"
                >
                  Select File
                </label>
              </div>

              {/* CSV Preview */}
              {csvText && (
                <div className="mb-6">
                  <p className="text-sm text-white mb-2">File preview:</p>
                  <div className="bg-[#141414] rounded-md p-4 max-h-60 overflow-auto">
                    <pre className="text-xs text-[#999] font-mono-tech">{csvText.slice(0, 2000)}{csvText.length > 2000 ? "..." : ""}</pre>
                  </div>
                </div>
              )}

              {/* Import Button */}
              {csvText && (
                <button
                  onClick={handleImport}
                  disabled={importMutation.isPending}
                  className="bg-[#f2cb05] text-black font-medium px-6 py-3 rounded-sm hover:bg-[#d4b304] transition-colors disabled:opacity-50 mb-6 inline-flex items-center gap-2"
                >
                  {importMutation.isPending ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Import Products"
                  )}
                </button>
              )}

              {/* Import Result */}
              {importMutation.isSuccess && (
                <div className="bg-[#141414] rounded-md p-6 mb-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle size={20} className="text-green-500" />
                    <span className="text-white font-medium">Import Complete</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-green-500/10 rounded-md">
                      <p className="text-2xl font-bold text-green-400">{importMutation.data.successCount}</p>
                      <p className="text-xs text-green-500">Success</p>
                    </div>
                    <div className="text-center p-3 bg-red-500/10 rounded-md">
                      <p className="text-2xl font-bold text-red-400">{importMutation.data.errorCount}</p>
                      <p className="text-xs text-red-500">Errors</p>
                    </div>
                  </div>
                  {importMutation.data.errors.length > 0 && (
                    <div className="mt-4 max-h-40 overflow-auto">
                      {importMutation.data.errors.map((err, i) => (
                        <p key={i} className="text-xs text-red-400 mb-1">
                          Row {err.row}: {err.message}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {importMutation.isError && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-md p-4 mb-6 flex items-center gap-3">
                  <AlertCircle size={20} className="text-red-400" />
                  <p className="text-red-400 text-sm">Import failed. Please check your CSV format and try again.</p>
                </div>
              )}

              {/* Template */}
              <div className="bg-[#141414] rounded-md p-6">
                <h3 className="text-white font-bold mb-3">CSV Template</h3>
                <p className="text-sm text-[#999] mb-3">
                  Download our template to ensure your CSV is formatted correctly:
                </p>
                <button
                  onClick={() => {
                    const template = `sku,oem_number,name,slug,category_slug,brand_slug,condition,price_min,stock_status,stock_quantity,description,material,weight,dimensions,warranty_months,keywords
TR-320D-001,8E-5600,Track Roller - CAT 320D,track-roller-cat-320d,undercarriage,caterpillar,NEW,247.00,AVAILABLE,50,Heavy-duty track roller for CAT 320D,Hardened Steel,12.5,250x180x160,12,CAT 320D track roller undercarriage`;
                    const blob = new Blob([template], { type: "text/csv" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "product-import-template.csv";
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="inline-flex items-center gap-2 text-[#f2cb05] text-sm hover:underline"
                >
                  <Download size={16} />
                  Download CSV Template
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
