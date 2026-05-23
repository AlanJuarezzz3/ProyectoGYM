const express = require("express");
const router = express.Router();

const alumnosController = require("../controllers/alumnosController");
const verificarToken = require("../middlewares/authMiddleware");

router.get("/", verificarToken, alumnosController.getAlumnos);
router.get("/:id", verificarToken, alumnosController.getAlumnoById);
router.post("/", verificarToken, alumnosController.createAlumno);
router.put("/:id", verificarToken, alumnosController.updateAlumno);
router.delete("/:id", verificarToken, alumnosController.deleteAlumno);

module.exports = router;