import { useEffect, useState } from "react";
import { s } from "../../styles";
import EjercicioRow from "./EjercicioRow";
import SelectorEjercicios from "./SelectorEjercicios";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return isMobile;
}

function DiaCard({ dia, ejercicios, showSelector, musculos, filtroMusculo, busqueda, ejerciciosBiblioteca, onAbrirSelector, onFiltroMusculo, onBusqueda, onAgregarEjercicio, onEliminarEjercicio, onUpdateEjercicio, onEliminarDia, onCerrarSelector }) {
  const isMobile = useIsMobile();

  return (
    <div style={{ ...s.card, marginBottom: "1rem", overflow: "hidden" }}>
      {/* Header día */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: isMobile ? "0.75rem 1rem" : "1rem 1.25rem",
        borderBottom: "1px solid var(--border)",
        flexWrap: "wrap",
        gap: "8px",
      }}>
        <p style={{ color: "var(--text-primary)", fontWeight: "500", fontSize: isMobile ? "14px" : "15px" }}>
          📅 {dia.nombre}
        </p>
        <div style={{ display: "flex", gap: "6px" }}>
          <button
            onClick={onAbrirSelector}
            style={{ ...s.btnSmall, fontSize: "13px", padding: isMobile ? "6px 12px" : "4px 12px" }}
          >
            + Ejercicio
          </button>
          <button
            onClick={onEliminarDia}
            style={{ ...s.btnDanger, fontSize: "13px", padding: isMobile ? "6px 12px" : "4px 12px" }}
          >
            Eliminar
          </button>
        </div>
      </div>

      {showSelector && (
        <SelectorEjercicios
          ejercicios={ejerciciosBiblioteca}
          musculos={musculos}
          filtroMusculo={filtroMusculo}
          busqueda={busqueda}
          onFiltroMusculo={onFiltroMusculo}
          onBusqueda={onBusqueda}
          onAgregar={(ejercicio_id) => onAgregarEjercicio(dia.id, ejercicio_id)}
          onCerrar={onCerrarSelector}
        />
      )}

      {(ejercicios || []).length === 0 ? (
        <p style={{ ...s.muted, padding: "1rem 1.25rem" }}>Sin ejercicios todavía.</p>
      ) : (
        <table style={s.table}>
          {!isMobile && (
            <thead>
              <tr>
                <th style={s.th}>Ejercicio</th>
                <th style={s.th}>Músculo</th>
                <th style={{ ...s.th, width: "80px" }}>Series</th>
                <th style={{ ...s.th, width: "100px" }}>Reps</th>
                <th style={{ ...s.th, width: "90px" }}>Peso</th>
                <th style={{ ...s.th, width: "80px" }}></th>
              </tr>
            </thead>
          )}
          <tbody>
            {(ejercicios || []).map((er) => (
              <EjercicioRow
                key={er.id}
                er={er}
                dia_id={dia.id}
                onEliminar={onEliminarEjercicio}
                onUpdate={onUpdateEjercicio}
              />
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default DiaCard;