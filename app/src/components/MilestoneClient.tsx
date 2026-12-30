"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertTriangle, Search, ChevronDown, ChevronUp } from "lucide-react";

type Milestone = {
  id: string;
  ageMonthMin: number;
  ageMonthMax: number;
  category: string;
  textSantai: string;
  description: string | null;
  isRedFlag: boolean;
  order: number;
};

type Props = {
  milestones: Milestone[];
  achievedMap: Record<string, boolean>;
  childId: string;
  ageMonths: number;
};

const CATEGORIES = [
  { key: "all", label: "Semua", emoji: "🌟" },
  { key: "motor_kasar", label: "Motor Kasar", emoji: "🏃" },
  { key: "motor_halus", label: "Motor Halus", emoji: "✋" },
  { key: "bahasa", label: "Bahasa", emoji: "💬" },
  { key: "sosial", label: "Sosial", emoji: "🤝" },
  { key: "kognitif", label: "Kognitif", emoji: "🧠" },
];

const AGE_RANGES = [
  { label: "0–3 bulan", min: 0, max: 3 },
  { label: "4–6 bulan", min: 4, max: 6 },
  { label: "7–9 bulan", min: 7, max: 9 },
  { label: "10–12 bulan", min: 10, max: 12 },
  { label: "13–18 bulan", min: 13, max: 18 },
  { label: "19–24 bulan", min: 19, max: 24 },
  { label: "25–30 bulan", min: 25, max: 30 },
  { label: "31–36 bulan", min: 31, max: 36 },
  { label: "3–4 tahun", min: 37, max: 48 },
  { label: "4–5 tahun", min: 49, max: 60 },
];

function getRangeLabel(m: Milestone): string {
  const exact = AGE_RANGES.find((r) => m.ageMonthMin >= r.min && m.ageMonthMax <= r.max);
  if (exact) return exact.label;
  const byMin = AGE_RANGES.find((r) => m.ageMonthMin >= r.min && m.ageMonthMin <= r.max);
  if (byMin) return byMin.label;
  return `${m.ageMonthMin}–${m.ageMonthMax} bulan`;
}

function getCategoryClass(cat: string) {
  const map: Record<string, string> = {
    motor_kasar: "bg-cat-motor-kasar cat-motor-kasar",
    motor_halus: "bg-cat-motor-halus cat-motor-halus",
    bahasa: "bg-cat-bahasa cat-bahasa",
    sosial: "bg-cat-sosial cat-sosial",
    kognitif: "bg-cat-kognitif cat-kognitif",
  };
  return map[cat] ?? "";
}

export default function MilestoneClient({ milestones, achievedMap, childId, ageMonths }: Props) {
  const [achieved, setAchieved] = useState<Record<string, boolean>>(achievedMap);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [expandedRange, setExpandedRange] = useState<string | null>(() => {
    // Auto-expand the current age range
    const current = AGE_RANGES.find((r) => ageMonths >= r.min && ageMonths <= r.max);
    return current?.label ?? AGE_RANGES[0].label;
  });
  const [showConfetti, setShowConfetti] = useState(false);

  const filteredMilestones = useMemo(() => {
    return milestones.filter((m) => {
      const catMatch = activeCategory === "all" || m.category === activeCategory;
      const searchMatch = search === "" || m.textSantai.toLowerCase().includes(search.toLowerCase());
      return catMatch && searchMatch;
    });
  }, [milestones, activeCategory, search]);

  const grouped = useMemo(() => {
    const groups: Record<string, Milestone[]> = {};
    for (const m of filteredMilestones) {
      const label = getRangeLabel(m);
      if (!groups[label]) groups[label] = [];
      groups[label].push(m);
    }
    return groups;
  }, [filteredMilestones]);

  const rangeLabels = [
    ...AGE_RANGES.map((r) => r.label).filter((l) => grouped[l]),
    ...Object.keys(grouped).filter((l) => !AGE_RANGES.some((r) => r.label === l)),
  ];

  const totalAchieved = milestones.filter((m) => achieved[m.id]).length;
  const progressPct = milestones.length > 0 ? Math.round((totalAchieved / milestones.length) * 100) : 0;

  async function toggleMilestone(milestoneId: string) {
    const newValue = !achieved[milestoneId];
    setAchieved((prev) => ({ ...prev, [milestoneId]: newValue }));

    if (newValue) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2500);
    }

    await fetch("/api/milestone", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ childId, milestoneId, achieved: newValue }),
    });
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", position: "relative" }}>
      {/* Confetti overlay */}
      <AnimatePresence>
        {showConfetti && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed", inset: 0, pointerEvents: "none",
              display: "flex", alignItems: "center", justifyContent: "center",
              zIndex: 9999, fontSize: "4rem",
            }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 0.5 }}
              style={{ textAlign: "center" }}
            >
              <div>🎉</div>
              <div style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.5rem", color: "#a78bfa", marginTop: 8 }}>
                Milestone Tercapai!
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "Nunito", fontSize: "2rem", fontWeight: 900, margin: "0 0 6px", color: "var(--color-text-primary)" }}>
          🎯 Milestone Engine
        </h1>
        <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.88rem", margin: 0 }}>
          Pantau setiap pencapaian tumbuh kembang anak — checklist interaktif berdasarkan CDC.
        </p>
      </motion.div>

      {/* Progress Overview */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.1 } }} className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.1rem", marginBottom: 4, color: "var(--color-text-primary)" }}>
              Progress Keseluruhan
            </div>
            <div style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.82rem" }}>
              {totalAchieved} dari {milestones.length} milestone dicapai
            </div>
          </div>
          <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: "2.5rem", color: "var(--color-primary)" }}>
            {progressPct}%
          </div>
        </div>
        <div className="progress-bar" style={{ height: 12 }}>
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
          {CATEGORIES.slice(1).map((cat) => {
            const catMilestones = milestones.filter((m) => m.category === cat.key);
            const catAchieved = catMilestones.filter((m) => achieved[m.id]).length;
            const catPct = catMilestones.length > 0 ? Math.round((catAchieved / catMilestones.length) * 100) : 0;
            return (
              <div key={cat.key} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 99, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <span style={{ fontSize: 12 }}>{cat.emoji}</span>
                <span style={{ fontFamily: "Inter", fontSize: "0.72rem", color: "#8896b3" }}>{cat.label}: {catPct}%</span>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.15 } }} style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#8896b3" }} />
          <input
            className="input-field"
            placeholder="Cari milestone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 36, borderRadius: 99 }}
          />
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              style={{
                padding: "7px 14px",
                borderRadius: 99,
                border: `1px solid ${activeCategory === cat.key ? "var(--color-primary)" : "rgba(148,163,184,0.25)"}`,
                background: activeCategory === cat.key ? "rgba(13,148,136,0.1)" : "rgba(148,163,184,0.05)",
                color: activeCategory === cat.key ? "var(--color-primary)" : "var(--color-text-secondary)",
                fontFamily: "Nunito",
                fontWeight: 700,
                fontSize: "0.78rem",
                cursor: "pointer",
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <span>{cat.emoji}</span> {cat.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Empty states: bedakan "database belum di-seed" vs "filter tidak cocok" */}
      {milestones.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card" style={{ padding: 32, textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎯</div>
          <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.1rem", marginBottom: 8 }}>Data milestone belum tersedia</h3>
          <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.88rem", lineHeight: 1.6, margin: "0 auto 16px", maxWidth: 480 }}>
            Tabel <code>Milestone</code> di database yang sedang dipakai masih kosong. Jalankan seed sekali dari folder <code>app/</code>:
          </p>
          <code style={{ display: "inline-block", padding: "8px 16px", borderRadius: 8, background: "rgba(13,148,136,0.1)", fontFamily: "monospace", fontSize: "0.85rem" }}>
            npm run db:push && npm run db:seed
          </code>
          <p style={{ color: "var(--color-text-muted)", fontFamily: "Inter", fontSize: "0.75rem", marginTop: 12 }}>
            Pastikan <code>DATABASE_URL</code> di <code>.env</code> menunjuk ke database yang sama dengan yang dipakai aplikasi.
          </p>
        </motion.div>
      ) : filteredMilestones.length === 0 ? (
        <div className="glass-card" style={{ padding: 24, textAlign: "center", color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.88rem" }}>
          Tidak ada milestone yang cocok dengan kategori/pencarian saat ini.
        </div>
      ) : null}

      {/* Age range groups */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {rangeLabels.map((label) => {
          const range = AGE_RANGES.find((r) => r.label === label);
          const items = grouped[label];
          if (!items) return null;
          const isExpanded = expandedRange === label;
          const isCurrentAge = range ? ageMonths >= range.min && ageMonths <= range.max : false;
          const rangeAchieved = items.filter((m) => achieved[m.id]).length;
          const redFlagCount = items.filter((m) => m.isRedFlag && !achieved[m.id] && m.ageMonthMax < ageMonths).length;

          return (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`glass-card ${isCurrentAge ? "card-violet" : ""}`}
              style={{ overflow: "hidden" }}
            >
              {/* Range header — clickable */}
              <button
                onClick={() => setExpandedRange(isExpanded ? null : label)}
                style={{
                  width: "100%",
                  padding: "16px 20px",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  {isCurrentAge && (
                    <span className="badge badge-violet" style={{ fontSize: "0.65rem" }}>📍 Usia Sekarang</span>
                  )}
                  {redFlagCount > 0 && (
                    <span className="badge badge-red" style={{ fontSize: "0.65rem" }}>🚩 {redFlagCount} red flag</span>
                  )}
                  <span style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "0.95rem", color: isCurrentAge ? "var(--color-primary)" : "var(--color-text-primary)" }}>
                    {label}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontFamily: "Inter", fontSize: "0.78rem", color: "var(--color-text-secondary)" }}>
                    {rangeAchieved}/{items.length}
                  </span>
                  <div style={{ width: 60, height: 6, borderRadius: 99, background: "rgba(148,163,184,0.2)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${items.length > 0 ? (rangeAchieved / items.length) * 100 : 0}%`, background: "var(--gradient-primary)", borderRadius: 99, transition: "width 0.5s ease" }} />
                  </div>
                  {isExpanded ? <ChevronUp size={16} color="var(--color-text-muted)" /> : <ChevronDown size={16} color="var(--color-text-muted)" />}
                </div>
              </button>

              {/* Milestone items */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    style={{ overflow: "hidden", borderTop: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    <div style={{ padding: "12px 20px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
                      {items.map((ms) => {
                        const isAchieved = !!achieved[ms.id];
                        const isOverdue = ms.isRedFlag && !isAchieved && ms.ageMonthMax < ageMonths;
                        return (
                          <motion.div
                            key={ms.id}
                            layout
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 14,
                              padding: "14px 16px",
                              borderRadius: 14,
                              background: isAchieved
                                ? "rgba(16,185,129,0.08)"
                                : isOverdue
                                ? "rgba(239,68,68,0.07)"
                                : "rgba(148,163,184,0.05)",
                              border: `1px solid ${isAchieved ? "rgba(16,185,129,0.2)" : isOverdue ? "rgba(239,68,68,0.2)" : "rgba(148,163,184,0.15)"}`,
                              transition: "all 0.25s ease",
                              cursor: "pointer",
                            }}
                            onClick={() => toggleMilestone(ms.id)}
                          >
                            {/* Checkbox */}
                            <div
                              style={{
                                width: 24,
                                height: 24,
                                borderRadius: 7,
                                border: `2px solid ${isAchieved ? "transparent" : isOverdue ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.2)"}`,
                                background: isAchieved ? "linear-gradient(135deg, #7c3aed, #4f46e5)" : "transparent",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                                transition: "all 0.2s ease",
                                marginTop: 1,
                              }}
                            >
                              {isAchieved && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400 }}>
                                  <CheckCircle size={14} color="white" fill="white" />
                                </motion.div>
                              )}
                              {isOverdue && !isAchieved && <AlertTriangle size={13} color="#f87171" />}
                            </div>

                            {/* Content */}
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                                <span
                                  style={{
                                    fontFamily: "Nunito",
                                    fontWeight: 700,
                                    fontSize: "0.88rem",
                                    color: isAchieved ? "var(--color-success)" : isOverdue ? "var(--color-danger)" : "var(--color-text-primary)",
                                    textDecoration: isAchieved ? "line-through" : "none",
                                    opacity: isAchieved ? 0.8 : 1,
                                  }}
                                >
                                  {ms.textSantai}
                                </span>
                                <span className={`badge ${getCategoryClass(ms.category)}`} style={{ fontSize: "0.65rem", border: "1px solid" }}>
                                  {ms.category.replace("_", " ")}
                                </span>
                                {ms.isRedFlag && <span className="badge badge-red" style={{ fontSize: "0.62rem" }}>🚩 Penting</span>}
                              </div>
                              {ms.description && !isAchieved && (
                                <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.78rem", margin: 0, lineHeight: 1.55 }}>
                                  💡 {ms.description}
                                </p>
                              )}
                              {isOverdue && (
                                <p style={{ color: "#f87171", fontFamily: "Inter", fontSize: "0.75rem", margin: "4px 0 0", lineHeight: 1.5 }}>
                                  ⚠️ Milestone ini sudah melewati usia idealnya. Coba stimulasi sesuai tips di atas, kalau belum muncul dalam 1 bulan, konsultasi ke dokter ya, Bang.
                                </p>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
