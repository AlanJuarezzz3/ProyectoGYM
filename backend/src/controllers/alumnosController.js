const db = require("../config/db");
const crypto = require("crypto");

const getAlumnos = (req, res) => {
  db.query("SELECT * FROM alumnos ORDER BY creado_at DESC", (err, result) => {
    if (err) {
      console.error("Error al obtener alumnos:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    res.json(result);
  });
};

const getAlumnoById = (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM alumnos WHERE id = ?", [id], (err, result) => {
    if (err) {
      console.error("Error al obtener alumno:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    if (result.length === 0) {
      return res.status(404).json({ mensaje: "Alumno no encontrado" });
    }
    res.json(result[0]);
  });
};

const createAlumno = (req, res) => {
  const { nombre, telefono, email } = req.body;

  if (!nombre || typeof nombre !== "string") {
    return res.status(400).json({ mensaje: "Nombre invalido" });
  }

  const token = crypto.randomBytes(16).toString("hex");

  db.query(
    "INSERT INTO alumnos (nombre, telefono, email, token) VALUES (?, ?, ?, ?)",
    [nombre, telefono || null, email || null, token],
    (err, result) => {
      if (err) {
        console.error("Error al crear alumno:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      res.status(201).json({ mensaje: "Alumno creado", id: result.insertId, token });
    }
  );
};

const updateAlumno = (req, res) => {
  const { id } = req.params;
  const { nombre, telefono, email, activo } = req.body;

  if (!nombre || typeof nombre !== "string") {
    return res.status(400).json({ mensaje: "Nombre invalido" });
  }

  db.query(
    "UPDATE alumnos SET nombre = ?, telefono = ?, email = ?, activo = ? WHERE id = ?",
    [nombre, telefono || null, email || null, activo !== undefined ? activo : true, id],
    (err, result) => {
      if (err) {
        console.error("Error al actualizar alumno:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ mensaje: "Alumno no encontrado" });
      }
      res.json({ mensaje: "Alumno actualizado" });
    }
  );
};

const deleteAlumno = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM alumnos WHERE id = ?", [id], (err, result) => {
    if (err) {
      console.error("Error al eliminar alumno:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: "Alumno no encontrado" });
    }
    res.json({ mensaje: "Alumno eliminado" });
  });
};

module.exports = {
  getAlumnos,
  getAlumnoById,
  createAlumno,
  updateAlumno,
  deleteAlumno
};