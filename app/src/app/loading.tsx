import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div style={{ 
      height: "80vh", 
      display: "flex", 
      flexDirection: "column",
      alignItems: "center", 
      justifyContent: "center",
      gap: 16,
      color: "var(--color-primary)"
    }}>
      <div className="animate-spin" style={{ 
        width: 40, 
        height: 40, 
        border: "3px solid rgba(13, 148, 136, 0.1)", 
        borderTopColor: "var(--color-primary)", 
        borderRadius: "50%" 
      }} />
      <span style={{ 
        fontFamily: "Nunito", 
        fontWeight: 700, 
        fontSize: "0.9rem",
        opacity: 0.7 
      }}>Memuat ParenTech...</span>
    </div>
  );
}
