"use client";

import { useState, useEffect } from "react";
import { motion, Variants } from "framer-motion";
import {
  Baby,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Gamepad2,
  ArrowRight,
  Flame,
  Star,
  Syringe,
} from "lucide-react";
import Link from "next/link";

type DashboardData = {
  child: {
    id: string;
    name: string;
    gender: string;
    birthdate: string;
  };
  ageMonths: number;
  ageFormatted: string;
  totalMilestones: number;
  achievedCount: number;
  progressPct: number;
  redFlags: { id: string; textSantai: string; category: string }[];
  latestGrowth: {
    weight: number;
    height: number;
    status: string | null;
    measuredAt: string;
  } | null;
  upcomingMilestones: {
    id: string;
    textSantai: string;
    category: string;
    isRedFlag: boolean;
  }[];
  immunization: {
    achievedCount: number;
    totalCount: number;
  };
  recommendedRecipe: {
    id: string;
    title: string;
    category: string;
    prepTime: number | null;
  } | null;
} | null;

const categoryEmoji: Record<string, string> = {
  motor_kasar: "🏃",
  motor_halus: "✋",
  bahasa: "💬",
  sosial: "🤝",
  kognitif: "🧠",
};

const categoryLabel: Record<string, string> = {
  motor_kasar: "Motor Kasar",
  motor_halus: "Motor Halus",
  bahasa: "Bahasa",
  sosial: "Sosial",
  kognitif: "Kognitif",
};

const todayPlayIdeas = [
  {
    title: "Tebak Warna Kendaraan",
    desc: "Di jalan, minta dia tebak warna mobil yang lewat. Seru + stimulasi kognitif!",
    icon: "🚗",
    cat: "kognitif",
    duration: "5 menit",
  },
  {
    title: "Baca Buku Bareng",
    desc: "Tunjuk gambar dan minta dia sebut nama bendanya. Vocabulary naik pesat!",
    icon: "📚",
    cat: "bahasa",
    duration: "10 menit",
  },
  {
    title: "Susun Balok Menara",
    desc: "Tantang dia bikin menara setinggi mungkin. Fine motor + konsentrasi!",
    icon: "🏗️",
    cat: "motor_halus",
    duration: "15 menit",
  },
];

const randomPlayIdea = todayPlayIdeas[0]; // Fix hydration mismatch

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function DashboardClient({ data: initialData }: { data: DashboardData }) {
  // Fallback cache dibaca sekali saat initialisasi state (bukan di effect)
  // agar tidak memicu cascading render.
  const [data] = useState<DashboardData>(() => {
    if (initialData) return initialData;
    if (typeof window === "undefined") return null;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith("parentech_cache")) {
          const cache = localStorage.getItem(key);
          if (cache) return JSON.parse(cache) as DashboardData;
        }
      }
    } catch {
      return null;
    }
    return null;
  });
  const [isOffline, setIsOffline] = useState(() => !initialData);

  useEffect(() => {
    // Save to cache for offline mode — key per-anak agar cache tidak tertukar
    // antar-anak/akun di perangkat yang sama.
    if (initialData?.child?.id) {
      localStorage.setItem(`parentech_cache:${initialData.child.id}`, JSON.stringify(initialData));
    }
    
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [initialData]);

  if (!data) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "80vh",
          gap: 20,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 64 }} className="animate-float">
          👶
        </div>
        <h2
          style={{
            fontFamily: "Nunito",
            fontSize: "1.8rem",
            fontWeight: 800,
            color: "var(--color-text-primary)",
          }}
        >
          Belum ada data anak
        </h2>
        <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.95rem" }}>
          Database belum di-seed. Jalankan{" "}
          <code
            style={{
              background: "var(--color-primary-glow)",
              padding: "2px 8px",
              borderRadius: 6,
              color: "var(--color-primary)",
            }}
          >
            npm run db:push && npm run db:seed
          </code>
        </p>
      </div>
    );
  }

  const { child, ageFormatted, achievedCount, totalMilestones, progressPct, redFlags, latestGrowth, upcomingMilestones, immunization, recommendedRecipe } = data;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{ position: "relative", maxWidth: 1100, margin: "0 auto" }}
    >
      {isOffline && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ 
            background: "rgba(245,158,11,0.2)", 
            border: "1px solid rgba(245,158,11,0.3)", 
            padding: "8px 16px", 
            borderRadius: 12, 
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            gap: 10,
            color: "#fbbf24",
            fontSize: "0.85rem",
            fontFamily: "Nunito",
            fontWeight: 700
          }}
        >
          <span>📶</span>
          Kamu sedang Offline. Menampilkan data terakhir yang tersimpan.
        </motion.div>
      )}
      {/* === HERO HEADER === */}
      <motion.div variants={cardVariants} style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", fontFamily: "Inter", fontWeight: 500 }}>
                Selamat datang kembali, Bang Diar 👋
              </span>
            </div>
            <h1
              style={{
                fontFamily: "Nunito",
                fontSize: "2.2rem",
                fontWeight: 900,
                margin: 0,
                color: "var(--color-text-primary)",
              }}
            >
              Dashboard {child.name}
            </h1>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
              <Baby size={16} color="var(--color-primary)" />
              <span style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.9rem" }}>
                {ageFormatted} · {child.gender === "male" ? "Laki-laki 💙" : "Perempuan 💗"}
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 18px",
              borderRadius: 99,
              background: "rgba(245, 158, 11, 0.12)",
              border: "1px solid rgba(245, 158, 11, 0.25)",
            }}
          >
            <Flame size={16} color="#fbbf24" />
            <span
              style={{
                fontFamily: "Nunito",
                fontWeight: 700,
                fontSize: "0.85rem",
                color: "#fbbf24",
              }}
            >
              Mode Active Parent
            </span>
          </div>
        </div>
      </motion.div>

      {/* === QUICK STATS === */}
      <motion.div
        variants={cardVariants}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
          marginBottom: 28,
        }}
      >
        {/* Milestone Progress */}
        <div className="glass-card card-violet" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.78rem", margin: 0 }}>
                Milestone Dicapai
              </p>
              <h2 style={{ fontFamily: "Nunito", fontSize: "2rem", fontWeight: 900, margin: "4px 0 0", color: "var(--color-primary)" }}>
                {achievedCount}
                <span style={{ fontSize: "1rem", color: "var(--color-text-secondary)", fontWeight: 500 }}>
                  /{totalMilestones}
                </span>
              </h2>
            </div>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: "rgba(13,148,136,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Target size={22} color="var(--color-primary)" />
            </div>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <p style={{ color: "var(--color-text-secondary)", fontSize: "0.75rem", marginTop: 8, fontFamily: "Inter" }}>
            {progressPct}% milestone bulan ini tercapai
          </p>
        </div>

        {/* Growth Status */}
        <div className="glass-card" style={{ padding: 24, background: "rgba(16, 185, 129, 0.05)", border: "1px solid rgba(16, 185, 129, 0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div>
              <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.78rem", margin: 0 }}>
                Status Gizi
              </p>
              {latestGrowth ? (
                <>
                  <h2 style={{ fontFamily: "Nunito", fontSize: "1.5rem", fontWeight: 900, margin: "4px 0 0", color: "#34d399" }}>
                    {latestGrowth.status === "normal" ? "Normal ✅" :
                      latestGrowth.status === "stunting" ? "Stunting ⚠️" :
                      latestGrowth.status === "underweight" ? "Underweight ⚠️" :
                      latestGrowth.status ?? "Belum ukur"}
                  </h2>
                  <p style={{ color: "var(--color-text-secondary)", fontSize: "0.75rem", margin: "4px 0 0", fontFamily: "Inter" }}>
                    {latestGrowth.weight} kg · {latestGrowth.height} cm
                  </p>
                </>
              ) : (
                <h2 style={{ fontFamily: "Nunito", fontSize: "1.1rem", fontWeight: 700, margin: "4px 0 0", color: "var(--color-text-secondary)" }}>
                  Belum ada data
                </h2>
              )}
            </div>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: "rgba(16,185,129,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TrendingUp size={22} color="#34d399" />
            </div>
          </div>
          <Link
            href="/growth"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontSize: "0.75rem",
              color: "#34d399",
              textDecoration: "none",
              fontFamily: "Nunito",
              fontWeight: 700,
            }}
          >
            {latestGrowth ? "Lihat detail" : "Input sekarang"} <ArrowRight size={12} />
          </Link>
        </div>

        {/* Red Flags */}
        <div className={`glass-card ${redFlags.length > 0 ? "card-red" : "card-mint"}`} style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div>
              <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.78rem", margin: 0 }}>
                Red Flag Alert
              </p>
              <h2
                style={{
                  fontFamily: "Nunito",
                  fontSize: "2rem",
                  fontWeight: 900,
                  margin: "4px 0 0",
                  color: redFlags.length > 0 ? "#f87171" : "#34d399",
                }}
              >
                {redFlags.length}
              </h2>
              <p style={{ color: "var(--color-text-secondary)", fontSize: "0.75rem", margin: "4px 0 0", fontFamily: "Inter" }}>
                {redFlags.length === 0 ? "Semua aman 🎉" : "perlu perhatian"}
              </p>
            </div>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: redFlags.length > 0 ? "rgba(239,68,68,0.2)" : "rgba(16,185,129,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {redFlags.length > 0 ? (
                <AlertTriangle size={22} color="#f87171" />
              ) : (
                <CheckCircle size={22} color="#34d399" />
              )}
            </div>
          </div>
        </div>
        
        {/* Immunization Status */}
        <div className="glass-card" style={{ padding: 24, background: "rgba(167, 139, 250, 0.05)", border: "1px solid rgba(167, 139, 250, 0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div>
              <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.78rem", margin: 0 }}>
                Imunisasi Wajib
              </p>
              <h2 style={{ fontFamily: "Nunito", fontSize: "2rem", fontWeight: 900, margin: "4px 0 0", color: "var(--color-primary)" }}>
                {immunization.achievedCount}
                <span style={{ fontSize: "1rem", color: "var(--color-text-secondary)", fontWeight: 500 }}>
                  /{immunization.totalCount}
                </span>
              </h2>
              <p style={{ color: "var(--color-text-secondary)", fontSize: "0.75rem", margin: "4px 0 0", fontFamily: "Inter" }}>
                {immunization.achievedCount === immunization.totalCount ? "Lengkap! 🛡️" : "Perlu dilengkapi"}
              </p>
            </div>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: "rgba(13,148,136,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Syringe size={22} color="var(--color-primary)" />
            </div>
          </div>
          <Link
            href="/immunization"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontSize: "0.75rem",
              color: "var(--color-primary)",
              textDecoration: "none",
              fontFamily: "Nunito",
              fontWeight: 700,
            }}
          >
            Buka tracker <ArrowRight size={12} />
          </Link>
        </div>

        {/* Meal Recommendation */}
        <div className="glass-card card-amber" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: "rgba(245,158,11,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                flexShrink: 0,
              }}
            >
              🍲
            </div>
            <div>
              <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.78rem", margin: "0 0 4px" }}>
                Ide Masakan Hari Ini
              </p>
              {recommendedRecipe ? (
                <>
                  <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "0.95rem", margin: "0 0 4px", color: "#fbbf24" }}>
                    {recommendedRecipe.title}
                  </h3>
                  <p style={{ color: "var(--color-text-secondary)", fontSize: "0.78rem", margin: 0, fontFamily: "Inter", lineHeight: 1.5 }}>
                    Cocok untuk makan {recommendedRecipe.category} si kecil.
                  </p>
                  <Link href="/recipes" style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 8, fontSize: "0.75rem", color: "#fbbf24", textDecoration: "none", fontWeight: 700 }}>
                    Lihat Resep <ArrowRight size={12} />
                  </Link>
                </>
              ) : (
                <p style={{ color: "var(--color-text-secondary)", fontSize: "0.78rem", margin: 0 }}>Belum ada rekomendasi.</p>
              )}
            </div>
          </div>
        </div>

        {/* Today's Play */}
        <div className="glass-card card-amber" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: "rgba(245,158,11,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                flexShrink: 0,
              }}
            >
              {randomPlayIdea.icon}
            </div>
            <div>
              <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.78rem", margin: "0 0 4px" }}>
                Ide Main Hari Ini
              </p>
              <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "0.95rem", margin: "0 0 4px", color: "#fbbf24" }}>
                {randomPlayIdea.title}
              </h3>
              <p style={{ color: "var(--color-text-secondary)", fontSize: "0.78rem", margin: 0, fontFamily: "Inter", lineHeight: 1.5 }}>
                {randomPlayIdea.desc}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* === BOTTOM ROW === */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

        {/* Upcoming Milestones */}
        <motion.div variants={cardVariants} className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1rem", margin: 0 }}>
              🎯 Milestone Bulan Ini
            </h3>
            <Link
              href="/milestone"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: "0.78rem",
                color: "var(--color-primary)",
                textDecoration: "none",
                fontFamily: "Nunito",
                fontWeight: 700,
              }}
            >
              Semua <ArrowRight size={12} />
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {upcomingMilestones.length === 0 ? (
              <div style={{ textAlign: "center", padding: 20 }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
                <p style={{ color: "#34d399", fontFamily: "Nunito", fontWeight: 700, fontSize: "0.9rem" }}>
                  Semua milestone tercapai!
                </p>
              </div>
            ) : (
              upcomingMilestones.map((ms) => (
                <div
                  key={ms.id}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 12,
                    padding: "12px 14px",
                    borderRadius: 14,
                    background: "rgba(148,163,184,0.05)",
                    border: `1px solid ${ms.isRedFlag ? "rgba(239,68,68,0.2)" : "rgba(148,163,184,0.2)"}`,
                  }}
                >
                  <span style={{ fontSize: 18, flexShrink: 0 }}>
                    {categoryEmoji[ms.category]}
                  </span>
                  <div>
                    <div style={{ fontFamily: "Nunito", fontWeight: 700, fontSize: "0.85rem", color: "var(--color-text-primary)", marginBottom: 2 }}>
                      {ms.textSantai}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span
                        className={`badge ${ms.isRedFlag ? "badge-red" : "badge-violet"}`}
                        style={{ fontSize: "0.65rem" }}
                      >
                        {ms.isRedFlag && "🚩 "}{categoryLabel[ms.category]}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Red Flags Detail */}
        <motion.div variants={cardVariants} className="glass-card" style={{ padding: 24, background: "rgba(239, 68, 68, 0.03)", border: "1px solid rgba(239, 68, 68, 0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1rem", margin: 0 }}>
              🚩 Red Flag Monitor
            </h3>
            <span className="badge badge-red" style={{ fontSize: "0.65rem" }}>
              {redFlags.length} item
            </span>
          </div>

          {redFlags.length === 0 ? (
            <div style={{ textAlign: "center", padding: 24 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }} className="animate-float">
                🎊
              </div>
              <p style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.05rem", color: "#34d399", marginBottom: 6 }}>
                Semua aman, Bang!
              </p>
              <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.82rem", lineHeight: 1.6 }}>
                Tidak ada milestone kritis yang terlewat. Kashafa tumbuh dengan baik!
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {redFlags.map((rf) => (
                <div
                  key={rf.id}
                  style={{
                    padding: "12px 14px",
                    borderRadius: 14,
                    background: "rgba(239,68,68,0.08)",
                    border: "1px solid rgba(239,68,68,0.2)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <AlertTriangle size={13} color="#f87171" />
                    <span style={{ fontFamily: "Nunito", fontWeight: 700, fontSize: "0.82rem", color: "#f87171" }}>
                      Perlu Perhatian
                    </span>
                  </div>
                  <p style={{ fontFamily: "Inter", fontSize: "0.82rem", color: "var(--color-text-primary)", margin: 0, lineHeight: 1.5 }}>
                    {rf.textSantai}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: 16 }}>
            <Link href="/milestone" className="btn-primary" style={{ width: "100%", justifyContent: "center", fontSize: "0.85rem" }}>
              <Star size={14} />
              Buka Milestone Engine
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Quick access Play Generator */}
      <motion.div variants={cardVariants} style={{ marginTop: 20 }}>
        <div
          className="glass-card"
          style={{
            padding: "20px 24px",
            background: "rgba(13, 148, 136, 0.03)",
            border: "1px solid rgba(13, 148, 136, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontSize: 32, width: 56, height: 56, background: "rgba(13, 148, 136, 0.1)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center" }} className="animate-float">🎮</div>
            <div>
              <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.05rem", margin: "0 0 4px" }}>
                Play Generator siap dipakai!
              </h3>
              <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.82rem", margin: 0 }}>
                Generate ide stimulasi harian yang disesuaikan kondisi Abang sekarang
              </p>
            </div>
          </div>
          <Link href="/play" className="btn-primary" id="btn-open-play-generator">
            <Gamepad2 size={16} />
            Generate Sekarang
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
