"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Target,
  TrendingUp,
  Gamepad2,
  Syringe,
  Utensils,
  Settings,
  Baby,
  Stethoscope,
  Smile,
  Menu,
  X,
  Home,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard", id: "nav-dashboard" },
  { href: "/milestone", icon: Target, label: "Milestone Engine", id: "nav-milestone" },
  { href: "/growth", icon: TrendingUp, label: "Growth Analytics", id: "nav-growth" },
  { href: "/immunization", icon: Syringe, label: "Imunisasi Tracker", id: "nav-immunization" },
  { href: "/play", icon: Gamepad2, label: "Play", id: "nav-play" },
  { href: "/recipes", icon: Utensils, label: "Resep Makanan", id: "nav-recipes" },
  { href: "/sos", icon: Stethoscope, label: "SOS", id: "nav-sos" },
  { href: "/wellness", icon: Smile, label: "Wellness", id: "nav-wellness" },
];

const bottomNavItems = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/recipes", icon: Utensils, label: "Makan" },
  { href: "/play", icon: Gamepad2, label: "Main" },
  { href: "/sos", icon: Stethoscope, label: "SOS" },
  { href: "/settings", icon: Settings, label: "Setting" },
];

export default function Sidebar({ child }: { child: { name: string; ageFormatted: string; gender: string } | null }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close drawer on route change — pola "adjust state saat render" dari React,
  // bukan setState di effect.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setDrawerOpen(false);
  }

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen]);

  return (
    <>
      {/* ===== DESKTOP SIDEBAR ===== */}
      <aside className="sidebar desktop-only">
        {/* Logo */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
            <div style={{ width: 42, height: 42, borderRadius: 14, background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 15px var(--color-primary-glow)", flexShrink: 0 }}>
              <Baby size={22} color="white" />
            </div>
            <div>
              <div style={{ fontFamily: "Nunito, sans-serif", fontWeight: 800, fontSize: "1.05rem", color: "var(--color-text-primary)", lineHeight: 1.1 }}>ParenTech</div>
              <div style={{ fontSize: "0.68rem", color: "var(--color-text-secondary)", fontFamily: "Inter, sans-serif", marginTop: 1 }}>The Parenting Engine</div>
            </div>
          </div>

          {/* Child chip */}
          {child && (
            <div style={{ margin: "8px 16px 0", padding: "10px 14px", borderRadius: 14, background: "rgba(13, 148, 136, 0.08)", border: "1px solid rgba(13, 148, 136, 0.2)", display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--color-success)", boxShadow: "0 0 6px var(--color-success-glow)", flexShrink: 0 }} />
              <div>
                <div style={{ fontFamily: "Nunito, sans-serif", fontWeight: 700, fontSize: "0.85rem", color: "var(--color-primary)" }}>{child.name}</div>
                <div style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", fontFamily: "Inter, sans-serif" }}>{child.ageFormatted} · {child.gender}</div>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Nav */}
        <nav style={{ flex: 1 }}>
          <div style={{ fontSize: "0.65rem", color: "var(--color-text-muted)", fontFamily: "Inter, sans-serif", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 16px", marginBottom: 8 }}>MENU UTAMA</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} id={item.id} className={`nav-item ${isActive ? "active" : ""}`}>
                <Icon size={18} style={{ color: isActive ? "var(--color-primary)" : "var(--color-text-secondary)", flexShrink: 0 }} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Bottom */}
        <div style={{ marginTop: "auto", paddingTop: 16 }}>
          <div style={{ height: 1, background: "var(--color-border)", margin: "0 8px 16px" }} />
          <Link href="/settings" className={`nav-item ${pathname === "/settings" ? "active" : ""}`} id="nav-settings">
            <Settings size={18} style={{ color: pathname === "/settings" ? "var(--color-primary)" : "var(--color-text-secondary)" }} />
            <span>Pengaturan</span>
          </Link>
          <div style={{ padding: "8px 16px", fontSize: "0.65rem", color: "var(--color-text-muted)", fontFamily: "Inter, sans-serif" }}>ParenTech v0.1.0 🚀</div>
        </div>
      </aside>

      {/* ===== MOBILE HEADER ===== */}
      <div
        className="mobile-only"
        style={{
          position: "fixed", top: 0, left: 0, right: 0,
          padding: "12px 20px",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          zIndex: 1000,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid var(--color-border)",
          boxShadow: "0 1px 8px rgba(0,0,0,0.04)",
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Baby size={18} color="white" />
          </div>
          <span style={{ fontWeight: 900, fontFamily: "Nunito", fontSize: "1.1rem", color: "var(--color-text-primary)" }}>ParenTech</span>
        </div>

        {/* Hamburger Button */}
        <button
          id="btn-open-drawer"
          onClick={() => setDrawerOpen(true)}
          style={{
            background: "rgba(13,148,136,0.08)",
            border: "1px solid rgba(13,148,136,0.2)",
            borderRadius: 10,
            width: 38,
            height: 38,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "var(--color-primary)",
          }}
        >
          <Menu size={20} />
        </button>
      </div>

      {/* ===== MOBILE DRAWER OVERLAY ===== */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              style={{
                position: "fixed", inset: 0,
                background: "rgba(15, 23, 42, 0.4)",
                zIndex: 1100,
                backdropFilter: "blur(2px)",
              }}
            />

            {/* Drawer Panel */}
            <motion.div
              key="drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              style={{
                position: "fixed",
                top: 0, left: 0, bottom: 0,
                width: 280,
                background: "rgba(255,255,255,0.98)",
                backdropFilter: "blur(20px)",
                zIndex: 1200,
                display: "flex",
                flexDirection: "column",
                boxShadow: "4px 0 24px rgba(0,0,0,0.1)",
                overflowY: "auto",
              }}
            >
              {/* Drawer Header */}
              <div style={{ padding: "20px 20px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--color-border)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Baby size={20} color="white" />
                  </div>
                  <div>
                    <div style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1rem", color: "var(--color-text-primary)" }}>ParenTech</div>
                    <div style={{ fontSize: "0.65rem", color: "var(--color-text-muted)" }}>The Parenting Engine</div>
                  </div>
                </div>
                <button
                  id="btn-close-drawer"
                  onClick={() => setDrawerOpen(false)}
                  style={{
                    background: "rgba(148,163,184,0.1)",
                    border: "1px solid rgba(148,163,184,0.2)",
                    borderRadius: 8,
                    width: 34,
                    height: 34,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Child Chip in Drawer */}
              {child && (
                <div style={{ margin: "16px 20px 8px", padding: "12px 16px", borderRadius: 14, background: "rgba(13,148,136,0.06)", border: "1px solid rgba(13,148,136,0.15)", display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Baby size={18} color="white" />
                  </div>
                  <div>
                    <div style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "0.95rem", color: "var(--color-primary)" }}>{child.name}</div>
                    <div style={{ fontSize: "0.72rem", color: "var(--color-text-muted)" }}>{child.ageFormatted} · {child.gender}</div>
                  </div>
                </div>
              )}

              {/* Drawer Nav Items */}
              <nav style={{ flex: 1, padding: "12px 12px 0" }}>
                <div style={{ fontSize: "0.62rem", color: "var(--color-text-muted)", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 8px", marginBottom: 10 }}>MENU UTAMA</div>
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`nav-item ${isActive ? "active" : ""}`}
                      style={{ marginBottom: 4 }}
                    >
                      <Icon size={18} style={{ color: isActive ? "var(--color-primary)" : "var(--color-text-secondary)", flexShrink: 0 }} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Drawer Footer */}
              <div style={{ padding: "16px 12px", borderTop: "1px solid var(--color-border)", marginTop: "auto" }}>
                <Link
                  href="/settings"
                  className={`nav-item ${pathname === "/settings" ? "active" : ""}`}
                >
                  <Settings size={18} style={{ color: pathname === "/settings" ? "var(--color-primary)" : "var(--color-text-secondary)" }} />
                  <span>Pengaturan</span>
                </Link>
                <div style={{ padding: "8px 16px 0", fontSize: "0.62rem", color: "var(--color-text-muted)", fontFamily: "Inter" }}>ParenTech v0.1.0 🚀</div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== MOBILE BOTTOM NAV ===== */}
      <div className="bottom-nav">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`bottom-nav-item ${isActive ? "active" : ""}`}
            >
              <div style={{
                width: 42, height: 28,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 14,
                background: isActive ? "rgba(13,148,136,0.12)" : "transparent",
                transition: "background 0.2s",
              }}>
                <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
