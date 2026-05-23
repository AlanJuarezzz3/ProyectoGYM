const db = require("../config/db");

const getEjercicios = (req, res) => {
  const { musculo, parte_cuerpo } = req.query;

  let query = "SELECT * FROM ejercicios";
  const params = [];

  if (musculo) {
    query += " WHERE musculo_principal = ?";
    params.push(musculo);
  } else if (parte_cuerpo) {
    query += " WHERE parte_cuerpo = ?";
    params.push(parte_cuerpo);
  }

  query += " ORDER BY nombre ASC";

  db.query(query, params, (err, result) => {
    if (err) {
      console.error("Error al obtener ejercicios:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    res.json(result);
  });
};

const getEjercicioById = (req, res) => {
  const { id } = req.params;

  db.query("SELECT * FROM ejercicios WHERE id = ?", [id], (err, result) => {
    if (err) {
      console.error("Error al obtener ejercicio:", err);
      return res.status(500).json({ mensaje: "Error interno del servidor" });
    }
    if (result.length === 0) {
      return res.status(404).json({ mensaje: "Ejercicio no encontrado" });
    }
    res.json(result[0]);
  });
};

const getMusculos = (req, res) => {
  db.query(
    "SELECT DISTINCT musculo_principal FROM ejercicios ORDER BY musculo_principal ASC",
    (err, result) => {
      if (err) {
        console.error("Error al obtener musculos:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      res.json(result.map((r) => r.musculo_principal));
    }
  );
};

const getPartesCuerpo = (req, res) => {
  db.query(
    "SELECT DISTINCT parte_cuerpo FROM ejercicios WHERE parte_cuerpo IS NOT NULL ORDER BY parte_cuerpo ASC",
    (err, result) => {
      if (err) {
        console.error("Error al obtener partes del cuerpo:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      res.json(result.map((r) => r.parte_cuerpo));
    }
  );
};

const createEjercicio = (req, res) => {
  const { nombre, nombre_original, musculo_principal, musculo_secundario, parte_cuerpo, equipamiento, gif_url, instrucciones } = req.body;

  if (!nombre || !musculo_principal) {
    return res.status(400).json({ mensaje: "Nombre y musculo principal son obligatorios" });
  }

  db.query(
    "INSERT INTO ejercicios (nombre, nombre_original, musculo_principal, musculo_secundario, parte_cuerpo, equipamiento, gif_url, instrucciones) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [nombre, nombre_original || null, musculo_principal, musculo_secundario || null, parte_cuerpo || null, equipamiento || null, gif_url || null, instrucciones || null],
    (err, result) => {
      if (err) {
        console.error("Error al crear ejercicio:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      res.status(201).json({ mensaje: "Ejercicio creado", id: result.insertId });
    }
  );
};

const updateEjercicio = (req, res) => {
  const { id } = req.params;
  const { nombre, nombre_original, musculo_principal, musculo_secundario, parte_cuerpo, equipamiento, gif_url, instrucciones } = req.body;

  if (!nombre || !musculo_principal) {
    return res.status(400).json({ mensaje: "Nombre y musculo principal son obligatorios" });
  }

  db.query(
    "UPDATE ejercicios SET nombre = ?, nombre_original = ?, musculo_principal = ?, musculo_secundario = ?, parte_cuerpo = ?, equipamiento = ?, gif_url = ?, instrucciones = ? WHERE id = ?",
    [nombre, nombre_original || null, musculo_principal, musculo_secundario || null, parte_cuerpo || null, equipamiento || null, gif_url || null, instrucciones || null, id],
    (err, result) => {
      if (err) {
        console.error("Error al actualizar ejercicio:", err);
        return res.status(500).json({ mensaje: "Error interno del servidor" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ mensaje: "Ejercicio no encontrado" });
      }
      res.json({ mensaje: "Ejercicio actualizado" });
    }
  );
};

module.exports = {
  getEjercicios,
  getEjercicioById,
  getMusculos,
  getPartesCuerpo,
  createEjercicio,
  updateEjercicio
};