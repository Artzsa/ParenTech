"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Mail, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess(true);
      } else {
        setError(data.error || "Terjadi kesalahan");
      }
    } catch (err) {
      setError("Gagal menghubungi server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ 
      minHeight: "100vh", 
      display: "flex", 
      alignItems: "center", 
      justifyContent: "center", 
      background: "var(--color-bg)",
      padding: "20px"
    }}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
        style={{ width: "100%", maxWidth: "420px", padding: "40px" }}
      >
        <Link href="/login" style={{ 
          display: "inline-flex", 
          alignItems: "center", 
          gap: 8, 
          color: "var(--color-text-secondary)", 
          textDecoration: "none",
          fontSize: "0.9rem",
          marginBottom: "32px"
        }}>
          <ArrowLeft size={16} /> Kembali ke Login
        </Link>

        {!success ? (
          <>
            <h1 style={{ fontFamily: "Nunito", fontSize: "1.8rem", fontWeight: 900, marginBottom: "12px" }}>Lupa Password?</h1>
            <p style={{ color: "var(--color-text-secondary)", marginBottom: "32px", fontSize: "0.95rem", lineHeight: 1.6 }}>
              Jangan khawatir! Masukkan email Anda di bawah dan kami akan mengirimkan instruksi untuk mengatur ulang password Anda.
            </p>

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: "20px" }}>
              <div className="input-group">
                <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, fontSize: "0.85rem" }}>Email</label>
                <div style={{ position: "relative" }}>
                  <Mail size={18} style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input 
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="input-field"
                    style={{ paddingLeft: "48px" }}
                  />
                </div>
              </div>

              {error && <p style={{ color: "#ef4444", fontSize: "0.85rem", margin: 0 }}>{error}</p>}

              <button 
                type="submit" 
                disabled={loading}
                className="btn-primary"
                style={{ width: "100%", justifyContent: "center", marginTop: "10px" }}
              >
                {loading ? <Loader2 className="animate-spin" /> : "Kirim Instruksi Reset"}
              </button>
            </form>
          </>
        ) : (
          <div style={{ textAlign: "center" }}>
            <div style={{ 
              width: "64px", 
              height: "64px", 
              background: "rgba(13, 148, 136, 0.1)", 
              borderRadius: "50%", 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center", 
              margin: "0 auto 24px"
            }}>
              <CheckCircle2 size={32} color="var(--color-primary)" />
            </div>
            <h2 style={{ fontFamily: "Nunito", fontSize: "1.5rem", fontWeight: 800, marginBottom: "12px" }}>Cek Email Anda</h2>
            <p style={{ color: "var(--color-text-secondary)", marginBottom: "32px", fontSize: "0.95rem", lineHeight: 1.6 }}>
              Jika email tersebut terdaftar, kami telah mengirimkan link untuk mereset password Anda. Silakan cek kotak masuk atau folder spam Anda.
            </p>
            <Link href="/login" className="btn-primary" style={{ display: "inline-flex", width: "100%", justifyContent: "center" }}>
              Kembali ke Login
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
