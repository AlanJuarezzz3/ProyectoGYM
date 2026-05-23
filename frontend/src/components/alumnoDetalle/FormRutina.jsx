import { s } from "../../styles";

function FormRutina({ nombre, descripcion, onNombre, onDescripcion, onGuardar, onCancelar, titulo }) {
  return (
    <div style={{ ...s.card, padding: "1.25rem", marginBottom: "1.5rem" }}>
      <p style={{ color: "var(--text-primary)", fontSize: "14px", fontWeight: "500", marginBottom: "1rem" }}>
        {titulo || "Rutina"}
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "1rem" }}>
        <div>
          <label style={s.label}>Nombre *</label>
          <input style={s.input} placeholder="Ej: Rutina fullbody" value={nombre} onChange={(e) => onNombre(e.target.value)} />
        </div>
        <div>
          <label style={s.label}>Descripción</label>
          <input style={s.input} placeholder="Opcional" value={descripcion} onChange={(e) => onDescripcion(e.target.value)} />
        </div>
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        <button onClick={onGuardar} style={s.btnPrimary}>Guardar</button>
        <button onClick={onCancelar} style={s.btnSecondary}>Cancelar</button>
      </div>
    </div>
  );
}

export default FormRutina;