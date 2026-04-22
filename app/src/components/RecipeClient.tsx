"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Utensils, Clock, Flame, ChefHat, Search, Filter, ChevronRight, BookOpen, Heart, Sparkles, RefreshCw } from "lucide-react";

type Recipe = {
  id: string;
  title: string;
  ageMinMonths: number;
  ageMaxMonths: number;
  category: string;
  ingredients: string;
  instructions: string;
  calories: number | null;
  prepTime: number | null;
  imageUrl: string | null;
};

type Props = {
  initialRecipes: Recipe[];
  childId: string;
  childName: string;
  ageMonths: number;
};

const categoryLabels: Record<string, string> = {
  sarapan: "☕ Sarapan",
  siang: "☀️ Makan Siang",
  malam: "🌙 Makan Malam",
  snack: "🍪 Selingan",
};

const PARENTING_TIPS = [
  "Protein hewani (telur, ayam, hati) sangat penting untuk mencegah stunting.",
  "Zat besi dalam daging merah membantu perkembangan otak anak lebih maksimal.",
  "Makan bersama keluarga tanpa gadget meningkatkan nafsu makan si kecil.",
  "Perkenalkan satu jenis makanan baru secara bertahap untuk deteksi alergi.",
  "Anak usia di bawah 1 tahun belum membutuhkan tambahan gula dan garam.",
  "Tekstur makanan harus naik secara bertahap agar kemampuan mengunyah terlatih."
];

export default function RecipeClient({ initialRecipes, childId, childName, ageMonths }: Props) {
  const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentTip, setCurrentTip] = useState(0);

  // Cycle tips during loading
  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      interval = setInterval(() => {
        setCurrentTip((prev) => (prev + 1) % PARENTING_TIPS.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  const filteredRecipes = recipes.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         r.ingredients.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || r.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  async function generateWithAI() {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/recipes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childId, ageMonths }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Add new recipe to the top of the list
      setRecipes([data.recipe, ...recipes]);
      setSelectedRecipe(data.recipe);
    } catch (err: any) {
      alert("Gagal generate resep: " + err.message);
    } finally {
      setIsGenerating(false);
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", paddingBottom: 60 }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(251,191,36,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Utensils size={22} color="#fbbf24" />
          </div>
          <h1 style={{ fontFamily: "Nunito", fontSize: "2rem", fontWeight: 900, margin: 0, background: "linear-gradient(135deg, #f0f4ff, #fbbf24)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Menu Sehat {childName}
          </h1>
        </div>
        <p style={{ color: "var(--color-text-secondary)", fontSize: "0.95rem", fontFamily: "Inter" }}>
          Inspirasi masakan bergizi sesuai tahap tumbuh kembang si kecil.
        </p>
      </motion.div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 16, marginBottom: 32, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 280 }}>
          <Search size={18} color="var(--color-text-muted)" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="text"
            placeholder="Cari bahan atau nama masakan..."
            className="input-field"
            style={{ paddingLeft: 44 }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button
          onClick={generateWithAI}
          disabled={isGenerating}
          className="btn-primary"
          style={{ 
            background: "linear-gradient(135deg, #fbbf24, #f59e0b)", 
            color: "#1a1a1a", 
            border: "none",
            boxShadow: "0 4px 15px rgba(251, 191, 36, 0.3)",
            height: isGenerating ? "auto" : "48px",
            minWidth: "200px"
          }}
        >
          {isGenerating ? (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "4px 0" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <RefreshCw size={18} style={{ animation: "spin 1s linear infinite" }} />
                <span style={{ fontWeight: 800 }}>Meracik Menu...</span>
              </div>
              <motion.p 
                key={currentTip}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ fontSize: "0.65rem", fontWeight: 600, margin: 0, opacity: 0.9, fontStyle: "italic", maxWidth: "180px", lineHeight: 1.2 }}
              >
                💡 {PARENTING_TIPS[currentTip]}
              </motion.p>
            </motion.div>
          ) : (
            <>
              <Sparkles size={18} />
              <span style={{ fontWeight: 800 }}>Generate Resep AI</span>
            </>
          )}
        </button>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
          <button
            onClick={() => setSelectedCategory("all")}
            className={`badge ${selectedCategory === "all" ? "badge-amber" : ""}`}
            style={{ cursor: "pointer", border: "1px solid rgba(251,191,36,0.3)", padding: "8px 16px" }}
          >
            Semua
          </button>
          {Object.entries(categoryLabels).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setSelectedCategory(id)}
              className={`badge ${selectedCategory === id ? "badge-amber" : ""}`}
              style={{ cursor: "pointer", border: "1px solid rgba(251,191,36,0.3)", padding: "8px 16px", whiteSpace: "nowrap" }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 24 }}>
        <AnimatePresence mode="popLayout">
          {filteredRecipes.map((recipe) => (
            <motion.div
              key={recipe.id}
              layout
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card card-amber"
              style={{ cursor: "pointer", padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}
              onClick={() => setSelectedRecipe(recipe)}
            >
              <div style={{ padding: 24, flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <span className="badge badge-amber" style={{ fontSize: "0.65rem" }}>
                    {categoryLabels[recipe.category] || recipe.category}
                  </span>
                  <div style={{ display: "flex", gap: 4 }}>
                    <Heart size={16} color="#8896b3" />
                  </div>
                </div>
                
                <h3 style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: "1.2rem", margin: "0 0 12px", color: "var(--color-text-primary)" }}>
                  {recipe.title}
                </h3>

                <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#8896b3", fontSize: "0.78rem" }}>
                    <Clock size={14} />
                    {recipe.prepTime} min
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#8896b3", fontSize: "0.78rem" }}>
                    <Flame size={14} />
                    {recipe.calories} kkal
                  </div>
                </div>

                <p style={{ color: "var(--color-text-secondary)", fontSize: "0.85rem", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.6 }}>
                  {recipe.ingredients}
                </p>
              </div>
              
              <div style={{ padding: "12px 24px", background: "rgba(255,255,255,0.03)", borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "0.75rem", color: "#fbbf24", fontWeight: 700, fontFamily: "Nunito" }}>
                  Lihat Resep
                </span>
                <ChevronRight size={16} color="#fbbf24" />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Recipe Modal */}
      <AnimatePresence>
        {selectedRecipe && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
            onClick={() => setSelectedRecipe(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-card"
              style={{ maxWidth: 600, width: "100%", maxHeight: "90vh", overflowY: "auto", padding: 32, position: "relative" }}
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedRecipe(null)}
                style={{ position: "absolute", right: 20, top: 20, background: "none", border: "none", color: "#8896b3", cursor: "pointer", fontSize: "1.5rem" }}
              >
                ✕
              </button>

              <div style={{ marginBottom: 24 }}>
                <span className="badge badge-amber" style={{ marginBottom: 12 }}>
                  {categoryLabels[selectedRecipe.category]}
                </span>
                <h2 style={{ fontFamily: "Nunito", fontSize: "1.8rem", fontWeight: 900, margin: 0 }}>
                  {selectedRecipe.title}
                </h2>
                <div style={{ display: "flex", gap: 20, marginTop: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#8896b3" }}>
                    <Clock size={16} /> {selectedRecipe.prepTime} Menit
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#8896b3" }}>
                    <Flame size={16} /> {selectedRecipe.calories} kkal
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#8896b3" }}>
                    <ChefHat size={16} /> {selectedRecipe.ageMinMonths}-{selectedRecipe.ageMaxMonths} bln
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <h4 style={{ fontFamily: "Nunito", fontWeight: 800, color: "#fbbf24", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                  <BookOpen size={18} /> Bahan-bahan
                </h4>
                <p style={{ color: "#1e293b", lineHeight: 1.7, fontSize: "0.95rem", background: "rgba(13, 148, 136, 0.05)", padding: 16, borderRadius: 12, fontWeight: 500 }}>
                  {selectedRecipe.ingredients}
                </p>
              </div>

              <div>
                <h4 style={{ fontFamily: "Nunito", fontWeight: 800, color: "#d97706", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                  <ChefHat size={18} /> Cara Membuat
                </h4>
                <p style={{ color: "#334155", lineHeight: 1.8, fontSize: "0.95rem", fontWeight: 500 }}>
                  {selectedRecipe.instructions}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
