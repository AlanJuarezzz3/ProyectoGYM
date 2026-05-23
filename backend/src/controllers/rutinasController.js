const db = require("../config/db");

const getRutinaByAlumno = (req, res) => {
  const { alumno_id } = req.params;

  const query = `
    SELECT r.id, r.nombre, r.descripcion, r.actualizado_at,
           a.nombre AS alumno_nombre, a.telefono, a.token
    FROM rutinas r
    JOIN alumnos a ON r.alumno_id = a.id
    WHERE r.alumno_id = ?
  `;

  db.query(query, [alumno_id], (err, result) => {
    if (err) {
      console.error("Error al obtener rutina:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    if (result.length === 0) {
      return res.status(404).json({ mensaje: "Este alumno no tiene rutina asignada" });
    }
    res.json(result[0]);
  });
};

const getRutinaByToken = (req, res) => {
  const { token } = req.params;

  const queryRutina = `
    SELECT r.id, r.nombre, r.descripcion, r.actualizado_at,
           a.nombre AS alumno_nombre
    FROM rutinas r
    JOIN alumnos a ON r.alumno_id = a.id
    WHERE a.token = ?
  `;

  db.query(queryRutina, [token], (err, rutinaResult) => {
    if (err) {
      console.error("Error al obtener rutina:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    if (rutinaResult.length === 0) {
      return res.status(404).json({ mensaje: "Rutina no encontrada" });
    }

    const rutina = rutinaResult[0];

    const queryDias = `
      SELECT d.id, d.nombre, d.orden
      FROM dias_rutina d
      WHERE d.rutina_id = ?
      ORDER BY d.orden ASC
    `;

    db.query(queryDias, [rutina.id], (err, diasResult) => {
      if (err) {
        console.error("Error al obtener dias:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }

      if (diasResult.length === 0) {
        return res.json({ ...rutina, dias: [] });
      }

      const diaIds = diasResult.map((d) => d.id);

      const queryEjercicios = `
        SELECT er.id, er.dia_id, er.series, er.repeticiones, er.notas, er.orden, er.peso,
               e.nombre, e.musculo_principal, e.musculo_secundario,
               e.parte_cuerpo, e.equipamiento, e.gif_url, e.instrucciones
        FROM ejercicios_rutina er
        JOIN ejercicios e ON er.ejercicio_id = e.id
        WHERE er.dia_id IN (?)
        ORDER BY er.orden ASC
      `;

      db.query(queryEjercicios, [diaIds], (err, ejerciciosResult) => {
        if (err) {
          console.error("Error al obtener ejercicios:", err);
          return res.status(500).json({ mensaje: "Error interno del servidor" });
        }

        const diasConEjercicios = diasResult.map((dia) => ({
          ...dia,
          ejercicios: ejerciciosResult.filter((e) => e.dia_id === dia.id)
        }));

        res.json({ ...rutina, dias: diasConEjercicios });
      });
    });
  });
};

const createRutina = (req, res) => {
  const { alumno_id, nombre, descripcion } = req.body;

  if (!alumno_id || !nombre) {
    return res.status(400).json({ mensaje: "alumno_id y nombre son obligatorios" });
  }

  db.query("SELECT id FROM alumnos WHERE id = ?", [alumno_id], (err, alumnoResult) => {
    if (err) {
      console.error("Error al verificar alumno:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    if (alumnoResult.length === 0) {
      return res.status(404).json({ mensaje: "Alumno no encontrado" });
    }

    db.query("SELECT id FROM rutinas WHERE alumno_id = ?", [alumno_id], (err, rutinaExistente) => {
      if (err) {
        console.error("Error al verificar rutina:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      if (rutinaExistente.length > 0) {
        return res.status(400).json({ mensaje: "Este alumno ya tiene una rutina asignada" });
      }

      db.query(
        "INSERT INTO rutinas (alumno_id, nombre, descripcion) VALUES (?, ?, ?)",
        [alumno_id, nombre, descripcion || null],
        (err, result) => {
          if (err) {
            console.error("Error al crear rutina:", err);
            return res.status(500).json({ mensaje: "Error interno del servidor" });
          }
          res.status(201).json({ mensaje: "Rutina creada", id: result.insertId });
        }
      );
    });
  });
};

const updateRutina = (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion } = req.body;

  if (!nombre) {
    return res.status(400).json({ mensaje: "Nombre obligatorio" });
  }

  db.query(
    "UPDATE rutinas SET nombre = ?, descripcion = ? WHERE id = ?",
    [nombre, descripcion || null, id],
    (err, result) => {
      if (err) {
        console.error("Error al actualizar rutina:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ mensaje: "Rutina no encontrada" });
      }
      res.json({ mensaje: "Rutina actualizada" });
    }
  );
};

const deleteRutina = (req, res) => {
  const { id } = req.params;

  db.query("SELECT id FROM dias_rutina WHERE rutina_id = ?", [id], (err, dias) => {
    if (err) {
      console.error("Error al obtener dias:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }

    const deleteDias = () => {
      db.query("DELETE FROM dias_rutina WHERE rutina_id = ?", [id], (err) => {
        if (err) {
          console.error("Error al eliminar dias:", err);
          return res.status(500).json({ mensaje: "Error interno del servidor" });
        }
        db.query("DELETE FROM rutinas WHERE id = ?", [id], (err, result) => {
          if (err) {
            console.error("Error al eliminar rutina:", err);
            return res.status(500).json({ mensaje: "Error interno del servidor" });
          }
          if (result.affectedRows === 0) {
            return res.status(404).json({ mensaje: "Rutina no encontrada" });
          }
          res.json({ mensaje: "Rutina eliminada" });
        });
      });
    };

    if (dias.length === 0) {
      deleteDias();
    } else {
      const diaIds = dias.map((d) => d.id);
      db.query("DELETE FROM ejercicios_rutina WHERE dia_id IN (?)", [diaIds], (err) => {
        if (err) {
          console.error("Error al eliminar ejercicios:", err);
          return res.status(500).json({ mensaje: "Error interno del servidor" });
        }
        deleteDias();
      });
    }
  });
};

module.exports = {
  getRutinaByAlumno,
  getRutinaByToken,
  createRutina,
  updateRutina,
  deleteRutina
};