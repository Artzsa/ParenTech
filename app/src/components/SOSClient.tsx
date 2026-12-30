"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, MapPin, RefreshCw, Activity } from "lucide-react";

type TriageStatus = "green" | "yellow" | "red" | null;

export default function SOSClient({ ageMonths }: { ageMonths: number }) {
  const [temp, setTemp] = useState<number>(36.5);
  const [tempError, setTempError] = useState("");
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [result, setResult] = useState<{ status: TriageStatus; msg: string; action: string } | null>(null);

  const RED_FLAGS = [
    { id: "kejang", label: "Anak Kejang / Kaku Kuduk" },
    { id: "napas_cepat", label: "Napas Cepat / Sesak" },
    { id: "bibir_kebiruan", label: "Bibir Kebiruan (Sianosis)" },
    { id: "tidak_responsif", label: "Anak Tidak Sadar / Lemas Sekali" },
    { id: "muntah_hijau", label: "Muntah Berwarna Hijau" },
    { id: "diare_berdarah", label: "Diare Berdarah" },
    { id: "ruam_petekie", label: "Ruam Merah Kecil (Bintik Darah)" },
    { id: "ubun_cekung", label: "Ubun-ubun Cekung" },
    { id: "mata_cekung", label: "Mata Cekung" },
    { id: "turgor_jelek", label: "Kulit Perut Dicubit Lambat Kembali" },
    { id: "tidak_mau_minum", label: "Tidak Mau Minum > 6 Jam" },
  ];

  function toggleSymptom(id: string) {
    setSelectedSymptoms(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  }

  function runTriage() {
    // Suhu kosong/NaN tidak boleh lolos ke status hijau secara diam-diam.
    if (!Number.isFinite(temp) || temp < 30 || temp > 45) {
      setTempError("Masukkan suhu tubuh yang valid (30–45 °C) sebelum menjalankan analisa.");
      return;
    }
    setTempError("");

    // 1. FAKTOR RISIKO TINGGI (MERAH)
    if (ageMonths < 3 && temp >= 38) {
      return setResult({
        status: "red",
        msg: "Gawat Darurat! Bayi di bawah 3 bulan demam.",
        action: "Bawa ke IGD tanpa menunggu."
      });
    }

    if (selectedSymptoms.includes("kejang")) {
      return setResult({
        status: "red",
        msg: "Gawat Darurat! Anak mengalami kejang.",
        action: "Miringkan badan, longgarkan pakaian, dan segera ke IGD sekarang!"
      });
    }

    if (selectedSymptoms.includes("napas_cepat") || selectedSymptoms.includes("bibir_kebiruan")) {
      return setResult({
        status: "red",
        msg: "Gawat Darurat! Gangguan napas berat.",
        action: "Segera bawa ke IGD!"
      });
    }

    if (selectedSymptoms.includes("tidak_responsif")) {
      return setResult({
        status: "red",
        msg: "Gawat Darurat! Anak tidak sadar atau sangat lemas.",
        action: "Panggil ambulan atau segera ke IGD!"
      });
    }

    if (selectedSymptoms.includes("muntah_hijau") || selectedSymptoms.includes("diare_berdarah") || selectedSymptoms.includes("ruam_petekie")) {
      return setResult({
        status: "red",
        msg: "Gawat Darurat! Muncul tanda bahaya serius.",
        action: "Bawa ke IGD sekarang juga."
      });
    }

    if ((selectedSymptoms.includes("ubun_cekung") || selectedSymptoms.includes("mata_cekung")) && selectedSymptoms.includes("turgor_jelek")) {
      return setResult({
        status: "red",
        msg: "Gawat Darurat! Tanda dehidrasi berat.",
        action: "Anak perlu cairan infus segera. Bawa ke IGD!"
      });
    }

    // 2. KUNING
    if (ageMonths >= 3 && ageMonths <= 24 && temp >= 39) {
      return setResult({
        status: "yellow",
        msg: "Perlu Perhatian. Demam tinggi pada balita.",
        action: "Bawa ke dokter umum atau dokter anak dalam 24 jam."
      });
    }

    if (selectedSymptoms.includes("tidak_mau_minum") && ageMonths < 12) {
      return setResult({
        status: "yellow",
        msg: "Risiko Dehidrasi. Bayi tidak mau minum.",
        action: "Periksa ke dokter hari ini juga."
      });
    }

    // 3. HIJAU (DEFAULT)
    setResult({
      status: "green",
      msg: "Rawat di Rumah. Gejala tampak masih ringan.",
      action: "Berikan banyak minum, pantau suhu setiap 4 jam, dan istirahat yang cukup. Kembali jika muncul tanda bahaya (Red Flags)."
    });
  }

  function reset() {
    setResult(null);
    setSelectedSymptoms([]);
    setTemp(36.5);
    setTempError("");
  }

  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 32, textAlign: "center" }}>
        <div style={{ display: "inline-flex", padding: "12px", borderRadius: 20, background: "rgba(239,68,68,0.15)", marginBottom: 16 }}>
          <AlertCircle size={32} color="#f87171" />
        </div>
        <h1 style={{ fontFamily: "Nunito", fontSize: "2rem", fontWeight: 900, margin: "0 0 8px", color: "var(--color-text-primary)" }}>
          Smart Symptom Checker
        </h1>
        <p style={{ color: "var(--color-text-secondary)", fontFamily: "Inter", fontSize: "0.95rem", margin: 0 }}>
          Algoritma Triage Berbasis Panduan IDAI &amp; WHO.
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {result ? (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`glass-card ${result.status === "red" ? "card-red" : result.status === "yellow" ? "card-amber" : "card-mint"}`}
            style={{ padding: 32, textAlign: "center" }}
          >
            <div style={{ fontSize: 64, marginBottom: 20 }}>
              {result.status === "red" ? "🔴" : result.status === "yellow" ? "🟡" : "🟢"}
            </div>
            <h2 style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: "1.8rem", marginBottom: 12 }}>
              Status: {result.status?.toUpperCase()}
            </h2>
            <p style={{ fontSize: "1.1rem", color: "var(--color-text-primary)", marginBottom: 24, lineHeight: 1.6 }}>
              {result.msg}
            </p>
            <div style={{ background: "rgba(148,163,184,0.08)", padding: 20, borderRadius: 16, marginBottom: 32, border: "1px solid rgba(148,163,184,0.15)" }}>
              <p style={{ fontWeight: 800, color: "var(--color-text-primary)", marginBottom: 4 }}>Instruksi Tindakan:</p>
              <p style={{ color: "var(--color-text-secondary)", margin: 0 }}>{result.action}</p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {result.status === "red" && (
                <a 
                  href="https://www.google.com/maps/search/Rumah+Sakit+Terdekat" 
                  target="_blank"
                  className="btn-primary" 
                  style={{ background: "#f87171", color: "white", justifyContent: "center" }}
                >
                  <MapPin size={18} /> Cari RS Terdekat
                </a>
              )}
              <button onClick={reset} className="btn-ghost" style={{ justifyContent: "center" }}>
                <RefreshCw size={18} /> Cek Ulang
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card" style={{ padding: 32 }}>
            <div style={{ marginBottom: 32 }}>
              <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.2rem", marginBottom: 16 }}>1. Input Suhu Anak</h3>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <input
                  type="number"
                  step="0.1"
                  value={Number.isFinite(temp) ? temp : ""}
                  onChange={(e) => {
                    if (e.target.value === "") { setTemp(NaN); return; }
                    setTemp(parseFloat(e.target.value));
                  }}
                  className="input-field" 
                  style={{ fontSize: "1.5rem", textAlign: "center", fontWeight: 800 }}
                />
                <span style={{ fontSize: "1.5rem", color: "#8896b3" }}>°C</span>
              </div>
              {tempError && <p style={{ color: "#f87171", fontSize: "0.85rem", fontWeight: 600, marginTop: 10 }}>{tempError}</p>}
            </div>

            <div style={{ marginBottom: 40 }}>
              <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.2rem", marginBottom: 16 }}>2. Pilih Gejala yang Muncul (Red Flags)</h3>
              <div style={{ display: "grid", gap: 10 }}>
                {RED_FLAGS.map((flag) => (
                  <label 
                    key={flag.id} 
                    style={{ 
                      display: "flex", 
                      alignItems: "center", 
                      gap: 12, 
                      padding: "14px 18px", 
                      background: selectedSymptoms.includes(flag.id) ? "rgba(248,113,113,0.1)" : "rgba(148,163,184,0.05)", 
                      borderRadius: 12, 
                      cursor: "pointer",
                      border: `1px solid ${selectedSymptoms.includes(flag.id) ? "rgba(248,113,113,0.3)" : "rgba(148,163,184,0.15)"}`,
                      transition: "all 0.2s"
                    }}
                  >
                    <input 
                      type="checkbox" 
                      checked={selectedSymptoms.includes(flag.id)}
                      onChange={() => toggleSymptom(flag.id)}
                      style={{ width: 18, height: 18 }}
                    />
                    <span style={{ color: selectedSymptoms.includes(flag.id) ? "var(--color-danger)" : "var(--color-text-primary)", fontSize: "0.9rem", fontWeight: 600 }}>{flag.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button 
              onClick={runTriage}
              className="btn-primary" 
              style={{ width: "100%", justifyContent: "center", padding: "16px", fontSize: "1.1rem" }}
            >
              <Activity size={20} /> Jalankan Analisa Triage
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ marginTop: 40, padding: 20, borderRadius: 16, background: "rgba(248,113,113,0.05)", border: "1px dashed rgba(248,113,113,0.2)" }}>
        <p style={{ color: "#f87171", fontSize: "0.75rem", margin: 0, lineHeight: 1.5 }}>
          <strong>DISCLAIMER:</strong> Algoritma ini dirancang berdasarkan panduan medis umum IDAI & WHO. Jika kondisi anak memburuk secara visual, jangan menunggu aplikasi dan segera hubungi tenaga medis.
        </p>
      </div>
    </div>
  );
}
