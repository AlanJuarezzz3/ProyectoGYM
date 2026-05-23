import { useState, useEffect } from "react";
import { useParams, useNavigate } from "@tanstack/react-router";
import api from "../api/axios";
import { s } from "../styles";
import ConfirmModal from "../components/ConfirmModal";
import FormEditarDatos from "../components/alumnoDetalle/FormEditarDatos";
import FormRutina from "../components/alumnoDetalle/FormRutina";
import DiaCard from "../components/alumnoDetalle/DiaCard";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return isMobile;
}

function AlumnoDetalle() {
  const { id } = useParams({ strict: false });
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const [alumno, setAlumno] = useState(null);
  const [rutina, setRutina] = useState(null);
  const [dias, setDias] = useState([]);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(null);

  const [editandoDatos, setEditandoDatos] = useState(false);
  const [editNombre, setEditNombre] = useState("");
  const [editTelefono, setEditTelefono] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editActivo, setEditActivo] = useState(1);

  const [showFormRutina, setShowFormRutina] = useState(false);
  const [rutinaNombre, setRutinaNombre] = useState("");
  const [rutinaDesc, setRutinaDesc] = useState("");
  const [editandoRutina, setEditandoRutina] = useState(false);

  const [showFormDia, setShowFormDia] = useState(false);
  const [diaNombre, setDiaNombre] = useState("");

  const [ejerciciosPorDia, setEjerciciosPorDia] = useState({});
  const [ejerciciosBiblioteca, setEjerciciosBiblioteca] = useState([]);
  const [showSelectorDia, setShowSelectorDia] = useState(null);
  const [filtroMusculo, setFiltroMusculo] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [musculos, setMusculos] = useState([]);

  const fetchAlumno = async () => {
    try {
      const res = await api.get("/alumnos");
      const found = res.data.find((a) => a.id === parseInt(id));
      if (found) setAlumno(found);
    } catch {
      setError("Error al cargar alumno");
    }
  };

  const fetchRutina = async () => {
    try {
      const res = await api.get(`/rutinas/alumno/${id}`);
      setRutina(res.data);
      fetchDias(res.data.id);
    } catch (err) {
      if (err.response?.status === 404) setRutina(null);
    }
  };

  const fetchDias = async (rutina_id) => {
    try {
      const res = await api.get(`/dias/rutina/${rutina_id}`);
      setDias(res.data);
      res.data.forEach((dia) => fetchEjerciciosDia(dia.id));
    } catch {
      setDias([]);
    }
  };

  const fetchEjerciciosDia = async (dia_id) => {
    try {
      const res = await api.get(`/ejercicios-rutina/dia/${dia_id}`);
      setEjerciciosPorDia((prev) => ({ ...prev, [dia_id]: res.data }));
    } catch {
      setEjerciciosPorDia((prev) => ({ ...prev, [dia_id]: [] }));
    }
  };

  const fetchBiblioteca = async (musculo = "") => {
    try {
      const url = musculo ? `/ejercicios?musculo=${musculo}` : "/ejercicios";
      const res = await api.get(url);
      setEjerciciosBiblioteca(res.data);
    } catch {
      setEjerciciosBiblioteca([]);
    }
  };

  const fetchMusculos = async () => {
    try {
      const res = await api.get("/ejercicios/musculos");
      setMusculos(res.data);
    } catch {
      setMusculos([]);
    }
  };

  useEffect(() => {
    fetchAlumno();
    fetchRutina();
    fetchMusculos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleGuardarDatos = async () => {
    try {
      await api.put(`/alumnos/${id}`, { nombre: editNombre, telefono: editTelefono, email: editEmail, activo: editActivo });
      setEditandoDatos(false);
      fetchAlumno();
    } catch {
      setError("Error al actualizar datos del alumno");
    }
  };

  const handleCrearRutina = async () => {
    if (!rutinaNombre) return setError("El nombre de la rutina es obligatorio");
    try {
      await api.post("/rutinas", { alumno_id: id, nombre: rutinaNombre, descripcion: rutinaDesc });
      setShowFormRutina(false); setRutinaNombre(""); setRutinaDesc(""); setError("");
      fetchRutina();
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al crear rutina");
    }
  };

  const handleGuardarRutina = async () => {
    if (!rutinaNombre) return setError("El nombre es obligatorio");
    try {
      await api.put(`/rutinas/${rutina.id}`, { nombre: rutinaNombre, descripcion: rutinaDesc });
      setEditandoRutina(false); setError("");
      fetchRutina();
    } catch {
      setError("Error al actualizar rutina");
    }
  };

  const handleAgregarDia = async () => {
    if (!diaNombre) return setError("El nombre del día es obligatorio");
    try {
      await api.post("/dias", { rutina_id: rutina.id, nombre: diaNombre, orden: dias.length + 1 });
      setDiaNombre(""); setShowFormDia(false); setError("");
      fetchDias(rutina.id);
    } catch {
      setError("Error al agregar día");
    }
  };

  const handleEliminarDia = (dia_id, nombre) => {
    setConfirm({
      titulo: "Eliminar día",
      mensaje: `¿Eliminar "${nombre}"? Se perderán todos sus ejercicios.`,
      accion: async () => {
        try {
          await api.delete(`/dias/${dia_id}`);
          fetchDias(rutina.id);
        } catch {
          setError("Error al eliminar día");
        }
      },
    });
  };

  const handleAgregarEjercicio = async (dia_id, ejercicio_id) => {
    try {
      await api.post("/ejercicios-rutina", { dia_id, ejercicio_id, series: 3, repeticiones: "10" });
      fetchEjerciciosDia(dia_id);
    } catch {
      setError("Error al agregar ejercicio");
    }
  };

  const handleEliminarEjercicio = async (er_id, dia_id) => {
    try {
      await api.delete(`/ejercicios-rutina/${er_id}`);
      fetchEjerciciosDia(dia_id);
    } catch {
      setError("Error al eliminar ejercicio");
    }
  };

  // ← ÚNICO CAMBIO: agrega peso como parámetro y lo incluye en el PUT
  const handleUpdateEjercicio = async (er_id, dia_id, series, repeticiones, peso) => {
    try {
      await api.put(`/ejercicios-rutina/${er_id}`, { series, repeticiones, peso: peso || null });
      fetchEjerciciosDia(dia_id);
    } catch {
      setError("Error al actualizar ejercicio");
    }
  };

  const handleFiltroMusculo = (musculo) => {
    setFiltroMusculo(musculo);
    setBusqueda("");
    fetchBiblioteca(musculo);
  };

  const abrirSelector = (dia_id) => {
    setShowSelectorDia(dia_id);
    setFiltroMusculo("");
    setBusqueda("");
    fetchBiblioteca();
  };

  if (!alumno) return (
    <div style={{ padding: "2rem", color: "var(--text-muted)" }}>Cargando...</div>
  );

  return (
    <div style={{ padding: isMobile ? "1rem" : "2rem", maxWidth: "900px" }}>
      {confirm && (
        <ConfirmModal
          titulo={confirm.titulo}
          mensaje={confirm.mensaje}
          onConfirmar={() => { confirm.accion(); setConfirm(null); }}
          onCancelar={() => setConfirm(null)}
        />
      )}

      {/* Header */}
      <div style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
          <button onClick={() => navigate({ to: "/alumnos" })} style={{ ...s.btnSecondary, padding: "6px 12px", fontSize: "13px" }}>
            ← Volver
          </button>
          <span style={{ ...(alumno.activo ? s.badgeSuccess : s.badgeMuted) }}>
            {alumno.activo ? "Activo" : "Inactivo"}
          </span>
          <button
            onClick={() => { setEditandoDatos(true); setEditNombre(alumno.nombre); setEditTelefono(alumno.telefono || ""); setEditEmail(alumno.email || ""); setEditActivo(alumno.activo); }}
            style={{ ...s.btnSmall, marginLeft: "auto", fontSize: "13px" }}
          >
            Editar datos
          </button>
        </div>
        <h2 style={{ ...s.title, fontSize: isMobile ? "20px" : "22px" }}>{alumno.nombre}</h2>
        <p style={s.subtitle}>{alumno.email || alumno.telefono || "Sin datos de contacto"}</p>
      </div>

      {editandoDatos && (
        <FormEditarDatos
          nombre={editNombre} telefono={editTelefono} email={editEmail} activo={editActivo}
          onNombre={setEditNombre} onTelefono={setEditTelefono} onEmail={setEditEmail} onActivo={setEditActivo}
          onGuardar={handleGuardarDatos}
          onCancelar={() => setEditandoDatos(false)}
        />
      )}

      {error && <div style={{ ...s.error, marginBottom: "1rem" }}>{error}</div>}

      {!rutina ? (
        <div style={{ ...s.card, padding: "1.5rem", marginBottom: "1.5rem" }}>
          {!showFormRutina ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <p style={s.subtitle}>Este alumno no tiene rutina asignada todavía.</p>
              <button onClick={() => setShowFormRutina(true)} style={s.btnPrimary}>+ Crear rutina</button>
            </div>
          ) : (
            <FormRutina
              titulo="Nueva rutina"
              nombre={rutinaNombre} descripcion={rutinaDesc}
              onNombre={setRutinaNombre} onDescripcion={setRutinaDesc}
              onGuardar={handleCrearRutina}
              onCancelar={() => setShowFormRutina(false)}
            />
          )}
        </div>
      ) : (
        <>
          {/* Header rutina */}
          <div style={{ ...s.card, padding: "1.25rem", marginBottom: "1.5rem" }}>
            {!editandoRutina ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                <div style={{ minWidth: 0 }}>
                  <p style={{ color: "var(--text-primary)", fontWeight: "500", fontSize: "15px", marginBottom: "2px" }}>{rutina.nombre}</p>
                  {rutina.descripcion && <p style={s.subtitle}>{rutina.descripcion}</p>}
                </div>
                <button
                  onClick={() => { setEditandoRutina(true); setRutinaNombre(rutina.nombre); setRutinaDesc(rutina.descripcion || ""); }}
                  style={{ ...s.btnSmall, flexShrink: 0 }}
                >
                  Editar
                </button>
              </div>
            ) : (
              <FormRutina
                titulo="Editar rutina"
                nombre={rutinaNombre} descripcion={rutinaDesc}
                onNombre={setRutinaNombre} onDescripcion={setRutinaDesc}
                onGuardar={handleGuardarRutina}
                onCancelar={() => setEditandoRutina(false)}
              />
            )}
          </div>

          {/* Días */}
          {dias.map((dia) => (
            <DiaCard
              key={dia.id}
              dia={dia}
              ejercicios={ejerciciosPorDia[dia.id]}
              showSelector={showSelectorDia === dia.id}
              musculos={musculos}
              filtroMusculo={filtroMusculo}
              busqueda={busqueda}
              ejerciciosBiblioteca={ejerciciosBiblioteca}
              onAbrirSelector={() => abrirSelector(dia.id)}
              onFiltroMusculo={handleFiltroMusculo}
              onBusqueda={setBusqueda}
              onAgregarEjercicio={handleAgregarEjercicio}
              onEliminarEjercicio={handleEliminarEjercicio}
              onUpdateEjercicio={handleUpdateEjercicio}
              onEliminarDia={() => handleEliminarDia(dia.id, dia.nombre)}
              onCerrarSelector={() => { setShowSelectorDia(null); setBusqueda(""); setFiltroMusculo(""); }}
            />
          ))}

          {/* Agregar día */}
          {!showFormDia ? (
            <button onClick={() => setShowFormDia(true)} style={{ ...s.btnSecondary, marginTop: "0.5rem", width: isMobile ? "100%" : "auto" }}>
              + Agregar día
            </button>
          ) : (
            <div style={{ ...s.card, padding: "1.25rem", marginTop: "0.5rem" }}>
              <label style={s.label}>Nombre del día</label>
              <input
                style={{ ...s.input, marginBottom: "10px" }}
                placeholder="Ej: Día 1 — Pecho y Tríceps"
                value={diaNombre}
                onChange={(e) => setDiaNombre(e.target.value)}
              />
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={handleAgregarDia} style={s.btnPrimary}>Guardar</button>
                <button onClick={() => { setShowFormDia(false); setDiaNombre(""); }} style={s.btnSecondary}>Cancelar</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default AlumnoDetalle;