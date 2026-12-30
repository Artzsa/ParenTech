"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HeartPulse, MessageCircle, History, Smile } from "lucide-react";

const EPDS_QUESTIONS = [
  { text: "Saya mampu tertawa dan melihat sisi lucu dari berbagai hal.", options: ["Sama seperti biasanya", "Sekarang tidak begitu banyak", "Sangat kurang sekarang", "Tidak bisa sama sekali"] },
  { text: "Saya menantikan segala sesuatu dengan rasa senang.", options: ["Sama seperti biasanya", "Kurang dari biasanya", "Sangat kurang dari biasanya", "Hampir tidak pernah"] },
  { text: "Saya menyalahkan diri sendiri tanpa alasan saat terjadi kesalahan.", options: ["Tidak pernah", "Jarang", "Sering", "Sangat sering"] },
  { text: "Saya merasa cemas atau khawatir tanpa alasan yang jelas.", options: ["Tidak pernah", "Hampir tidak pernah", "Kadang-kadang", "Sangat sering"] },
  { text: "Saya merasa takut atau panik tanpa alasan yang kuat.", options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sangat sering"] },
  { text: "Urusan-urusan terasa menumpuk dan saya tidak sanggup mengatasinya.", options: ["Tidak pernah", "Jarang", "Sering", "Sangat sering"] },
  { text: "Saya merasa sangat tidak bahagia sehingga sulit tidur.", options: ["Tidak pernah", "Jarang", "Sering", "Sangat sering"] },
  { text: "Saya merasa sedih atau sengsara.", options: ["Tidak pernah", "Jarang", "Sering", "Sangat sering"] },
  { text: "Saya merasa sangat tidak bahagia sehingga sering menangis.", options: ["Tidak pernah", "Jarang", "Sering", "Sangat sering"] },
  { text: "Pikiran untuk menyakiti diri sendiri pernah terlintas di pikiran saya.", options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sangat sering"] },
];

type WellnessLog = {
  id: string;
  score: number;
  notes: string | null;
  createdAt: string;
};

export default function WellnessClient({ initialLogs }: { initialLogs: WellnessLog[] }) {
  const [logs, setLogs] = useState(initialLogs);
  const [showSurvey, setShowSurvey] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const [result, setResult] = useState<{ score: number; level: string; msg: string } | null>(null);

  async function finishSurvey(finalAnswers: number[]) {
    const totalScore = finalAnswers.reduce((a, b) => a + b, 0);
    let level = "Sehat";
    let msg = "Kondisi mental Bunda/Ayah tampak stabil. Tetap jaga kesehatan dan istirahat yang cukup ya!";

    // Item ke-10 EPDS (pikiran menyakiti diri) selalu dieskalasi, berapa pun skor totalnya.
    if (finalAnswers[9] > 0) {
      level = "Perlu Dukungan Segera";
      msg = "Jawaban Anda menunjukkan adanya pikiran untuk menyakiti diri. Anda tidak sendiri — segera hubungi orang terdekat, psikolog, atau fasilitas kesehatan terdekat. Dalam keadaan darurat hubungi 112 atau layanan SEJIWA di 119 (ekstensi 8). Jika Anda merasa tidak aman, jangan menunggu dan minta bantuan sekarang.";
    } else if (totalScore >= 13) {
      level = "Risiko Tinggi";
      msg = "Bunda/Ayah mungkin sedang mengalami stres berat atau Baby Blues. Sangat disarankan untuk bercerita ke pasangan atau berkonsultasi dengan psikolog.";
    } else if (totalScore >= 10) {
      level = "Pantauan";
      msg = "Bunda/Ayah tampak sedikit lelah secara mental. Cobalah luangkan waktu untuk diri sendiri (me-time) sejenak.";
    }

    try {
      const res = await fetch("/api/wellness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score: totalScore, notes: level }),
      });
      const data = await res.json();
      if (data.success) {
        setLogs([data.log, ...logs]);
        setResult({ score: totalScore, level, msg });
      }
    } catch (err) {
      console.error(err);
    }
  }

  function handleAnswer(val: number) {
    const newAnswers = [...answers, val];
    if (currentQ < EPDS_QUESTIONS.length - 1) {
      setAnswers(newAnswers);
      setCurrentQ(currentQ + 1);
    } else {
      finishSurvey(newAnswers);
    }
  }

  function reset() {
    setShowSurvey(false);
    setCurrentQ(0);
    setAnswers([]);
    setResult(null);
  }

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(167,139,250,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Smile size={22} color="#a78bfa" />
          </div>
          <h1 style={{ fontFamily: "Nunito", fontSize: "2rem", fontWeight: 900, margin: 0, color: "#f0f4ff" }}>
            Parent Wellness
          </h1>
        </div>
        <p style={{ color: "#8896b3", fontSize: "0.95rem", fontFamily: "Inter" }}>
          Kesehatan Bunda & Ayah adalah kunci kebahagiaan si kecil.
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {!showSurvey ? (
          <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="glass-card card-violet" style={{ padding: 40, textAlign: "center", marginBottom: 32 }}>
              <HeartPulse size={64} color="#a78bfa" style={{ marginBottom: 24, opacity: 0.8 }} />
              <h2 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.5rem", marginBottom: 12 }}>Bagaimana Kabar Bunda/Ayah Hari Ini?</h2>
              <p style={{ color: "#8896b3", maxWidth: 500, margin: "0 auto 32px", lineHeight: 1.6 }}>
                Lakukan pengecekan kesehatan mental rutin (EPDS) untuk mendeteksi dini kelelahan emosional atau baby blues.
              </p>
              <button onClick={() => setShowSurvey(true)} className="btn-primary" style={{ margin: "0 auto", padding: "14px 32px" }}>
                Mulai Cek Wellness
              </button>
            </div>

            <h3 style={{ fontFamily: "Nunito", fontWeight: 800, marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
              <History size={20} /> Riwayat Wellness
            </h3>
            <div style={{ display: "grid", gap: 16 }}>
              {logs.length > 0 ? logs.map((log) => (
                <div key={log.id} className="glass-card" style={{ padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: "0.75rem", color: "#8896b3" }}>{new Date(log.createdAt).toLocaleDateString("id-ID", { dateStyle: "long" })}</div>
                    <div style={{ fontWeight: 700, color: log.score >= 10 ? "#fbbf24" : "#10b981" }}>Status: {log.notes}</div>
                  </div>
                  <div style={{ fontSize: "1.5rem", fontWeight: 900, color: "#f0f4ff" }}>{log.score}</div>
                </div>
              )) : (
                <p style={{ color: "#4a5568", textAlign: "center", padding: 40 }}>Belum ada riwayat tes.</p>
              )}
            </div>
          </motion.div>
        ) : result ? (
          <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card" style={{ padding: 40, textAlign: "center" }}>
            <div style={{ fontSize: 64, marginBottom: 20 }}>{result.level === "Perlu Dukungan Segera" ? "🚨" : result.score >= 13 ? "🧡" : result.score >= 10 ? "💛" : "💚"}</div>
            <h2 style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: "2rem" }}>Skor: {result.score}</h2>
            <p style={{ fontWeight: 700, color: result.score >= 10 ? "#fbbf24" : "#10b981", marginBottom: 16 }}>{result.level}</p>
            <p style={{ color: "#8896b3", lineHeight: 1.7, marginBottom: 32, maxWidth: 500, margin: "0 auto 32px" }}>{result.msg}</p>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {(result.score >= 10 || result.level === "Perlu Dukungan Segera") && (
                <button className="btn-primary" style={{ justifyContent: "center" }}>
                  <MessageCircle size={18} /> Cari Teman Cerita
                </button>
              )}
              <button onClick={reset} className="btn-ghost" style={{ justifyContent: "center" }}>Selesai</button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="survey" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card" style={{ padding: 40 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 32 }}>
              <span style={{ fontSize: "0.8rem", color: "#8896b3", fontWeight: 600 }}>Pertanyaan {currentQ + 1} dari {EPDS_QUESTIONS.length}</span>
              <div style={{ width: 100, height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 3 }}>
                <div style={{ width: `${((currentQ + 1) / EPDS_QUESTIONS.length) * 100}%`, height: "100%", background: "#a78bfa", borderRadius: 3 }} />
              </div>
            </div>

            <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.4rem", marginBottom: 40, lineHeight: 1.4 }}>
              {EPDS_QUESTIONS[currentQ].text}
            </h3>

            <div style={{ display: "grid", gap: 12 }}>
              {EPDS_QUESTIONS[currentQ].options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  className="btn-ghost"
                  style={{ justifyContent: "flex-start", padding: "16px 24px", border: "1px solid rgba(255,255,255,0.05)", textAlign: "left" }}
                >
                  <div style={{ width: 24, height: 24, borderRadius: "50%", border: "2px solid #a78bfa", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 16, flexShrink: 0 }}>
                    <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#a78bfa", opacity: 0 }} />
                  </div>
                  {opt}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
