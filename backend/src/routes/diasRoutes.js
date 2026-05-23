const express = require("express");
const router = express.Router();

const diasController = require("../controllers/diasController");
const verificarToken = require("../middlewares/authMiddleware");

router.get("/rutina/:rutina_id", verificarToken, diasController.getDiasByRutina);
router.post("/", verificarToken, diasController.createDia);
router.put("/:id", verificarToken, diasController.updateDia);
router.delete("/:id", verificarToken, diasController.deleteDia);

module.exports = router;