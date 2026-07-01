import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { CheckCircle, Plus, Trash2, Loader2, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface QuoteItem {
  id: string;
  partName: string;
  partOemNumber: string;
  partSku: string;
  quantity: number;
  notes: string;
}

export default function Quote() {
  const [submitted, setSubmitted] = useState(false);
  const [quoteNumber, setQuoteNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerCompany, setCustomerCompany] = useState("");
  const [customerCountry, setCustomerCountry] = useState("US");
  const [machineBrand, setMachineBrand] = useState("");
  const [machineModel, setMachineModel] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<QuoteItem[]>([
    { id: "1", partName: "", partOemNumber: "", partSku: "", quantity: 1, notes: "" },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createQuote = trpc.quote.create.useMutation({
    onSuccess: (data) => {
      setQuoteNumber(data.quoteNumber);
      setSubmitted(true);
    },
  });

  const addItem = () => {
    setItems([
      ...items,
      { id: Date.now().toString(), partName: "", partOemNumber: "", partSku: "", quantity: 1, notes: "" },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof QuoteItem, value: string | number) => {
    setItems(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!customerName.trim() || customerName.length < 2) {
      newErrors.customerName = "Name is required";
    }
    if (!customerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      newErrors.customerEmail = "Valid email is required";
    }
    items.forEach((item, index) => {
      if (!item.partName.trim()) {
        newErrors[`item_${index}_name`] = "Part name is required";
      }
      if (item.quantity < 1) {
        newErrors[`item_${index}_qty`] = "Minimum 1";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    createQuote.mutate({
      customerName,
      customerEmail,
      customerPhone: customerPhone || undefined,
      customerCompany: customerCompany || undefined,
      customerCountry,
      machineBrand: machineBrand || undefined,
      machineModel: machineModel || undefined,
      notes: notes || undefined,
      items: items.map((item) => ({
        partName: item.partName,
        partOemNumber: item.partOemNumber || undefined,
        partSku: item.partSku || undefined,
        quantity: item.quantity,
        quantityUnit: "pcs",
        notes: item.notes || undefined,
      })),
    });
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#050505]">
        <Navbar />
        <div className="pt-[56px] flex items-center justify-center min-h-[80vh]">
          <div className="max-w-md mx-auto text-center px-6">
            <CheckCircle size={64} className="text-green-500 mx-auto mb-6" />
            <h2 className="text-white text-2xl font-bold mb-3">
              Quote Request Received!
            </h2>
            <p className="text-[#999] mb-2">
              Your quote number is{" "}
              <span className="text-[#f2cb05] font-mono-tech font-bold">{quoteNumber}</span>
            </p>
            <p className="text-sm text-[#777] mb-8">
              We&apos;ll send a confirmation email and get back to you within 24 hours.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  setSubmitted(false);
                  setCustomerName("");
                  setCustomerEmail("");
                  setItems([{ id: "1", partName: "", partOemNumber: "", partSku: "", quantity: 1, notes: "" }]);
                }}
                className="bg-[#f2cb05] text-black font-medium px-6 py-3 rounded-sm hover:bg-[#d4b304] transition-colors"
              >
                Submit Another Quote
              </button>
              <Link
                to="/products"
                className="border border-[#3a3a3a] text-white font-medium px-6 py-3 rounded-sm hover:bg-[#1a1a1a] transition-colors"
              >
                Browse Products
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505]">
      <Navbar />

      <div className="pt-[56px]">
        <div className="max-w-[1000px] mx-auto px-6 py-10">
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-sm text-[#999] hover:text-[#f2cb05] transition-colors mb-8"
          >
            <ArrowLeft size={14} />
            Back to Catalog
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
            {/* Form */}
            <div>
              <h1 className="text-white text-3xl font-bold mb-2">Request a Quote</h1>
              <p className="text-[#999] mb-8">
                Fill in your details and the parts you need. Our team will respond within 24 hours.
              </p>

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Contact Info */}
                <div className="bg-[#1c1c1c] rounded-md p-6">
                  <h3 className="text-white font-bold mb-4">Contact Information</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-[#777] uppercase tracking-wider mb-1 block">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className={`w-full bg-[#141414] border rounded-sm px-3 py-2 text-sm text-white outline-none focus:border-[#f2cb05] ${
                          errors.customerName ? "border-red-500" : "border-[#3a3a3a]"
                        }`}
                      />
                      {errors.customerName && (
                        <p className="text-red-500 text-xs mt-1">{errors.customerName}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-xs text-[#777] uppercase tracking-wider mb-1 block">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className={`w-full bg-[#141414] border rounded-sm px-3 py-2 text-sm text-white outline-none focus:border-[#f2cb05] ${
                          errors.customerEmail ? "border-red-500" : "border-[#3a3a3a]"
                        }`}
                      />
                      {errors.customerEmail && (
                        <p className="text-red-500 text-xs mt-1">{errors.customerEmail}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-xs text-[#777] uppercase tracking-wider mb-1 block">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full bg-[#141414] border border-[#3a3a3a] rounded-sm px-3 py-2 text-sm text-white outline-none focus:border-[#f2cb05]"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#777] uppercase tracking-wider mb-1 block">
                        Company
                      </label>
                      <input
                        type="text"
                        value={customerCompany}
                        onChange={(e) => setCustomerCompany(e.target.value)}
                        className="w-full bg-[#141414] border border-[#3a3a3a] rounded-sm px-3 py-2 text-sm text-white outline-none focus:border-[#f2cb05]"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#777] uppercase tracking-wider mb-1 block">
                        Country
                      </label>
                      <select
                        value={customerCountry}
                        onChange={(e) => setCustomerCountry(e.target.value)}
                        className="w-full bg-[#141414] border border-[#3a3a3a] rounded-sm px-3 py-2 text-sm text-white outline-none focus:border-[#f2cb05]"
                      >
                        <option value="US">United States</option>
                        <option value="CA">Canada</option>
                        <option value="AU">Australia</option>
                        <option value="GB">United Kingdom</option>
                        <option value="DE">Germany</option>
                        <option value="BR">Brazil</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Machine Info */}
                <div className="bg-[#1c1c1c] rounded-md p-6">
                  <h3 className="text-white font-bold mb-4">Machine Details (Optional)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-[#777] uppercase tracking-wider mb-1 block">
                        Brand
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Caterpillar"
                        value={machineBrand}
                        onChange={(e) => setMachineBrand(e.target.value)}
                        className="w-full bg-[#141414] border border-[#3a3a3a] rounded-sm px-3 py-2 text-sm text-white placeholder-[#777] outline-none focus:border-[#f2cb05]"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#777] uppercase tracking-wider mb-1 block">
                        Model
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. CAT 320D"
                        value={machineModel}
                        onChange={(e) => setMachineModel(e.target.value)}
                        className="w-full bg-[#141414] border border-[#3a3a3a] rounded-sm px-3 py-2 text-sm text-white placeholder-[#777] outline-none focus:border-[#f2cb05]"
                      />
                    </div>
                  </div>
                </div>

                {/* Parts */}
                <div className="bg-[#1c1c1c] rounded-md p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-bold">Parts Requested *</h3>
                    <button
                      type="button"
                      onClick={addItem}
                      className="text-xs text-[#f2cb05] border border-[#f2cb05] px-3 py-1.5 rounded-sm hover:bg-[#f2cb05] hover:text-black transition-colors inline-flex items-center gap-1"
                    >
                      <Plus size={14} />
                      Add Part
                    </button>
                  </div>

                  <div className="space-y-4">
                    {items.map((item, index) => (
                      <div key={item.id} className="p-4 bg-[#141414] rounded-sm">
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-4">
                            <label className="text-[11px] text-[#777] uppercase tracking-wider mb-1 block">
                              Part Name *
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Track Roller"
                              value={item.partName}
                              onChange={(e) => updateItem(item.id, "partName", e.target.value)}
                              className={`w-full bg-[#1a1a1a] border rounded-sm px-3 py-2 text-sm text-white placeholder-[#777] outline-none focus:border-[#f2cb05] ${
                                errors[`item_${index}_name`] ? "border-red-500" : "border-[#3a3a3a]"
                              }`}
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="text-[11px] text-[#777] uppercase tracking-wider mb-1 block">
                              OEM Number
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. 8E-5600"
                              value={item.partOemNumber}
                              onChange={(e) => updateItem(item.id, "partOemNumber", e.target.value)}
                              className="w-full bg-[#1a1a1a] border border-[#3a3a3a] rounded-sm px-3 py-2 text-sm text-white placeholder-[#777] outline-none focus:border-[#f2cb05]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[11px] text-[#777] uppercase tracking-wider mb-1 block">
                              Qty *
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={item.quantity}
                              onChange={(e) => updateItem(item.id, "quantity", parseInt(e.target.value) || 1)}
                              className={`w-full bg-[#1a1a1a] border rounded-sm px-3 py-2 text-sm text-white outline-none focus:border-[#f2cb05] ${
                                errors[`item_${index}_qty`] ? "border-red-500" : "border-[#3a3a3a]"
                              }`}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[11px] text-[#777] uppercase tracking-wider mb-1 block">
                              SKU
                            </label>
                            <input
                              type="text"
                              placeholder="Optional"
                              value={item.partSku}
                              onChange={(e) => updateItem(item.id, "partSku", e.target.value)}
                              className="w-full bg-[#1a1a1a] border border-[#3a3a3a] rounded-sm px-3 py-2 text-sm text-white placeholder-[#777] outline-none focus:border-[#f2cb05]"
                            />
                          </div>
                          <div className="sm:col-span-1 flex items-end">
                            {items.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                className="w-full flex items-center justify-center py-2 text-red-500 hover:text-red-400 transition-colors"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="mt-2">
                          <label className="text-[11px] text-[#777] uppercase tracking-wider mb-1 block">
                            Notes
                          </label>
                          <input
                            type="text"
                            placeholder="Any specific requirements..."
                            value={item.notes}
                            onChange={(e) => updateItem(item.id, "notes", e.target.value)}
                            className="w-full bg-[#1a1a1a] border border-[#3a3a3a] rounded-sm px-3 py-2 text-sm text-white placeholder-[#777] outline-none focus:border-[#f2cb05]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Additional Notes */}
                <div className="bg-[#1c1c1c] rounded-md p-6">
                  <h3 className="text-white font-bold mb-4">Additional Notes</h3>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Urgency, shipping requirements, special requests..."
                    rows={4}
                    className="w-full bg-[#141414] border border-[#3a3a3a] rounded-sm px-3 py-2 text-sm text-white placeholder-[#777] outline-none focus:border-[#f2cb05] resize-none"
                  />
                </div>

                {/* Submit */}
                <div>
                  <p className="text-xs text-[#777] mb-4">
                    Your information is protected under our privacy policy.
                  </p>
                  <button
                    type="submit"
                    disabled={createQuote.isPending}
                    className="w-full bg-[#f2cb05] text-black font-medium py-4 rounded-sm hover:bg-[#d4b304] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {createQuote.isPending ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Quote Request"
                    )}
                  </button>
                  {createQuote.isError && (
                    <p className="text-red-500 text-sm mt-3 text-center">
                      Failed to submit. Please try again or contact us directly.
                    </p>
                  )}
                </div>
              </form>
            </div>

            {/* Sidebar Summary */}
            <div className="hidden lg:block">
              <div className="bg-[#1c1c1c] rounded-md p-6 sticky top-24">
                <h3 className="text-white font-bold mb-4">Quote Summary</h3>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#777]">Parts requested</span>
                    <span className="text-white font-medium">{items.length} items</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#777]">Total quantity</span>
                    <span className="text-white font-medium">
                      {items.reduce((sum, item) => sum + item.quantity, 0)} pcs
                    </span>
                  </div>
                </div>

                <div className="border-t border-[#3a3a3a] pt-4">
                  <p className="text-green-400 text-sm mb-4 flex items-center gap-2">
                    <CheckCircle size={16} />
                    We respond within 24 business hours
                  </p>
                  <div className="space-y-2 text-sm text-[#777]">
                    <p>Sales: +1 (800) 555-PART</p>
                    <p>Email: sales@heavyparts.com</p>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#777]">
                    <CheckCircle size={14} className="text-green-500" />
                    <span>Secure Request</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#777]">
                    <CheckCircle size={14} className="text-green-500" />
                    <span>Expert Review</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
