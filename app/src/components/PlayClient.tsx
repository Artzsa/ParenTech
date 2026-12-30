"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Clock, Star, Sparkles, RefreshCw, Heart } from "lucide-react";

type PlayLog = {
  id: string;
  title: string;
  desc: string;
  benefit: string | null;
  location: string;
  duration: number;
  category: string;
  isFav: boolean;
  createdAt: string;
};

type PlayIdea = {
  title: string;
  desc: string;
  category: string;
  benefit?: string;
};

type Props = {
  childId: string;
  childName: string;
  ageMonths: number;
  playLogs: PlayLog[];
};

const LOCATIONS = [
  { key: "rumah", label: "Di Rumah", emoji: "🏠" },
  { key: "luar", label: "Di Luar", emoji: "🌳" },
  { key: "kendaraan", label: "Dalam Kendaraan", emoji: "🚗" },
];

const DURATIONS = [
  { key: "5", label: "5 menit", emoji: "⚡" },
  { key: "15", label: "15 menit", emoji: "⏱️" },
  { key: "30", label: "30+ menit", emoji: "🎯" },
];

const CATEGORY_META: Record<string, { label: string; color: string; emoji: string }> = {
  motor_kasar: { label: "Motor Kasar", color: "#60a5fa", emoji: "🏃" },
  motor_halus: { label: "Motor Halus", color: "#a78bfa", emoji: "✋" },
  bahasa: { label: "Bahasa", color: "#34d399", emoji: "💬" },
  sosial: { label: "Sosial", color: "#f9a8d4", emoji: "🤝" },
  kognitif: { label: "Kognitif", color: "#fbbf24", emoji: "🧠" },
};

const PARENTING_TIPS = [
  "Bermain cilukba membantu anak memahami bahwa benda tetap ada meski tak terlihat.",
  "Protein hewani sangat penting untuk cegah stunting di 1000 HPK.",
  "Membacakan buku sejak dini meningkatkan kosakata anak dengan sangat cepat.",
  "Kontak mata saat berbicara dengan anak membangun rasa aman & percaya diri.",
  "Anak belajar dari apa yang kita lakukan, bukan dari apa yang kita katakan.",
  "Biarkan anak bermain kotor sesekali, itu baik untuk sensorik & imun tubuhnya.",
  "Pelukan 20 detik setiap hari terbukti menurunkan stres pada anak & orang tua."
];

export default function PlayClient({ childId, childName, playLogs: initialLogs }: Props) {
  const [logs, setLogs] = useState<PlayLog[]>(initialLogs);
  const [location, setLocation] = useState("rumah");
  const [duration, setDuration] = useState("15");
  const [ideas, setIdeas] = useState<PlayIdea[]>([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [activeTab, setActiveTab] = useState<"generator" | "history">("generator");
  const [currentTip, setCurrentTip] = useState(0);

  // Cycle tips during loading
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (loading) {
      interval = setInterval(() => {
        setCurrentTip((prev) => (prev + 1) % PARENTING_TIPS.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  async function generateIdeas() {
    setLoading(true);
    setGenerated(false);
    try {
      const res = await fetch("/api/play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childId, location, duration, save: true }),
      });
      const data = await res.json();
      
      if (data.success && data.ideas) {
        setIdeas(data.ideas);
        setGenerated(true);
        
        // Pakai baris tersimpan dari server (id asli) bila tersedia;
        // fallback ke mapping lokal hanya bila server tidak menyimpan.
        const newLogs: PlayLog[] = data.logs?.length
          ? data.logs.map((l: PlayLog) => ({
              ...l,
              benefit: l.benefit ?? null,
              createdAt: typeof l.createdAt === "string" ? l.createdAt : new Date(l.createdAt).toISOString(),
            }))
          : data.ideas.map((idea: PlayIdea, i: number) => ({
          id: `ai-${Date.now()}-${i}`,
          title: idea.title,
          desc: idea.desc,
          benefit: idea.benefit || null,
          location,
          duration: parseInt(duration),
          category: idea.category,
          isFav: false,
          createdAt: new Date().toISOString(),
        }));
        setLogs((prev) => [...newLogs, ...prev]);
      } else {
        alert("Gagal generate ide. Coba lagi ya, Bang!");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan koneksi ke AI.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleFav(id: string, current: boolean) {
    setLogs((prev) => prev.map((l) => l.id === id ? { ...l, isFav: !current } : l));
    const res = await fetch("/api/play", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isFav: !current }),
    });
    if (!res.ok) {
      // Gagal di server -> kembalikan tampilan seperti semula.
      setLogs((prev) => prev.map((l) => l.id === id ? { ...l, isFav: current } : l));
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "Nunito", fontSize: "2rem", fontWeight: 900, margin: "0 0 6px", background: "linear-gradient(135deg, #f0f4ff, #fbbf24)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
          🎮 Play Generator
        </h1>
        <p style={{ color: "#8896b3", fontFamily: "Inter", fontSize: "0.88rem", margin: 0 }}>
          Ide stimulasi harian yang disesuaikan kondisi Abang — tanpa harus buka buku parenting 500 halaman!
        </p>
      </motion.div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {[{ key: "generator", label: "🎲 Generator", id: "tab-generator" }, { key: "history", label: "📚 Riwayat", id: "tab-history" }].map((tab) => (
          <button
            key={tab.key}
            id={tab.id}
            onClick={() => setActiveTab(tab.key as "generator" | "history")}
            style={{
              padding: "9px 20px",
              borderRadius: 99,
              border: `1px solid ${activeTab === tab.key ? "rgba(245,158,11,0.5)" : "rgba(255,255,255,0.1)"}`,
              background: activeTab === tab.key ? "rgba(245,158,11,0.15)" : "transparent",
              color: activeTab === tab.key ? "#fbbf24" : "#8896b3",
              fontFamily: "Nunito",
              fontWeight: 700,
              fontSize: "0.85rem",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "generator" ? (
          <motion.div key="generator" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            {/* Context Input */}
            <div className="glass-card" style={{ padding: 28, marginBottom: 24 }}>
              <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1rem", marginBottom: 20, color: "#fbbf24" }}>
                ⚙️ Kondisi Sekarang
              </h3>

              <div style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <MapPin size={15} color="#8896b3" />
                  <span style={{ fontFamily: "Nunito", fontWeight: 700, fontSize: "0.85rem", color: "#8896b3" }}>
                    Lagi di mana?
                  </span>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {LOCATIONS.map((loc) => (
                    <button
                      key={loc.key}
                      id={`loc-${loc.key}`}
                      onClick={() => setLocation(loc.key)}
                      style={{
                        padding: "10px 18px",
                        borderRadius: 14,
                        border: `2px solid ${location === loc.key ? "rgba(245,158,11,0.5)" : "rgba(255,255,255,0.08)"}`,
                        background: location === loc.key ? "rgba(245,158,11,0.15)" : "rgba(255,255,255,0.03)",
                        color: location === loc.key ? "#fbbf24" : "#8896b3",
                        fontFamily: "Nunito",
                        fontWeight: 700,
                        fontSize: "0.9rem",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <span style={{ fontSize: 18 }}>{loc.emoji}</span>
                      {loc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <Clock size={15} color="#8896b3" />
                  <span style={{ fontFamily: "Nunito", fontWeight: 700, fontSize: "0.85rem", color: "#8896b3" }}>
                    Punya waktu berapa lama?
                  </span>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {DURATIONS.map((dur) => (
                    <button
                      key={dur.key}
                      id={`dur-${dur.key}`}
                      onClick={() => setDuration(dur.key)}
                      style={{
                        padding: "10px 18px",
                        borderRadius: 14,
                        border: `2px solid ${duration === dur.key ? "rgba(124,58,237,0.5)" : "rgba(255,255,255,0.08)"}`,
                        background: duration === dur.key ? "rgba(124,58,237,0.15)" : "rgba(255,255,255,0.03)",
                        color: duration === dur.key ? "#a78bfa" : "#8896b3",
                        fontFamily: "Nunito",
                        fontWeight: 700,
                        fontSize: "0.9rem",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <span>{dur.emoji}</span>
                      {dur.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 24 }}>
                <button
                  className="btn-primary"
                  onClick={generateIdeas}
                  disabled={loading}
                  id="btn-generate-play"
                  style={{ width: "100%", justifyContent: "center", padding: "14px 20px", fontSize: "1rem", position: "relative", overflow: "hidden" }}
                >
                  {loading ? (
                    <motion.div 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }}
                      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <RefreshCw size={18} style={{ animation: "spin 1s linear infinite" }} />
                        <span>Sedang Meracik Ide...</span>
                      </div>
                      <motion.p 
                        key={currentTip}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{ fontSize: "0.7rem", fontWeight: 500, margin: 0, opacity: 0.8, fontStyle: "italic" }}
                      >
                        💡 {PARENTING_TIPS[currentTip]}
                      </motion.p>
                    </motion.div>
                  ) : (
                    <>
                      <Sparkles size={18} />
                      Generate Ide Bermain untuk {childName}!
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Generated Ideas */}
            <AnimatePresence>
              {generated && ideas.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                    <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.05rem", margin: 0 }}>
                      ✨ Ide untuk Abang Hari Ini
                    </h3>
                    <span className="badge badge-amber">
                      {LOCATIONS.find((l) => l.key === location)?.emoji} {LOCATIONS.find((l) => l.key === location)?.label} · {duration} mnt
                    </span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {ideas.map((idea, i) => {
                      const meta = CATEGORY_META[idea.category] ?? { label: idea.category, color: "#8896b3", emoji: "🎯" };
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0, transition: { delay: i * 0.1 } }}
                          className="glass-card"
                          style={{
                            padding: 24,
                            borderLeft: `3px solid ${meta.color}`,
                            background: `linear-gradient(135deg, ${meta.color}0d, transparent)`,
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                            <div style={{ fontSize: 32, flexShrink: 0 }}>{meta.emoji}</div>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                                <h4 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1rem", margin: 0, color: "#f0f4ff" }}>
                                  {idea.title}
                                </h4>
                                <span style={{ padding: "3px 10px", borderRadius: 99, background: `${meta.color}20`, color: meta.color, fontFamily: "Nunito", fontWeight: 700, fontSize: "0.7rem", border: `1px solid ${meta.color}30` }}>
                                  {meta.label}
                                </span>
                              </div>
                              <p style={{ color: "#8896b3", fontFamily: "Inter", fontSize: "0.85rem", margin: "0 0 10px", lineHeight: 1.65 }}>
                                {idea.desc}
                              </p>
                              {idea.benefit && (
                                <div style={{ background: "rgba(16,185,129,0.08)", padding: "8px 12px", borderRadius: 10, border: "1px solid rgba(16,185,129,0.15)" }}>
                                  <p style={{ color: "#34d399", fontSize: "0.75rem", margin: 0, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                                    <Star size={12} fill="#34d399" /> Manfaat: {idea.benefit}
                                  </p>
                                </div>
                              )}
                            </div>
                            <div style={{ fontSize: "0.75rem", color: "#4a5568", fontFamily: "Nunito", fontWeight: 700, flexShrink: 0 }}>
                              #{i + 1}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                  <div style={{ marginTop: 16, textAlign: "center" }}>
                    <button onClick={generateIdeas} className="btn-ghost" style={{ gap: 6, display: "inline-flex", alignItems: "center" }}>
                      <RefreshCw size={14} /> Generate Ulang
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div key="history" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1rem", margin: 0 }}>
                  📚 Riwayat Ide Main
                </h3>
                <span className="badge badge-violet">{logs.length} ide tersimpan</span>
              </div>

              {logs.length === 0 ? (
                <div style={{ textAlign: "center", padding: 40 }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }} className="animate-float">🎮</div>
                  <p style={{ color: "#8896b3", fontFamily: "Nunito", fontWeight: 700 }}>
                    Belum ada riwayat. Generate dulu, Bang!
                  </p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {logs.map((log) => {
                    const meta = CATEGORY_META[log.category] ?? { label: log.category, color: "#8896b3", emoji: "🎯" };
                    const locInfo = LOCATIONS.find((l) => l.key === log.location);
                    return (
                      <div
                        key={log.id}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 14,
                          padding: "14px 16px",
                          borderRadius: 14,
                          background: "rgba(255,255,255,0.025)",
                          border: `1px solid ${log.isFav ? "rgba(245,158,11,0.3)" : "rgba(255,255,255,0.06)"}`,
                        }}
                      >
                        <span style={{ fontSize: 22, flexShrink: 0 }}>{meta.emoji}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, flexWrap: "wrap" }}>
                            <span style={{ fontFamily: "Nunito", fontWeight: 700, fontSize: "0.88rem" }}>{log.title}</span>
                            {log.isFav && <Star size={13} color="#fbbf24" fill="#fbbf24" />}
                          </div>
                          <p style={{ color: "#8896b3", fontFamily: "Inter", fontSize: "0.78rem", margin: "0 0 6px", lineHeight: 1.5 }}>
                            {log.desc}
                          </p>
                          {log.benefit && (
                            <p style={{ color: "#34d399", fontSize: "0.72rem", margin: "0 0 8px", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                              🌱 Manfaat: {log.benefit}
                            </p>
                          )}
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            <span style={{ fontSize: "0.68rem", color: "#8896b3", fontFamily: "Inter" }}>
                              {locInfo?.emoji} {locInfo?.label} · {log.duration} mnt
                            </span>
                            <span style={{ padding: "2px 8px", borderRadius: 99, background: `${meta.color}18`, color: meta.color, fontSize: "0.65rem", fontFamily: "Nunito", fontWeight: 700 }}>
                              {meta.label}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleFav(log.id, log.isFav)}
                          style={{ background: "none", border: "none", cursor: "pointer", padding: 4, flexShrink: 0 }}
                        >
                          <Heart size={16} color={log.isFav ? "#fbbf24" : "#4a5568"} fill={log.isFav ? "#fbbf24" : "none"} style={{ transition: "all 0.2s ease" }} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
