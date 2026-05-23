const express = require("express");
const router = express.Router();

const ejerciciosRutinaController = require("../controllers/ejerciciosRutinaController");
const verificarToken = require("../middlewares/authMiddleware");

router.get("/dia/:dia_id", verificarToken, ejerciciosRutinaController.getEjerciciosByDia);
router.post("/", verificarToken, ejerciciosRutinaController.addEjercicioToDia);
router.put("/:id", verificarToken, ejerciciosRutinaController.updateEjercicioRutina);
router.delete("/:id", verificarToken, ejerciciosRutinaController.removeEjercicioFromDia);

module.exports = router;