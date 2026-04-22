"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, Plus, Trash2, Scale, Ruler, Calendar } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend,
} from "recharts";
import { calculateGrowth, formatAge, getStatusDisplay } from "@/lib/who-calculator";
import { predictGrowth } from "@/lib/prediction";
import { AlertCircle, TrendingDown, ShieldAlert, Info } from "lucide-react";

type GrowthLog = {
  id: string;
  weight: number;
  height: number;
  headCirc: number | null;
  status: string | null;
  zScoreBBU: number | null;
  zScoreTBU: number | null;
  zScoreBBTB: number | null;
  measuredAt: string;
  createdAt: string;
};

type Child = {
  id: string;
  name: string;
  gender: string;
  birthdate: string;
};

type Props = {
  child: Child;
  ageMonths: number;
  growthLogs: GrowthLog[];
};

export default function GrowthClient({ child, ageMonths, growthLogs: initialLogs }: Props) {
  const [logs, setLogs] = useState<GrowthLog[]>(initialLogs);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"weight" | "height">("weight");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [form, setForm] = useState({
    weight: "",
    height: "",
    headCirc: "",
    measuredAt: "",
  });

  useEffect(() => {
    setForm(prev => ({ ...prev, measuredAt: new Date().toISOString().split("T")[0] }));
  }, []);

  const [previewResult, setPreviewResult] = useState<ReturnType<typeof calculateGrowth> | null>(null);

  function handleFormChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    const updated = { ...form, [name]: value };
    if (updated.weight && updated.height) {
      const measDate = new Date(updated.measuredAt);
      const tempAge = Math.floor((measDate.getTime() - new Date(child.birthdate).getTime()) / (1000 * 60 * 60 * 24 * 30.44));
      const res = calculateGrowth(tempAge, parseFloat(updated.weight), parseFloat(updated.height), child.gender as "male" | "female");
      setPreviewResult(res);
    } else {
      setPreviewResult(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/growth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childId: child.id, ...form }),
      });
      const data = await res.json();
      if (data.success) {
        setLogs((prev) => [...prev, { ...data.log, measuredAt: new Date(data.log.measuredAt).toISOString(), createdAt: new Date(data.log.createdAt).toISOString() }]);
        setForm({ weight: "", height: "", headCirc: "", measuredAt: new Date().toISOString().split("T")[0] });
        setPreviewResult(null);
        setShowForm(false);
      }
    } finally {
      setLoading(false);
    }
  }

  async function deleteLog(id: string) {
    await fetch("/api/growth", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setLogs((prev) => prev.filter((l) => l.id !== id));
  }

  const latest = logs[logs.length - 1];
  const chartData = logs.map((log) => {
    const measDate = new Date(log.measuredAt);
    const ageAtMeas = Math.floor((measDate.getTime() - new Date(child.birthdate).getTime()) / (1000 * 60 * 60 * 24 * 30.44));
    return {
      name: formatAge(ageAtMeas),
      berat: log.weight,
      tinggi: log.height,
      zBBU: log.zScoreBBU,
      zTBU: log.zScoreTBU,
    };
  });

  // PREDICTION LOGIC (3-6 Months ahead)
  let predictionResult: { status: 'normal' | 'waspada' | 'stunting', msg: string, reco: string, zScore: number } | null = null;
  const predictionData: any[] = [];

  if (logs.length >= 3) {
    const lastLog = logs[logs.length - 1];
    const measDate = new Date(lastLog.measuredAt);
    const lastAge = Math.floor((measDate.getTime() - new Date(child.birthdate).getTime()) / (1000 * 60 * 60 * 24 * 30.44));
    
    const heightPoints = logs.map(l => {
      const d = new Date(l.measuredAt);
      const a = Math.floor((d.getTime() - new Date(child.birthdate).getTime()) / (1000 * 60 * 60 * 24 * 30.44));
      return { x: a, y: l.height };
    });
    const weightPoints = logs.map(l => {
      const d = new Date(l.measuredAt);
      const a = Math.floor((d.getTime() - new Date(child.birthdate).getTime()) / (1000 * 60 * 60 * 24 * 30.44));
      return { x: a, y: l.weight };
    });

    // Predict for 3 months ahead as target
    const targetAge = lastAge + 3;
    const predHeight = predictGrowth(heightPoints, targetAge);
    const predWeight = predictGrowth(weightPoints, targetAge);

    if (predHeight) {
      const zRes = calculateGrowth(targetAge, predWeight || 0, predHeight, child.gender as "male" | "female");
      const z = zRes.zScoreTBU || 0;

      if (z < -2) {
        predictionResult = {
          status: 'stunting',
          msg: "Risiko Stunting Terdeteksi! ⚠️",
          reco: "Segera konsultasi ke dokter anak atau ahli gizi. Tingkatkan asupan protein hewani setiap hari. Pantau pertumbuhan setiap bulan.",
          zScore: z
        };
      } else if (z < -1.5) {
        predictionResult = {
          status: 'waspada',
          msg: "Waspada Pertumbuhan Melambat! 🟡",
          reco: "Perbaiki kualitas MPASI, pastikan energi dan protein tercukupi. Ulangi skrining dalam 2 bulan.",
          zScore: z
        };
      } else {
        predictionResult = {
          status: 'normal',
          msg: "Pertumbuhan Normal ✅",
          reco: "Pertumbuhan anak dalam jalur normal. Pertahankan pola makan dan stimulasi yang baik.",
          zScore: z
        };
      }

      // Generate points for chart (next 3 months)
      for (let i = 1; i <= 3; i++) {
        const t = lastAge + i;
        predictionData.push({
          name: formatAge(t),
          beratPred: parseFloat((predictGrowth(weightPoints, t) || 0).toFixed(2)),
          tinggiPred: parseFloat((predictGrowth(heightPoints, t) || 0).toFixed(2)),
          isPrediction: true
        });
      }
    }
  }

  const combinedData = [...chartData, ...predictionData];

  const statusInfo = latest
    ? getStatusDisplay((latest.status as "normal" | "stunting" | "underweight" | "overweight" | "obese" | "wasting" | "severely_underweight" | "severe_stunting") ?? "normal")
    : null;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28, display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: "Nunito", fontSize: "2rem", fontWeight: 900, margin: "0 0 6px", background: "linear-gradient(135deg, var(--color-primary), var(--color-success))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            📈 Growth Analytics
          </h1>
          <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.88rem", margin: 0 }}>
            Pantau tumbuh kembang fisik berdasarkan standar WHO. Kalkulasi z-score otomatis!
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
          id="btn-add-growth"
        >
          <Plus size={16} />
          Input Pengukuran
        </button>
      </motion.div>

      {/* Current Status Cards */}
      {latest ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.1 } }}
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 24 }}>
          <div className="glass-card card-mint" style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Scale size={16} color="#34d399" />
              <span style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.75rem" }}>Berat Badan</span>
            </div>
            <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: "2rem", color: "#34d399" }}>
              {latest.weight}<span style={{ fontSize: "1rem", fontWeight: 600 }}> kg</span>
            </div>
            <div style={{ color: "var(--color-text-secondary)", fontSize: "0.72rem", fontFamily: "Inter", marginTop: 4 }}>
              Z-score: {latest.zScoreBBU?.toFixed(2) ?? "-"}
            </div>
          </div>

          <div className="glass-card card-violet" style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Ruler size={16} color="#a78bfa" />
              <span style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.75rem" }}>Tinggi Badan</span>
            </div>
            <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: "2rem", color: "var(--color-primary)" }}>
              {latest.height}<span style={{ fontSize: "1rem", fontWeight: 600 }}> cm</span>
            </div>
            <div style={{ color: "var(--color-text-secondary)", fontSize: "0.72rem", fontFamily: "Inter", marginTop: 4 }}>
              Z-score: {latest.zScoreTBU?.toFixed(2) ?? "-"}
            </div>
          </div>

          <div
            className="glass-card"
            style={{
              padding: 20,
              background: `linear-gradient(135deg, ${statusInfo?.statusColor ?? "#10b981"}18, ${statusInfo?.statusColor ?? "#10b981"}08)`,
              border: `1px solid ${statusInfo?.statusColor ?? "#10b981"}30`,
            }}
          >
            <div style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.75rem", marginBottom: 8 }}>Status Gizi</div>
            <div style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.1rem", color: statusInfo?.statusColor ?? "#10b981", marginBottom: 6 }}>
              {statusInfo?.statusLabel ?? "—"}
            </div>
            <div style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.72rem", lineHeight: 1.5 }}>
              {statusInfo?.recommendation?.substring(0, 80)}...
            </div>
          </div>

          <div className="glass-card card-amber" style={{ padding: 20 }}>
            <div style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.75rem", marginBottom: 8 }}>
              <Calendar size={14} style={{ display: "inline", marginRight: 4 }} />
              Umur Saat Ini
            </div>
            <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: "1.5rem", color: "#fbbf24" }}>
              {formatAge(ageMonths)}
            </div>
            <div style={{ color: "var(--color-text-secondary)", fontSize: "0.72rem", fontFamily: "Inter", marginTop: 4 }}>
              {ageMonths} bulan
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card" style={{ padding: 40, textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }} className="animate-float">⚖️</div>
          <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.1rem", marginBottom: 8 }}>Belum ada data pengukuran</h3>
          <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.85rem" }}>
            Klik "Input Pengukuran" untuk mulai track pertumbuhan {child.name}!
          </p>
        </motion.div>
      )}

      {/* AI Prediction & Alerts */}
      {logs.length < 3 ? (
        <div className="glass-card" style={{ padding: "16px 20px", marginBottom: 24, border: "1px dashed rgba(148,163,184,0.2)", background: "rgba(148,163,184,0.05)" }}>
          <p style={{ color: "var(--color-text-secondary)", fontSize: "0.8rem", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <Info size={14} /> Masukkan minimal 3 data historis untuk mengaktifkan Prediksi Stunting AI.
          </p>
        </div>
      ) : predictionResult && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`glass-card ${predictionResult.status === 'stunting' ? 'card-red' : predictionResult.status === 'waspada' ? 'card-amber' : 'card-mint'}`}
          style={{ padding: 24, marginBottom: 24, border: `2px solid ${predictionResult.status === 'stunting' ? '#ef4444' : predictionResult.status === 'waspada' ? '#f59e0b' : '#10b981'}30` }}
        >
          <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: predictionResult.status === 'stunting' ? '#ef4444' : predictionResult.status === 'waspada' ? '#f59e0b' : '#10b981', display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <ShieldAlert size={28} color="white" />
            </div>
            <div>
              <h4 style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: "1.2rem", margin: "0 0 6px" }}>
                {predictionResult.msg}
              </h4>
              <p style={{ color: "var(--color-text-primary)", fontSize: "0.9rem", margin: "0 0 16px", lineHeight: 1.5 }}>
                Prediksi 3 bulan: {predictionResult.reco}
              </p>
              <div style={{ display: "flex", gap: 10 }}>
                 <div style={{ padding: "4px 12px", borderRadius: 99, background: "rgba(255,255,255,0.1)", fontSize: "0.75rem", fontWeight: 700 }}>
                    Projected Z-Score: {predictionResult.zScore.toFixed(2)}
                 </div>
                 {predictionResult.status !== 'normal' && (
                   <div style={{ padding: "4px 12px", borderRadius: 99, background: "rgba(239,68,68,0.2)", fontSize: "0.75rem", fontWeight: 700, color: "#f87171" }}>
                      Butuh Intervensi 🚀
                   </div>
                 )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Input Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: "hidden", marginBottom: 24 }}
          >
            <div className="glass-card card-violet" style={{ padding: 24 }}>
              <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1rem", marginBottom: 20, color: "var(--color-primary)" }}>
                ➕ Catat Pengukuran Baru
              </h3>
              <form onSubmit={handleSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 16 }}>
                  <div>
                    <label style={{ display: "block", color: "var(--color-text-secondary)", fontFamily: "Nunito", fontWeight: 600, fontSize: "0.8rem", marginBottom: 6 }}>
                      Berat (kg) *
                    </label>
                    <input className="input-field" type="number" step="0.1" name="weight" placeholder="12.5" value={form.weight} onChange={handleFormChange} required />
                  </div>
                  <div>
                    <label style={{ display: "block", color: "var(--color-text-secondary)", fontFamily: "Nunito", fontWeight: 600, fontSize: "0.8rem", marginBottom: 6 }}>
                      Tinggi (cm) *
                    </label>
                    <input className="input-field" type="number" step="0.1" name="height" placeholder="88.5" value={form.height} onChange={handleFormChange} required />
                  </div>
                  <div>
                    <label style={{ display: "block", color: "var(--color-text-secondary)", fontFamily: "Nunito", fontWeight: 600, fontSize: "0.8rem", marginBottom: 6 }}>
                      Lingkar Kepala (cm)
                    </label>
                    <input className="input-field" type="number" step="0.1" name="headCirc" placeholder="48.0" value={form.headCirc} onChange={handleFormChange} />
                  </div>
                  <div>
                    <label style={{ display: "block", color: "var(--color-text-secondary)", fontFamily: "Nunito", fontWeight: 600, fontSize: "0.8rem", marginBottom: 6 }}>
                      Tanggal Ukur *
                    </label>
                    <input className="input-field" type="date" name="measuredAt" value={form.measuredAt} onChange={handleFormChange} required />
                  </div>
                </div>

                {/* Preview result */}
                {previewResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      padding: 16,
                      borderRadius: 14,
                      background: `rgba(16,185,129,0.08)`,
                      border: `1px solid ${previewResult.statusColor}30`,
                      marginBottom: 16,
                    }}
                  >
                    <div style={{ fontFamily: "Nunito", fontWeight: 700, fontSize: "0.85rem", color: previewResult.statusColor, marginBottom: 6 }}>
                      Preview Status: {previewResult.statusLabel}
                    </div>
                    <div style={{ fontFamily: "Inter", fontSize: "0.78rem", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                      {previewResult.recommendation}
                    </div>
                    <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
                      {[
                        { label: "Z BB/U", value: previewResult.zScoreBBU },
                        { label: "Z TB/U", value: previewResult.zScoreTBU },
                        { label: "Z BB/TB", value: previewResult.zScoreBBTB },
                      ].map((z) => (
                        <div key={z.label} style={{ padding: "4px 10px", borderRadius: 99, background: "rgba(148,163,184,0.1)", border: "1px solid rgba(255,255,255,0.1)" }}>
                          <span style={{ color: "var(--color-text-secondary)", fontSize: "0.68rem", fontFamily: "Inter" }}>{z.label}: </span>
                          <span style={{ color: "var(--color-text-primary)", fontFamily: "Nunito", fontWeight: 700, fontSize: "0.78rem" }}>{z.value}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                <div style={{ display: "flex", gap: 10 }}>
                  <button type="submit" className="btn-primary" disabled={loading} id="btn-save-growth">
                    {loading ? "Menyimpan..." : "💾 Simpan Data"}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Batal</button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chart */}
      {logs.length > 1 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }} className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1rem", margin: 0 }}>
              📊 Grafik Pertumbuhan
            </h3>
            <div style={{ display: "flex", gap: 8 }}>
              {(["weight", "height"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: "5px 14px",
                    borderRadius: 99,
                    border: `1px solid ${activeTab === tab ? "var(--color-primary)" : "rgba(148,163,184,0.2)"}`,
                    background: activeTab === tab ? "rgba(13,148,136,0.1)" : "transparent",
                    color: activeTab === tab ? "#a78bfa" : "#8896b3",
                    fontFamily: "Nunito",
                    fontWeight: 700,
                    fontSize: "0.78rem",
                    cursor: "pointer",
                  }}
                >
                  {tab === "weight" ? "⚖️ Berat" : "📏 Tinggi"}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={combinedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="name" tick={{ fill: "var(--color-text-secondary)", fontSize: 11, fontFamily: "Inter" }} />
              <YAxis tick={{ fill: "var(--color-text-secondary)", fontSize: 11, fontFamily: "Inter" }} />
              <Tooltip
                contentStyle={{ background: "#ffffff", border: "1px solid var(--color-border-hover)", borderRadius: 12, fontFamily: "Nunito", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}
                labelStyle={{ color: "var(--color-primary)", fontWeight: 700 }}
                itemStyle={{ color: "var(--color-text-primary)" }}
              />
              <Legend verticalAlign="top" height={36}/>
              {activeTab === "weight" ? (
                <>
                  <Line type="monotone" dataKey="berat" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ fill: "var(--color-primary)", r: 5 }} name="Berat (Aktual)" />
                  <Line type="monotone" dataKey="beratPred" stroke="var(--color-primary)" strokeDasharray="5 5" strokeWidth={2} dot={false} name="Prediksi AI" />
                </>
              ) : (
                <>
                  <Line type="monotone" dataKey="tinggi" stroke="#34d399" strokeWidth={2.5} dot={{ fill: "#10b981", r: 5 }} name="Tinggi (Aktual)" />
                  <Line type="monotone" dataKey="tinggiPred" stroke="#34d399" strokeDasharray="5 5" strokeWidth={2} dot={false} name="Prediksi AI" />
                </>
              )}
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Log Table */}
      {logs.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.25 } }} className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1rem", marginBottom: 16 }}>
            📋 Riwayat Pengukuran
          </h3>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Tanggal", "Berat", "Tinggi", "Status", "Z BB/U", "Z TB/U", ""].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.75rem", fontWeight: 500, borderBottom: "1px solid rgba(148,163,184,0.15)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...logs].reverse().map((log) => {
                  const sd = getStatusDisplay((log.status as "normal" | "stunting" | "underweight" | "overweight" | "obese" | "wasting" | "severely_underweight" | "severe_stunting") ?? "normal");
                  return (
                    <tr key={log.id} style={{ borderBottom: "1px solid rgba(148,163,184,0.1)" }}>
                      <td style={{ padding: "10px 12px", fontFamily: "Inter", fontSize: "0.82rem", color: "var(--color-text-secondary)" }}>
                        {mounted ? new Date(log.measuredAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "..."}
                      </td>
                      <td style={{ padding: "10px 12px", fontFamily: "Nunito", fontWeight: 700, fontSize: "0.88rem", color: "var(--color-primary)" }}>{log.weight} kg</td>
                      <td style={{ padding: "10px 12px", fontFamily: "Nunito", fontWeight: 700, fontSize: "0.88rem", color: "#34d399" }}>{log.height} cm</td>
                      <td style={{ padding: "10px 12px" }}>
                        <span style={{ fontFamily: "Nunito", fontWeight: 700, fontSize: "0.78rem", color: sd.statusColor }}>
                          {sd.statusLabel.split(" ").slice(1).join(" ")}
                        </span>
                      </td>
                      <td style={{ padding: "10px 12px", fontFamily: "Inter", fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>{log.zScoreBBU?.toFixed(2) ?? "-"}</td>
                      <td style={{ padding: "10px 12px", fontFamily: "Inter", fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>{log.zScoreTBU?.toFixed(2) ?? "-"}</td>
                      <td style={{ padding: "10px 12px" }}>
                        <button
                          onClick={() => deleteLog(log.id)}
                          style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)", transition: "color 0.2s" }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = "#f87171")}
                          onMouseLeave={(e) => (e.currentTarget.style.color = "#4a5568")}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
