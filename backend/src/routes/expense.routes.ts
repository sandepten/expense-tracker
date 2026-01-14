import { Router } from "express";
import { expenseController } from "../controllers/expense.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/export", expenseController.exportCsv);
router.post("/", expenseController.create);
router.get("/", expenseController.getAll);
router.get("/:id", expenseController.getById);
router.put("/:id", expenseController.update);
router.delete("/:id", expenseController.delete);

export default router;
