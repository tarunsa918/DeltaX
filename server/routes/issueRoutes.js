import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createIssue } from '../controllers/ProjectController.js';
const router = express.Router();

router.post("/",protect,createIssue);
export default router;