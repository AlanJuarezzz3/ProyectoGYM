import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import api from "../api/axios";
import { s } from "../styles";
import ConfirmModal from "../components/ConfirmModal";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return isMobile;
}

function Alumnos() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [alumnos, setAlumnos] = useState([]);
  const [busqueda, setBusqueda] = useState("");  // ← NUEVO
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");

  // ← NUEVO: filtra en tiempo real por nombre
  const alumnosFiltrados = alumnos.filter((a) =>
    a.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const fetchAlumnos = async () => {
    try {
      const res = await api.get("/alumnos");
      setAlumnos(res.data);
    } catch {
      setError("Error al cargar alumnos");
    }
  };

  useEffect(() => {
    fetchAlumnos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCrear = async () => {
    if (!nombre) return setError("El nombre es obligatorio");
    try {
      await api.post("/alumnos", { nombre, telefono, email });
      setNombre(""); setTelefono(""); setEmail("");
      setError(""); setShowForm(false);
      fetchAlumnos();
    } catch {
      setError("Error al crear alumno");
    }
  };

  const handleEliminar = (id, nombre) => {
    setConfirm({
      titulo: "Eliminar alumno",
      mensaje: `¿Estás seguro que querés eliminar a "${nombre}"? Esta acción no se puede deshacer.`,
      accion: async () => {
        try {
          await api.delete(`/alumnos/${id}`);
          fetchAlumnos();
        } catch (err) {
          setError(err.response?.data?.mensaje || "Error al eliminar alumno");
        }
      },
    });
  };

  const handleWhatsApp = (alumno) => {
    const link = `${window.location.origin}/rutina/${alumno.token}`;
    const mensaje = `Hola ${alumno.nombre}! 💪 Acá está tu rutina personalizada: ${link}`;
    window.open(`https://wa.me/${alumno.telefono}?text=${encodeURIComponent(mensaje)}`, "_blank");
  };

  return (
    <div style={{ padding: isMobile ? "1rem" : "2rem" }}>
      {confirm && (
        <ConfirmModal
          titulo={confirm.titulo}
          mensaje={confirm.mensaje}
          onConfirmar={() => { confirm.accion(); setConfirm(null); }}
          onCancelar={() => setConfirm(null)}
        />
      )}

      {/* ← HEADER modificado: título + buscador + botón */}
      <div style={{
        display: "flex",
        alignItems: isMobile ? "flex-start" : "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
        marginBottom: "1.5rem",
      }}>
        <div>
          <h2 style={{ ...s.title, fontSize: isMobile ? "20px" : "24px" }}>Alumnos</h2>
          <p style={{ ...s.subtitle, fontSize: "14px" }}>
            {alumnosFiltrados.length === alumnos.length
              ? `${alumnos.length} alumnos en total`
              : `${alumnosFiltrados.length} de ${alumnos.length} alumnos`}
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", flex: isMobile ? "1 1 100%" : "unset" }}>
          <input
            style={{
              ...s.input,
              width: isMobile ? "100%" : "220px",
              fontSize: "14px",
            }}
            placeholder="Buscar por nombre..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          {!showForm && (
            <button onClick={() => setShowForm(true)} style={s.btnPrimary}>
              + Agregar
            </button>
          )}
        </div>
      </div>

      {error && <div style={{ ...s.error, marginBottom: "1rem" }}>{error}</div>}

      {showForm && (
        <div style={{ ...s.card, padding: "1.25rem", marginBottom: "1.5rem" }}>
          <p style={{ color: "var(--text-primary)", fontSize: "14px", fontWeight: "500", marginBottom: "1rem" }}>
            Nuevo alumno
          </p>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr 1fr", gap: "12px", marginBottom: "1rem" }}>
            <div>
              <label style={s.label}>Nombre *</label>
              <input style={s.input} placeholder="Juan Pérez" value={nombre} onChange={(e) => setNombre(e.target.value)} />
            </div>
            <div>
              <label style={s.label}>Teléfono</label>
              <input style={s.input} placeholder="5491155556666" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
            </div>
            <div>
              <label style={s.label}>Email</label>
              <input style={s.input} placeholder="juan@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={handleCrear} style={s.btnPrimary}>Guardar</button>
            <button onClick={() => { setShowForm(false); setError(""); }} style={s.btnSecondary}>Cancelar</button>
          </div>
        </div>
      )}

      {/* Mobile: cards */}
      {isMobile ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {alumnosFiltrados.map((a) => (  // ← alumnosFiltrados en lugar de alumnos
            <div key={a.id} style={{ ...s.card, padding: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{
                    width: "36px", height: "36px", borderRadius: "50%",
                    backgroundColor: "var(--accent-light)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "14px", fontWeight: "600", color: "var(--accent-text)", flexShrink: 0,
                  }}>
                    {a.nombre.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p style={{ color: "var(--text-primary)", fontWeight: "500", fontSize: "15px" }}>{a.nombre}</p>
                    <p style={{ color: "var(--text-muted)", fontSize: "12px" }}>{a.telefono || a.email || "Sin contacto"}</p>
                  </div>
                </div>
                <span style={a.activo ? s.badgeSuccess : s.badgeMuted}>
                  {a.activo ? "Activo" : "Inactivo"}
                </span>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  onClick={() => navigate({ to: `/alumnos/${a.id}` })}
                  style={{ ...s.btnPrimary, fontSize: "13px", padding: "7px 14px", flex: 1 }}
                >
                  Gestionar
                </button>
                <button
                  onClick={() => handleWhatsApp(a)}
                  style={{ ...s.btnSmall, color: "var(--success)", borderColor: "var(--success)", fontSize: "13px", padding: "7px 14px", flex: 1 }}
                >
                  WhatsApp
                </button>
                <button
                  onClick={() => handleEliminar(a.id, a.nombre)}
                  style={{ ...s.btnDanger, fontSize: "13px", padding: "7px 14px" }}
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
          {alumnosFiltrados.length === 0 && busqueda && (
            <p style={{ ...s.muted, textAlign: "center", marginTop: "2rem" }}>
              No se encontraron alumnos con "{busqueda}"
            </p>
          )}
        </div>
      ) : (
        /* Desktop: tabla */
        <div style={{ ...s.card, overflow: "hidden" }}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>ID</th>
                <th style={s.th}>Nombre</th>
                <th style={s.th}>Teléfono</th>
                <th style={s.th}>Email</th>
                <th style={s.th}>Estado</th>
                <th style={s.th}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {alumnosFiltrados.map((a) => (  // ← alumnosFiltrados en lugar de alumnos
                <tr key={a.id}
                  style={{ transition: "background 0.15s" }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--bg-input)"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                >
                  <td style={s.tdMuted}>{a.id}</td>
                  <td style={s.td}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div style={{
                        width: "30px", height: "30px", borderRadius: "50%",
                        backgroundColor: "var(--accent-light)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "13px", fontWeight: "600", color: "var(--accent-text)",
                      }}>
                        {a.nombre.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: "500", color: "var(--text-primary)" }}>{a.nombre}</span>
                    </div>
                  </td>
                  <td style={s.td}>{a.telefono || <span style={s.muted}>—</span>}</td>
                  <td style={s.td}>{a.email || <span style={s.muted}>—</span>}</td>
                  <td style={s.td}>
                    <span style={a.activo ? s.badgeSuccess : s.badgeMuted}>
                      {a.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td style={s.td}>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button onClick={() => navigate({ to: `/alumnos/${a.id}` })} style={{ ...s.btnSmall, color: "var(--accent-text)", borderColor: "var(--accent)" }}>
                        Gestionar
                      </button>
                      <button onClick={() => handleWhatsApp(a)} style={{ ...s.btnSmall, color: "var(--success)", borderColor: "var(--success)" }}>
                        WhatsApp
                      </button>
                      <button onClick={() => handleEliminar(a.id, a.nombre)} style={s.btnDanger}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
              {alumnosFiltrados.length === 0 && busqueda && (
                <tr>
                  <td colSpan={6} style={{ ...s.tdMuted, textAlign: "center", padding: "2rem" }}>
                    No se encontraron alumnos con "{busqueda}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Alumnos;