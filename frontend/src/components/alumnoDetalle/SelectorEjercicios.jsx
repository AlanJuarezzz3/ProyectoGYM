import { s } from "../../styles";

function SelectorEjercicios({ ejercicios, musculos, filtroMusculo, busqueda, onFiltroMusculo, onBusqueda, onAgregar, onCerrar }) {
  return (
    <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)", backgroundColor: "var(--bg-input)" }}>
      <div style={{ display: "flex", gap: "8px", marginBottom: "10px", alignItems: "center" }}>
        <input
          style={{ ...s.input, maxWidth: "280px" }}
          placeholder="Buscar ejercicio..."
          value={busqueda}
          onChange={(e) => onBusqueda(e.target.value)}
          autoFocus
        />
        <button onClick={onCerrar} style={s.btnSecondary}>Cerrar</button>
      </div>

      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "12px" }}>
        <button
          onClick={() => onFiltroMusculo("")}
          style={{
            ...s.btnSmall,
            fontSize: "12px",
            padding: "3px 10px",
            backgroundColor: filtroMusculo === "" ? "var(--accent)" : "transparent",
            color: filtroMusculo === "" ? "#fff" : "var(--text-secondary)",
            borderColor: filtroMusculo === "" ? "var(--accent)" : "var(--border)",
          }}
        >
          Todos
        </button>
        {musculos.map((m) => (
          <button
            key={m}
            onClick={() => onFiltroMusculo(m)}
            style={{
              ...s.btnSmall,
              fontSize: "12px",
              padding: "3px 10px",
              backgroundColor: filtroMusculo === m ? "var(--accent)" : "transparent",
              color: filtroMusculo === m ? "#fff" : "var(--text-secondary)",
              borderColor: filtroMusculo === m ? "var(--accent)" : "var(--border)",
            }}
          >
            {m}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "8px", maxHeight: "220px", overflowY: "auto" }}>
        {ejercicios
          .filter((ej) => ej.nombre.toLowerCase().includes(busqueda.toLowerCase()))
          .map((ej) => (
            <button
              key={ej.id}
              onClick={() => onAgregar(ej.id)}
              style={{
                ...s.btnSecondary,
                textAlign: "left",
                padding: "8px 10px",
                fontSize: "13px",
                display: "flex",
                flexDirection: "column",
                gap: "2px",
              }}
            >
              <span style={{ color: "var(--text-primary)", fontWeight: "500" }}>{ej.nombre}</span>
              <span style={{ color: "var(--text-muted)", fontSize: "11px" }}>{ej.musculo_principal}</span>
            </button>
          ))}
      </div>
    </div>
  );
}

export default SelectorEjercicios;