const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const usuariosRoutes = require("./routes/usuariosRoutes");
const alumnosRoutes = require("./routes/alumnosRoutes");
const rutinasRoutes = require("./routes/rutinasRoutes");
const diasRoutes = require("./routes/diasRoutes");
const ejerciciosRoutes = require("./routes/ejerciciosRoutes");
const ejerciciosRutinaRoutes = require("./routes/ejerciciosRutinaRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ mensaje: "API Sistema Gym funcionando" });
});

app.use("/auth", authRoutes);
app.use("/usuarios", usuariosRoutes);
app.use("/alumnos", alumnosRoutes);
app.use("/rutinas", rutinasRoutes);
app.use("/dias", diasRoutes);
app.use("/ejercicios", ejerciciosRoutes);
app.use("/ejercicios-rutina", ejerciciosRutinaRoutes);

app.use((req, res) => {
  res.status(404).json({ mensaje: "Ruta no encontrada" });
});

app.use((err, req, res, next) => {
  console.error("Error no manejado:", err);
  res.status(500).json({ mensaje: "Error interno del servidor" });
});

app.listen(3000, () => {
  console.log("Servidor corriendo en puerto 3000");
});