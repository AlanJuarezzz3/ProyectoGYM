const express = require("express");
const router = express.Router();

const ejerciciosController = require("../controllers/ejerciciosController");
const verificarToken = require("../middlewares/authMiddleware");

router.get("/", verificarToken, ejerciciosController.getEjercicios);
router.get("/musculos", verificarToken, ejerciciosController.getMusculos);
router.get("/partes-cuerpo", verificarToken, ejerciciosController.getPartesCuerpo);
router.get("/:id", verificarToken, ejerciciosController.getEjercicioById);
router.post("/", verificarToken, ejerciciosController.createEjercicio);
router.put("/:id", verificarToken, ejerciciosController.updateEjercicio);

module.exports = router;