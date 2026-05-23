const db = require("../config/db");

const getEjerciciosByDia = (req, res) => {
  const { dia_id } = req.params;

  const query = `
    SELECT er.id, er.series, er.repeticiones, er.notas, er.orden, er.peso,
           e.id AS ejercicio_id, e.nombre, e.musculo_principal,
           e.musculo_secundario, e.parte_cuerpo, e.equipamiento,
           e.gif_url, e.instrucciones
    FROM ejercicios_rutina er
    JOIN ejercicios e ON er.ejercicio_id = e.id
    WHERE er.dia_id = ?
    ORDER BY er.orden ASC
  `;

  db.query(query, [dia_id], (err, result) => {
    if (err) {
      console.error("Error al obtener ejercicios del dia:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    res.json(result);
  });
};

const addEjercicioToDia = (req, res) => {
  const { dia_id, ejercicio_id, series, repeticiones, notas, peso } = req.body;

  if (!dia_id || !ejercicio_id) {
    return res.status(400).json({ mensaje: "dia_id y ejercicio_id son obligatorios" });
  }

  db.query("SELECT id FROM dias_rutina WHERE id = ?", [dia_id], (err, diaResult) => {
    if (err) {
      console.error("Error al verificar dia:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    if (diaResult.length === 0) {
      return res.status(404).json({ mensaje: "Dia no encontrado" });
    }

    db.query("SELECT id FROM ejercicios WHERE id = ?", [ejercicio_id], (err, ejercicioResult) => {
      if (err) {
        console.error("Error al verificar ejercicio:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      if (ejercicioResult.length === 0) {
        return res.status(404).json({ mensaje: "Ejercicio no encontrado" });
      }

      db.query(
        "SELECT MAX(orden) AS max_orden FROM ejercicios_rutina WHERE dia_id = ?",
        [dia_id],
        (err, ordenResult) => {
          if (err) {
            console.error("Error al obtener orden:", err);
            return res.status(500).json({ mensaje: "Error interno del servidor" });
          }

          const nuevoOrden = (ordenResult[0].max_orden || 0) + 1;

          db.query(
            "INSERT INTO ejercicios_rutina (dia_id, ejercicio_id, series, repeticiones, notas, orden, peso) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [dia_id, ejercicio_id, series || 3, repeticiones || "10", notas || null, nuevoOrden, peso || null],
            (err, result) => {
              if (err) {
                console.error("Error al agregar ejercicio:", err);
                return res.status(500).json({ mensaje: "Error interno del servidor" });
              }
              res.status(201).json({ mensaje: "Ejercicio agregado", id: result.insertId });
            }
          );
        }
      );
    });
  });
};

const updateEjercicioRutina = (req, res) => {
  const { id } = req.params;
  const { series, repeticiones, notas, orden, peso } = req.body;

  db.query(
    "UPDATE ejercicios_rutina SET series = ?, repeticiones = ?, notas = ?, orden = ?, peso = ? WHERE id = ?",
    [series || 3, repeticiones || "10", notas || null, orden || 1, peso || null, id],
    (err, result) => {
      if (err) {
        console.error("Error al actualizar ejercicio de rutina:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ mensaje: "Ejercicio de rutina no encontrado" });
      }
      res.json({ mensaje: "Ejercicio actualizado" });
    }
  );
};

const removeEjercicioFromDia = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM ejercicios_rutina WHERE id = ?", [id], (err, result) => {
    if (err) {
      console.error("Error al eliminar ejercicio de rutina:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: "Ejercicio de rutina no encontrado" });
    }
    res.json({ mensaje: "Ejercicio eliminado de la rutina" });
  });
};

module.exports = {
  getEjerciciosByDia,
  addEjercicioToDia,
  updateEjercicioRutina,
  removeEjercicioFromDia
};