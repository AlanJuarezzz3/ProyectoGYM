import { s } from "../../styles";

function FormEditarDatos({ nombre, telefono, email, activo, onNombre, onTelefono, onEmail, onActivo, onGuardar, onCancelar }) {
  return (
    <div style={{ ...s.card, padding: "1.25rem", marginBottom: "1.5rem" }}>
      <p style={{ color: "var(--text-primary)", fontSize: "14px", fontWeight: "500", marginBottom: "1rem" }}>
        Editar datos del alumno
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "12px", marginBottom: "1rem" }}>
        <div>
          <label style={s.label}>Nombre</label>
          <input style={s.input} value={nombre} onChange={(e) => onNombre(e.target.value)} />
        </div>
        <div>
          <label style={s.label}>Teléfono</label>
          <input style={s.input} value={telefono} onChange={(e) => onTelefono(e.target.value)} />
        </div>
        <div>
          <label style={s.label}>Email</label>
          <input style={s.input} value={email} onChange={(e) => onEmail(e.target.value)} />
        </div>
        <div>
          <label style={s.label}>Estado</label>
          <select style={{ ...s.select, width: "100%" }} value={activo} onChange={(e) => onActivo(Number(e.target.value))}>
            <option value={1}>Activo</option>
            <option value={0}>Inactivo</option>
          </select>
        </div>
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        <button onClick={onGuardar} style={s.btnPrimary}>Guardar</button>
        <button onClick={onCancelar} style={s.btnSecondary}>Cancelar</button>
      </div>
    </div>
  );
}

export default FormEditarDatos;