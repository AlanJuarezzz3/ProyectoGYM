const express = require("express");
const router = express.Router();

const rutinasController = require("../controllers/rutinasController");
const verificarToken = require("../middlewares/authMiddleware");

router.get("/alumno/:alumno_id", verificarToken, rutinasController.getRutinaByAlumno);
router.get("/publica/:token", rutinasController.getRutinaByToken);
router.post("/", verificarToken, rutinasController.createRutina);
router.put("/:id", verificarToken, rutinasController.updateRutina);
router.delete("/:id", verificarToken, rutinasController.deleteRutina);

module.exports = router;