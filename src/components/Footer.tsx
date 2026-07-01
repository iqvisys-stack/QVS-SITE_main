import { Link } from "react-router";

export default function Footer() {
  return (
    <footer className="bg-[#050505] border-t border-[#3a3a3a]">
      <div className="max-w-[1400px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
              <span className="text-[13px] font-bold tracking-[0.08em] text-white uppercase">
                HeavyParts
              </span>
            </div>
            <p className="text-sm text-[#777] leading-relaxed">
              Premium replacement parts for heavy machinery since 2008.
            </p>
          </div>

          {/* Products */}
          <div>
            <h4 className="text-sm font-medium text-white uppercase tracking-[0.02em] mb-4">
              Products
            </h4>
            <div className="flex flex-col gap-2">
              {["Undercarriage", "Hydraulic", "Engine Parts", "Ground Engaging", "Filters"].map((item) => (
                <Link
                  key={item}
                  to={`/products?category=${item.toLowerCase().replace(/\s+/g, "-")}`}
                  className="text-sm text-[#777] hover:text-white transition-colors"
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-sm font-medium text-white uppercase tracking-[0.02em] mb-4">
              Company
            </h4>
            <div className="flex flex-col gap-2">
              {["About", "Shipping", "Returns", "Contact"].map((item) => (
                <span
                  key={item}
                  className="text-sm text-[#777] hover:text-white transition-colors cursor-pointer"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-sm font-medium text-white uppercase tracking-[0.02em] mb-4">
              Stay Updated
            </h4>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter email"
                className="flex-1 bg-[#1a1a1a] border border-[#3a3a3a] rounded-sm px-3 py-2 text-sm text-white placeholder-[#777] outline-none focus:border-[#f2cb05]"
              />
              <button className="bg-[#f2cb05] text-black text-sm font-medium px-4 py-2 rounded-sm hover:bg-[#d4b304] transition-colors">
                Subscribe
              </button>
            </div>
            <p className="text-xs text-[#777] mt-2">Unsubscribe anytime.</p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-[#1a1a1a] flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-[#777]">
            &copy; 2008-2025 HeavyParts. All rights reserved.
          </p>
          <div className="flex gap-4">
            {["Terms", "Privacy", "Cookies"].map((item) => (
              <span key={item} className="text-xs text-[#777] hover:text-white transition-colors cursor-pointer">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
