"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Save, LogOut, User, Baby } from "lucide-react";

type Props = {
  parent: { name: string; email: string };
  child: { name: string; gender: string; birthdate: string; allergies: string | null } | null;
};

export default function SettingsClient({ parent, child }: Props) {
  const router = useRouter();
  
  const [parentName, setParentName] = useState(parent.name);
  const [childName, setChildName] = useState(child?.name || "");
  const [childGender, setChildGender] = useState(child?.gender || "male");
  const [childBirthdate, setChildBirthdate] = useState(child?.birthdate.split("T")[0] || "");
  const [childAllergies, setChildAllergies] = useState(child?.allergies || "");
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ parentName, childName, childGender, childBirthdate, childAllergies }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      setMessage({ text: "Pengaturan berhasil disimpan!", type: "success" });
      router.refresh();
    } catch (err: unknown) {
      setMessage({ text: err instanceof Error ? err.message : "Terjadi kesalahan", type: "error" });
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    // Hapus cache dashboard lokal agar data anak tidak terbaca sesi berikutnya
    // di perangkat yang sama.
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith("parentech_cache")) localStorage.removeItem(key);
    }
    // Navigate directly — server will delete cookie + redirect to /login in one trip
    window.location.href = "/api/auth/logout";
  }

  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontFamily: "Nunito", fontSize: "2rem", fontWeight: 900, marginBottom: 8, background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            ⚙️ Pengaturan
          </h1>
          <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.88rem", margin: 0 }}>
            Kelola profil Parent & Anak di sini.
          </p>
        </div>
        <button onClick={handleLogout} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--color-danger)", borderColor: "rgba(239,68,68,0.3)" }}>
          <LogOut size={16} /> Keluar
        </button>
      </motion.div>

      {message.text && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ padding: 14, borderRadius: 12, marginBottom: 24, textAlign: "center", fontSize: "0.9rem", fontWeight: 600, fontFamily: "Nunito", background: message.type === "success" ? "rgba(52,211,153,0.15)" : "rgba(239,68,68,0.15)", color: message.type === "success" ? "#34d399" : "#f87171", border: `1px solid ${message.type === "success" ? "rgba(52,211,153,0.3)" : "rgba(239,68,68,0.3)"}` }}>
          {message.text}
        </motion.div>
      )}

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div className="glass-card card-violet" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <User size={20} color="var(--color-primary)" />
            <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.1rem", margin: 0, color: "var(--color-primary)" }}>Profil Parent</h3>
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
            <div>
              <label style={{ display: "block", color: "var(--color-text-secondary)", fontSize: "0.8rem", fontWeight: 600, marginBottom: 6 }}>Nama Panggilan (Ayah/Bunda)</label>
              <input type="text" required className="input-field" value={parentName} onChange={(e) => setParentName(e.target.value)} />
            </div>
            <div>
              <label style={{ display: "block", color: "var(--color-text-secondary)", fontSize: "0.8rem", fontWeight: 600, marginBottom: 6 }}>Email (Tidak dapat diubah)</label>
              <input type="email" disabled className="input-field" value={parent.email} style={{ opacity: 0.6, cursor: "not-allowed" }} />
            </div>
          </div>
        </div>

        <div className="glass-card card-amber" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <Baby size={20} color="var(--color-accent)" />
            <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.1rem", margin: 0, color: "var(--color-accent)" }}>Profil Anak</h3>
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
            <div>
              <label style={{ display: "block", color: "var(--color-text-secondary)", fontSize: "0.8rem", fontWeight: 600, marginBottom: 6 }}>Nama Anak</label>
              <input type="text" required className="input-field" value={childName} onChange={(e) => setChildName(e.target.value)} placeholder="Contoh: Kashafa" />
            </div>
            <div>
              <label style={{ display: "block", color: "var(--color-text-secondary)", fontSize: "0.8rem", fontWeight: 600, marginBottom: 6 }}>Jenis Kelamin</label>
              <select required className="input-field" value={childGender} onChange={(e) => setChildGender(e.target.value)} style={{ appearance: "none" }}>
                <option value="male">Laki-laki</option>
                <option value="female">Perempuan</option>
              </select>
            </div>
            <div>
              <label style={{ display: "block", color: "var(--color-text-secondary)", fontSize: "0.8rem", fontWeight: 600, marginBottom: 6 }}>Tanggal Lahir</label>
              <input type="date" required className="input-field" value={childBirthdate} onChange={(e) => setChildBirthdate(e.target.value)} />
            </div>
            <div>
              <label style={{ display: "block", color: "var(--color-danger)", fontSize: "0.8rem", fontWeight: 700, marginBottom: 6 }}>Profil Alergi (Pisahkan dengan koma)</label>
              <input type="text" className="input-field" value={childAllergies} onChange={(e) => setChildAllergies(e.target.value)} placeholder="Contoh: Telur, Susu Sapi, Kacang" style={{ borderColor: childAllergies ? "rgba(239,68,68,0.4)" : "" }} />
              <p style={{ fontSize: "0.7rem", color: "var(--color-text-secondary)", marginTop: 4 }}>*AI akan otomatis memfilter resep yang mengandung bahan ini.</p>
            </div>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", justifyContent: "center", padding: "14px 20px", fontSize: "1rem" }}>
          <Save size={18} /> {loading ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </form>
    </div>
  );
}
