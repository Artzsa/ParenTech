"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, CheckCircle2, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function ResetPassword() {
  const params = useParams();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const token = params.token as string;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password minimal 6 karakter");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password tidak cocok");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => router.push("/login"), 3000);
      } else {
        setError(data.error || "Gagal reset password");
      }
    } catch (err) {
      setError("Terjadi kesalahan koneksi");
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
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card"
        style={{ width: "100%", maxWidth: "420px", padding: "40px" }}
      >
        {!success ? (
          <>
            <h1 style={{ fontFamily: "Nunito", fontSize: "1.8rem", fontWeight: 900, marginBottom: "12px" }}>Reset Password</h1>
            <p style={{ color: "var(--color-text-secondary)", marginBottom: "32px", fontSize: "0.95rem" }}>
              Silakan masukkan password baru Anda untuk mengamankan akun kembali.
            </p>

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: "20px" }}>
              <div className="input-group">
                <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, fontSize: "0.85rem" }}>Password Baru</label>
                <div style={{ position: "relative" }}>
                  <Lock size={18} style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input 
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field"
                    style={{ paddingLeft: "48px", paddingRight: "48px" }}
                    placeholder="••••••••"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="input-group">
                <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, fontSize: "0.85rem" }}>Konfirmasi Password Baru</label>
                <div style={{ position: "relative" }}>
                  <Lock size={18} style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input 
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input-field"
                    style={{ paddingLeft: "48px" }}
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {error && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#ef4444", fontSize: "0.85rem" }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="btn-primary"
                style={{ width: "100%", justifyContent: "center", marginTop: "10px" }}
              >
                {loading ? <Loader2 className="animate-spin" /> : "Ganti Password"}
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
            <h2 style={{ fontFamily: "Nunito", fontSize: "1.5rem", fontWeight: 800, marginBottom: "12px" }}>Password Berhasil Diganti!</h2>
            <p style={{ color: "var(--color-text-secondary)", marginBottom: "32px", fontSize: "0.95rem" }}>
              Password Anda telah diperbarui. Mengalihkan Anda ke halaman login...
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
