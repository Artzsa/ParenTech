"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Akun dibuat tapi belum login: arahkan ke verifikasi OTP email.
      router.push(`/verify-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}`);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ width: "100%", maxWidth: 400, padding: 32 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }} className="animate-float">👶</div>
          <h1 style={{ fontFamily: "Nunito", fontSize: "1.8rem", fontWeight: 900, margin: 0, background: "linear-gradient(135deg, #f0f4ff, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Daftar ParenTech
          </h1>
          <p style={{ color: "#475569", fontSize: "0.85rem", marginTop: 4 }}>Bikin akun untuk mulai tracking</p>
        </div>

        {error && (
          <div style={{ padding: 12, borderRadius: 8, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", fontSize: "0.85rem", marginBottom: 16, textAlign: "center" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ display: "block", color: "#334155", fontSize: "0.8rem", fontWeight: 700, marginBottom: 6 }}>Nama Panggilan (Ayah/Bunda)</label>
            <input type="text" required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label style={{ display: "block", color: "#334155", fontSize: "0.8rem", fontWeight: 700, marginBottom: 6 }}>Email</label>
            <input type="email" required className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label style={{ display: "block", color: "#334155", fontSize: "0.8rem", fontWeight: 700, marginBottom: 6 }}>Password</label>
            <input type="password" required className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          
          <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: 8 }}>
            {loading ? "Loading..." : "Daftar Sekarang"}
          </button>
        </form>

        <p style={{ textAlign: "center", color: "#8896b3", fontSize: "0.85rem", marginTop: 24 }}>
          Sudah punya akun? <Link href="/login" style={{ color: "#a78bfa", textDecoration: "none", fontWeight: 700 }}>Login di sini</Link>
        </p>
      </motion.div>
    </div>
  );
}
