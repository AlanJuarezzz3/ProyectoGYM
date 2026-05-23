const db = require("../config/db");

const getDiasByRutina = (req, res) => {
  const { rutina_id } = req.params;

  const query = `
    SELECT d.id, d.nombre, d.orden,
           COUNT(er.id) AS cantidad_ejercicios
    FROM dias_rutina d
    LEFT JOIN ejercicios_rutina er ON d.id = er.dia_id
    WHERE d.rutina_id = ?
    GROUP BY d.id, d.nombre, d.orden
    ORDER BY d.orden ASC
  `;

  db.query(query, [rutina_id], (err, result) => {
    if (err) {
      console.error("Error al obtener dias:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    res.json(result);
  });
};

const createDia = (req, res) => {
  const { rutina_id, nombre, orden } = req.body;

  if (!rutina_id || !nombre) {
    return res.status(400).json({ mensaje: "rutina_id y nombre son obligatorios" });
  }

  db.query("SELECT id FROM rutinas WHERE id = ?", [rutina_id], (err, rutinaResult) => {
    if (err) {
      console.error("Error al verificar rutina:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    if (rutinaResult.length === 0) {
      return res.status(404).json({ mensaje: "Rutina no encontrada" });
    }

    db.query(
      "SELECT MAX(orden) AS max_orden FROM dias_rutina WHERE rutina_id = ?",
      [rutina_id],
      (err, ordenResult) => {
        if (err) {
          console.error("Error al obtener orden:", err);
          return res.status(500).json({ mensaje: "Error interno del servidor" });
        }

        const nuevoOrden = orden || (ordenResult[0].max_orden || 0) + 1;

        db.query(
          "INSERT INTO dias_rutina (rutina_id, nombre, orden) VALUES (?, ?, ?)",
          [rutina_id, nombre, nuevoOrden],
          (err, result) => {
            if (err) {
              console.error("Error al crear dia:", err);
              return res.status(500).json({ mensaje: "Error interno del servidor" });
            }
            res.status(201).json({ mensaje: "Dia creado", id: result.insertId });
          }
        );
      }
    );
  });
};

const updateDia = (req, res) => {
  const { id } = req.params;
  const { nombre, orden } = req.body;

  if (!nombre) {
    return res.status(400).json({ mensaje: "Nombre obligatorio" });
  }

  db.query(
    "UPDATE dias_rutina SET nombre = ?, orden = ? WHERE id = ?",
    [nombre, orden || 1, id],
    (err, result) => {
      if (err) {
        console.error("Error al actualizar dia:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ mensaje: "Dia no encontrado" });
      }
      res.json({ mensaje: "Dia actualizado" });
    }
  );
};

const deleteDia = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM ejercicios_rutina WHERE dia_id = ?", [id], (err) => {
    if (err) {
      console.error("Error al eliminar ejercicios del dia:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }

    db.query("DELETE FROM dias_rutina WHERE id = ?", [id], (err, result) => {
      if (err) {
        console.error("Error al eliminar dia:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ mensaje: "Dia no encontrado" });
      }
      res.json({ mensaje: "Dia eliminado" });
    });
  });
};

module.exports = {
  getDiasByRutina,
  createDia,
  updateDia,
  deleteDia
};