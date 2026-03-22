import express from "express";
import { getTodos, createTodo, toggleTodo, deleteTodo } from "../controllers/todoController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/",        getTodos);
router.post("/",       createTodo);
router.patch("/:id/toggle", toggleTodo);
router.delete("/:id",  deleteTodo);

export default router;