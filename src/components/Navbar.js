"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { SITE_DEFAULTS } from "@/lib/siteSettings";

const DEFAULT_LOGO = SITE_DEFAULTS.logo;

export default function Navbar({ navLinks = [], logo }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const exploreRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close explore dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (exploreRef.current && !exploreRef.current.contains(e.target)) {
        setExploreOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  // Close any open menu with the Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setExploreOpen(false);
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-60 transition-[background-color,border-color] duration-200 ${
        scrolled ? "glass py-1" : "bg-transparent py-3"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center h-14">
          {/* Logo */}
          <a
            href="#home"
            aria-label="Back to the top"
            className={`transition-colors hover:text-primary ${scrolled ? "text-foreground" : "text-white"}`}
          >
            <Logo logo={logo || DEFAULT_LOGO} />
          </a>

          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-7 items-center">
            {navLinks.slice(0, 3).map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${scrolled ? "text-foreground/75" : "text-white/80 hover:text-white"}`}
              >
                {link.name}
              </a>
            ))}

            {navLinks.length > 3 && (
              <div className="relative" ref={exploreRef}>
                <button
                  onClick={() => setExploreOpen((prev) => !prev)}
                  aria-expanded={exploreOpen}
                  aria-haspopup="true"
                  className={`flex items-center gap-1 text-sm font-medium transition-colors hover:text-primary ${scrolled ? "text-foreground/75" : "text-white/80 hover:text-white"}`}
                >
                  Explore
                  <ChevronDown
                    size={16}
                    strokeWidth={1.5}
                    className={`transition-transform duration-200 ${exploreOpen ? "rotate-180" : ""}`}
                  />
                </button>

                <AnimatePresence>
                  {exploreOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-3 w-52 py-2 rounded-xl bg-white shadow-[0_8px_24px_rgba(0,0,0,0.14)] text-left z-50"
                    >
                      {navLinks.slice(3).map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          onClick={() => setExploreOpen(false)}
                          className="block px-4 py-2.5 text-sm font-medium text-foreground/80 hover:text-primary hover:bg-black/[0.03] transition-colors"
                        >
                          {link.name}
                        </a>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Mobile Toggle */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              className={`p-2 transition-colors ${scrolled ? "text-foreground" : "text-white"}`}
            >
              {isOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-white border-t border-black/10 shadow-[0_8px_24px_rgba(0,0,0,0.08)] absolute top-full left-0 right-0 py-6"
        >
          <div className="flex flex-col items-center space-y-5">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-base font-medium text-foreground hover:text-primary transition-colors"
              >
                {link.name}
              </a>
            ))}
          </div>
        </motion.div>
      )}
    </nav>
  );
}
