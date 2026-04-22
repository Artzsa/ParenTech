"use client";

import { useState, useEffect, Suspense } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Loader2, ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!email) {
      router.push("/register");
    }
  }, [email, router]);

  const handleChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    if (element.nextSibling && element.value !== "") {
      (element.nextSibling as HTMLInputElement).focus();
    }
  };

  async function handleVerify() {
    const code = otp.join("");
    if (code.length < 6) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: code }),
      });
      const data = await res.json();

      if (data.success) {
        router.push("/settings");
      } else {
        setError(data.error || "Gagal verifikasi");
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
        style={{ width: "100%", maxWidth: "420px", padding: "40px", textAlign: "center" }}
      >
        <div style={{ 
          width: "64px", 
          height: "64px", 
          background: "rgba(13, 148, 136, 0.1)", 
          borderRadius: "20px", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center", 
          margin: "0 auto 24px"
        }}>
          <ShieldCheck size={32} color="var(--color-primary)" />
        </div>

        <h1 style={{ fontFamily: "Nunito", fontSize: "1.8rem", fontWeight: 900, marginBottom: "12px" }}>Verifikasi Email</h1>
        <p style={{ color: "var(--color-text-secondary)", marginBottom: "32px", fontSize: "0.95rem", lineHeight: 1.6 }}>
          Kami telah mengirimkan 6 digit kode OTP ke <br/><strong>{email}</strong>
        </p>

        <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginBottom: "32px" }}>
          {otp.map((data, index) => (
            <input
              key={index}
              type="text"
              maxLength={1}
              value={data}
              autoFocus={index === 0}
              onChange={e => handleChange(e.target, index)}
              onFocus={e => e.target.select()}
              style={{
                width: "48px",
                height: "56px",
                textAlign: "center",
                fontSize: "1.5rem",
                fontWeight: 900,
                borderRadius: "12px",
                border: "2px solid rgba(255,255,255,0.05)",
                background: "rgba(255,255,255,0.02)",
                color: "var(--color-text-primary)",
                outline: "none",
                transition: "all 0.2s"
              }}
              onKeyUp={(e) => {
                if (e.key === "Backspace" && !otp[index] && index > 0) {
                  (e.currentTarget.previousSibling as HTMLInputElement).focus();
                }
              }}
            />
          ))}
        </div>

        {error && <p style={{ color: "#ef4444", fontSize: "0.85rem", marginBottom: "20px" }}>{error}</p>}

        <button 
          onClick={handleVerify}
          disabled={loading || otp.join("").length < 6}
          className="btn-primary"
          style={{ width: "100%", justifyContent: "center", marginBottom: "20px" }}
        >
          {loading ? <Loader2 className="animate-spin" /> : "Verifikasi Akun"}
        </button>

        <p style={{ fontSize: "0.85rem", color: "var(--color-text-secondary)" }}>
          Tidak menerima kode? <Link href="/register" style={{ color: "var(--color-primary)", textDecoration: "none", fontWeight: 600 }}>Coba daftar ulang</Link>
        </p>
      </motion.div>
    </div>
  );
}

export default function VerifyEmail() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
