import React, { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { Link, useLocation } from "react-router-dom";
import ConnectWallet from "../components/ConnectWallet";

const Layout = ({ children }) => {
  const location = useLocation();
  const { isConnected, address } = useAccount();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-[#001a10] to-[#003221]">
      <header className="flex justify-between items-center p-4 bg-gradient-to-br from-[#001a10]/95 to-[#003221]/95 border-b border-white/10">
        <div className="flex items-center gap-2 select-none cursor-pointer">
          <img
            src="/hype-tools-logo.png"
            alt="HypeTools Logo"
            className="h-12 w-12 transition-all duration-300 hover:scale-110 animate-pulse drop-shadow-lg filter brightness-125 rounded-full border border-white/20"
          />
          <h1 className="hidden sm:block text-2xl font-bold bg-gradient-to-r from-white to-[#a8b1cf] bg-clip-text text-transparent">
            HypeTools
          </h1>
        </div>
        <div className="flex items-center gap-4">
          {/* Mobile menu button */}
          <button
            onClick={toggleMobileMenu}
            className="md:hidden p-2 text-white hover:bg-white/10 rounded-lg transition-colors duration-200"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
          <ConnectWallet />
        </div>
      </header>

      <div className="flex flex-1">
        {/* Mobile overlay */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={closeMobileMenu}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`sidebar-height fixed md:relative z-50 w-64 bg-gradient-to-br from-[#001a10]/95 to-[#003221]/95 border-r border-white/10 p-6 transition-transform duration-300 ease-in-out ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          <nav>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/"
                  onClick={closeMobileMenu}
                  className={`group relative block px-4 py-3 rounded-lg transition-all duration-300 overflow-hidden ${
                    location.pathname === "/"
                      ? "bg-white/10 text-white border border-white/20"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="relative z-10">Create Token</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </Link>
              </li>
              <li>
                <Link
                  to="/create-liquidity"
                  onClick={closeMobileMenu}
                  className={`group relative block px-4 py-3 rounded-lg transition-all duration-300 overflow-hidden ${
                    location.pathname === "/create-liquidity"
                      ? "bg-white/10 text-white border border-white/20"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="relative z-10">Liquidity</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </Link>
              </li>
              <li>
                <Link
                  to="/swap"
                  onClick={closeMobileMenu}
                  className={`group relative block px-4 py-3 rounded-lg transition-all duration-300 overflow-hidden ${
                    location.pathname === "/swap"
                      ? "bg-white/10 text-white border border-white/20"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="relative z-10">Swap</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </Link>
              </li>
              <li>
                <Link
                  to="/burn-token"
                  onClick={closeMobileMenu}
                  className={`group relative block px-4 py-3 rounded-lg transition-all duration-300 overflow-hidden ${
                    location.pathname === "/burn-token"
                      ? "bg-white/10 text-white border border-white/20"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="relative z-10">Burn Token</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </Link>
              </li>

              {isConnected && address === '0x64a0Bf274c7e629C7D4434e3ae38a0d067719aD9' && <li>
                <Link
                  to="/fee-management"
                  onClick={closeMobileMenu}
                  className={`group relative block px-4 py-3 rounded-lg transition-all duration-300 overflow-hidden ${
                    location.pathname === "/fee-management"
                      ? "bg-white/10 text-white border border-white/20"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="relative z-10">Fee Management</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </Link>
              </li>}
            </ul>
          </nav>
        </aside>

        <main className="flex flex-1 flex-col md:p-6 w-full">{children}</main>
      </div>

      <footer className="p-4 bg-gradient-to-br from-[#001a10]/95 to-[#003221]/95 border-t border-white/10">
        <p className="text-white/40 text-sm text-center">
          &copy; {new Date().getFullYear()} HypeTools. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default Layout;
