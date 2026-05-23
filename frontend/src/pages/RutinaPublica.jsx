import { useState, useEffect } from "react";
import { useParams } from "@tanstack/react-router";

function RutinaPublica() {
  const { token } = useParams({ strict: false });
  const [rutina, setRutina] = useState(null);
  const [error, setError] = useState("");
  const [diasAbiertos, setDiasAbiertos] = useState({});

  useEffect(() => {
    const fetchRutina = async () => {
      try {
        const res = await fetch(`http://localhost:3000/rutinas/publica/${token}`);
        if (!res.ok) throw new Error("No encontrada");
        const data = await res.json();
        setRutina(data);
        if (data.dias?.length > 0) {
          setDiasAbiertos({ [data.dias[0].id]: true });
        }
      } catch {
        setError("No se encontró la rutina. El link puede ser incorrecto.");
      }
    };
    fetchRutina();
  }, [token]);

  const toggleDia = (id) => {
    setDiasAbiertos((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (error) return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "#0f0f13",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "2rem",
    }}>
      <div style={{
        backgroundColor: "#1f0f0f",
        border: "1px solid #3f1f1f",
        color: "#f87171",
        borderRadius: "12px",
        padding: "1.5rem",
        textAlign: "center",
        maxWidth: "400px",
      }}>
        <p style={{ fontSize: "16px", marginBottom: "8px" }}>😕 Rutina no encontrada</p>
        <p style={{ fontSize: "13px", opacity: 0.7 }}>{error}</p>
      </div>
    </div>
  );

  if (!rutina) return (
    <div style={{
      minHeight: "100vh", backgroundColor: "#0f0f13",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <p style={{ color: "#5e5a72", fontSize: "14px" }}>Cargando rutina...</p>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0f0f13", padding: "1.5rem 1rem", maxWidth: "600px", margin: "0 auto" }}>

      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{
          width: "44px", height: "44px",
          backgroundColor: "#7c3aed",
          borderRadius: "12px",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: "1rem",
        }}>
          <span style={{ color: "#fff", fontSize: "12px", fontWeight: "600" }}>GYM</span>
        </div>
        <h1 style={{ color: "#f1f0ff", fontSize: "22px", fontWeight: "600", marginBottom: "4px" }}>
          {rutina.alumno_nombre}
        </h1>
        <p style={{ color: "#8b5cf6", fontSize: "14px", fontWeight: "500" }}>{rutina.nombre}</p>
        {rutina.descripcion && (
          <p style={{ color: "#a09db8", fontSize: "13px", marginTop: "4px" }}>{rutina.descripcion}</p>
        )}
        <p style={{ color: "#5e5a72", fontSize: "12px", marginTop: "8px" }}>
          Actualizado: {new Date(rutina.actualizado_at).toLocaleDateString("es-AR")}
        </p>
      </div>

      {/* Días */}
      {rutina.dias?.length === 0 ? (
        <div style={{ color: "#5e5a72", fontSize: "14px", textAlign: "center", marginTop: "3rem" }}>
          Todavía no hay días cargados en esta rutina.
        </div>
      ) : (
        rutina.dias?.map((dia) => (
          <div key={dia.id} style={{
            backgroundColor: "#18181f",
            border: "1px solid #2a2a35",
            borderRadius: "12px",
            marginBottom: "12px",
            overflow: "hidden",
          }}>
            {/* Header día */}
            <button
              onClick={() => toggleDia(dia.id)}
              style={{
                width: "100%",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "1rem 1.25rem",
                background: "transparent", border: "none", cursor: "pointer",
                color: "#f1f0ff",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "16px" }}>📅</span>
                <span style={{ fontWeight: "500", fontSize: "15px" }}>{dia.nombre}</span>
                <span style={{
                  backgroundColor: "#1e1530",
                  color: "#a78bfa",
                  fontSize: "11px",
                  padding: "2px 8px",
                  borderRadius: "999px",
                }}>
                  {dia.ejercicios?.length || 0} ejercicios
                </span>
              </div>
              <span style={{ color: "#5e5a72", fontSize: "18px" }}>
                {diasAbiertos[dia.id] ? "▲" : "▼"}
              </span>
            </button>

            {/* Ejercicios */}
            {diasAbiertos[dia.id] && (
              <div style={{ borderTop: "1px solid #2a2a35" }}>
                {dia.ejercicios?.length === 0 ? (
                  <p style={{ color: "#5e5a72", fontSize: "13px", padding: "1rem 1.25rem" }}>
                    Sin ejercicios en este día.
                  </p>
                ) : (
                  dia.ejercicios.map((ej, index) => (
                    <div key={ej.id} style={{
                      display: "flex", gap: "14px", alignItems: "flex-start",
                      padding: "1rem 1.25rem",
                      borderBottom: index < dia.ejercicios.length - 1 ? "1px solid #2a2a35" : "none",
                    }}>
                      {/* GIF */}
                      {ej.gif_url ? (
                        <img
                          src={`/gifs/${ej.gif_url}`}
                          alt={ej.nombre}
                          style={{ width: "72px", height: "72px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }}
                        />
                      ) : (
                        <div style={{
                          width: "72px", height: "72px", borderRadius: "8px",
                          backgroundColor: "#1e1e27", flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: "#5e5a72", fontSize: "20px",
                        }}>💪</div>
                      )}

                      {/* Info */}
                      <div style={{ flex: 1 }}>
                        <p style={{ color: "#f1f0ff", fontWeight: "500", fontSize: "15px", marginBottom: "4px" }}>
                          {ej.nombre}
                        </p>
                        <p style={{ color: "#a09db8", fontSize: "12px", marginBottom: "8px" }}>
                          {ej.musculo_principal}
                          {ej.equipamiento && ` · ${ej.equipamiento}`}
                        </p>
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                          <span style={{
                            backgroundColor: "#1e1530", color: "#a78bfa",
                            fontSize: "12px", padding: "3px 10px", borderRadius: "999px", fontWeight: "500",
                          }}>
                            {ej.series} series
                          </span>
                          <span style={{
                            backgroundColor: "#0f1f18", color: "#34d399",
                            fontSize: "12px", padding: "3px 10px", borderRadius: "999px", fontWeight: "500",
                          }}>
                            {ej.repeticiones} reps
                          </span>
                          {ej.peso && (
                            <span style={{
                              backgroundColor: "#1a1a2e", color: "#818cf8",
                              fontSize: "12px", padding: "3px 10px", borderRadius: "999px", fontWeight: "500",
                            }}>
                              🏋️ {ej.peso} kg
                            </span>
                          )}
                        </div>
                        {ej.notas && (
                          <p style={{ color: "#5e5a72", fontSize: "12px", marginTop: "6px", fontStyle: "italic" }}>
                            📝 {ej.notas}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ))
      )}

      {/* Footer */}
      <div style={{ textAlign: "center", marginTop: "2rem", paddingBottom: "2rem" }}>
        <p style={{ color: "#5e5a72", fontSize: "12px" }}>Sistema Gym 💪</p>
      </div>
    </div>
  );
}

export default RutinaPublica;