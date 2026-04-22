"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Syringe, CheckCircle2, Circle, Calendar, MapPin, ChevronRight, Info, Search, Filter, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

type Vaccine = {
  id: string;
  name: string;
  scheduleAge: number;
  type: string;
  description: string | null;
};

type Log = {
  id: string;
  childId: string;
  immunizationId: string;
  givenAt: string | null;
  location: string | null;
  notes: string | null;
};

type Props = {
  vaccines: Vaccine[];
  logs: Log[];
  childId: string;
  ageMonths: number;
};

export default function ImmunizationClient({ vaccines, logs, childId, ageMonths }: Props) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "wajib" | "tambahan">("all");
  
  const logMap = new Map(logs.map(l => [l.immunizationId, l]));

  const filteredVaccines = vaccines.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === "all" || v.type === filterType;
    return matchesSearch && matchesFilter;
  });

  async function toggleVaccine(vaccineId: string, isDone: boolean) {
    try {
      const res = await fetch("/api/immunization", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childId,
          immunizationId: vaccineId,
          givenAt: isDone ? new Date().toISOString() : null,
        }),
      });

      if (res.ok) {
        router.refresh();
      }
    } catch (err) {
      console.error("Failed to update immunization", err);
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", paddingBottom: 40 }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(167,139,250,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Syringe size={22} color="#a78bfa" />
          </div>
          <h1 style={{ fontFamily: "Nunito", fontSize: "2rem", fontWeight: 900, margin: 0, background: "linear-gradient(135deg, #f0f4ff, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Jadwal Imunisasi
          </h1>
        </div>
        <p style={{ color: "#8896b3", fontSize: "0.95rem", fontFamily: "Inter" }}>
          Pantau dan catat riwayat vaksinasi si kecil sesuai jadwal yang disarankan.
        </p>
      </motion.div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 250 }}>
          <Search size={18} color="#8896b3" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="text"
            placeholder="Cari vaksin..."
            className="input-field"
            style={{ paddingLeft: 44 }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ display: "flex", background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: 4, border: "1px solid rgba(255,255,255,0.06)" }}>
          {(["all", "wajib", "tambahan"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                border: "none",
                background: filterType === type ? "rgba(167,139,250,0.15)" : "transparent",
                color: filterType === type ? "#a78bfa" : "#8896b3",
                fontSize: "0.85rem",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
                textTransform: "capitalize"
              }}
            >
              {type === "all" ? "Semua" : type}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline List */}
      <motion.div variants={containerVariants} initial="hidden" animate="visible" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {filteredVaccines.map((v) => {
          const log = logMap.get(v.id);
          const isDone = !!log?.givenAt;
          const isOverdue = !isDone && v.scheduleAge < ageMonths;
          const isUpcoming = !isDone && v.scheduleAge >= ageMonths && v.scheduleAge <= ageMonths + 1;

          return (
            <motion.div
              key={v.id}
              variants={itemVariants}
              className={`glass-card ${isDone ? 'card-mint' : isOverdue ? 'card-red' : isUpcoming ? 'card-amber' : ''}`}
              style={{ padding: "20px 24px", position: "relative", overflow: "hidden" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                {/* Status Icon */}
                <button
                  onClick={() => toggleVaccine(v.id, !isDone)}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0
                  }}
                >
                  {isDone ? (
                    <CheckCircle2 size={32} color="#34d399" />
                  ) : (
                    <Circle size={32} color={isOverdue ? "#f87171" : "rgba(255,255,255,0.1)"} />
                  )}
                </button>

                {/* Info */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.1rem", margin: 0, color: isDone ? "#34d399" : "#f0f4ff" }}>
                      {v.name}
                    </h3>
                    <span className={`badge ${v.type === 'wajib' ? 'badge-violet' : 'badge-amber'}`} style={{ fontSize: "0.65rem" }}>
                      {v.type}
                    </span>
                  </div>
                  
                  <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#8896b3", fontSize: "0.82rem" }}>
                      <Calendar size={14} />
                      Jadwal: {v.scheduleAge === 0 ? "Baru Lahir" : `${v.scheduleAge} Bulan`}
                    </div>
                    {isDone && log.givenAt && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#34d399", fontSize: "0.82rem", fontWeight: 600 }}>
                        <CheckCircle2 size={14} />
                        Diberikan: {new Date(log.givenAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </div>
                    )}
                    {isOverdue && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#f87171", fontSize: "0.82rem", fontWeight: 600 }}>
                        <AlertTriangle size={14} />
                        Terlewat! Segera konsultasi dokter
                      </div>
                    )}
                  </div>

                  <p style={{ color: "#8896b3", fontSize: "0.82rem", marginTop: 10, margin: "10px 0 0", lineHeight: 1.5 }}>
                    {v.description}
                  </p>
                </div>

                <div style={{ flexShrink: 0 }}>
                  <ChevronRight size={20} color="rgba(255,255,255,0.1)" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

function AlertTriangleIcon({ size, color }: { size: number, color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>
    </svg>
  );
}
