import { useState, useEffect } from "react";
import { s } from "../../styles";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return isMobile;
}

function EjercicioRow({ er, dia_id, onEliminar, onUpdate }) {
  const isMobile = useIsMobile();
  const [series, setSeries] = useState(er.series);
  const [reps, setReps] = useState(er.repeticiones);
  const [peso, setPeso] = useState(er.peso || "");
  const [editando, setEditando] = useState(false);

  const guardar = () => {
    onUpdate(er.id, dia_id, series, reps, peso || null);
    setEditando(false);
  };

  if (isMobile) {
    return (
      <tr style={{ borderBottom: "1px solid var(--border)" }}>
        <td style={{ padding: "10px 12px" }} colSpan={3}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {er.gif_url && (
              <img
                src={`/gifs/${er.gif_url}`}
                alt={er.nombre}
                style={{ width: "40px", height: "40px", borderRadius: "6px", objectFit: "cover", flexShrink: 0 }}
              />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ color: "var(--text-primary)", fontWeight: "500", fontSize: "13px", marginBottom: "4px" }}>
                {er.nombre}
              </p>
              {editando ? (
                <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                  <input
                    style={{ ...s.input, padding: "4px 8px", width: "60px", fontSize: "13px" }}
                    type="number"
                    value={series}
                    onChange={(e) => setSeries(e.target.value)}
                    placeholder="Series"
                  />
                  <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>series ×</span>
                  <input
                    style={{ ...s.input, padding: "4px 8px", width: "70px", fontSize: "13px" }}
                    value={reps}
                    onChange={(e) => setReps(e.target.value)}
                    placeholder="Reps"
                  />
                  <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>reps</span>
                  <input
                    style={{ ...s.input, padding: "4px 8px", width: "70px", fontSize: "13px" }}
                    value={peso}
                    onChange={(e) => setPeso(e.target.value)}
                    placeholder="kg"
                  />
                  <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>kg</span>
                </div>
              ) : (
                <p style={{ color: "var(--text-muted)", fontSize: "12px" }}>
                  {series} series × {reps} reps
                  {er.peso ? ` · ${er.peso} kg` : ""}
                </p>
              )}
            </div>
            <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
              {editando ? (
                <button
                  onClick={guardar}
                  style={{ ...s.btnSmall, color: "var(--success)", borderColor: "var(--success)", padding: "6px 10px" }}
                >
                  ✓
                </button>
              ) : (
                <button
                  onClick={() => setEditando(true)}
                  style={{ ...s.btnSmall, padding: "6px 10px" }}
                >
                  ✏️
                </button>
              )}
              <button
                onClick={() => onEliminar(er.id, dia_id)}
                style={{ ...s.btnDanger, padding: "6px 10px" }}
              >
                ✕
              </button>
            </div>
          </div>
        </td>
      </tr>
    );
  }

  // Desktop
  return (
    <tr
      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--bg-input)"}
      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
      style={{ transition: "background 0.15s" }}
    >
      <td style={s.td}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {er.gif_url && (
            <img
              src={`/gifs/${er.gif_url}`}
              alt={er.nombre}
              style={{ width: "36px", height: "36px", borderRadius: "6px", objectFit: "cover" }}
            />
          )}
          <span style={{ fontWeight: "500" }}>{er.nombre}</span>
        </div>
      </td>
      <td style={s.tdMuted}>{er.musculo_principal}</td>
      <td style={s.td}>
        {editando
          ? <input style={{ ...s.input, padding: "4px 8px", width: "60px" }} type="number" value={series} onChange={(e) => setSeries(e.target.value)} />
          : series
        }
      </td>
      <td style={s.td}>
        {editando
          ? <input style={{ ...s.input, padding: "4px 8px", width: "70px" }} value={reps} onChange={(e) => setReps(e.target.value)} />
          : reps
        }
      </td>
      <td style={s.td}>
        {editando
          ? <input style={{ ...s.input, padding: "4px 8px", width: "70px" }} value={peso} onChange={(e) => setPeso(e.target.value)} placeholder="—" />
          : (er.peso ? `${er.peso} kg` : <span style={{ color: "var(--text-muted)" }}>—</span>)
        }
      </td>
      <td style={s.td}>
        <div style={{ display: "flex", gap: "4px" }}>
          {editando
            ? <button onClick={guardar} style={{ ...s.btnSmall, color: "var(--success)", borderColor: "var(--success)" }}>✓</button>
            : <button onClick={() => setEditando(true)} style={s.btnSmall}>Editar</button>
          }
          <button onClick={() => onEliminar(er.id, dia_id)} style={s.btnDanger}>✕</button>
        </div>
      </td>
    </tr>
  );
}

export default EjercicioRow;