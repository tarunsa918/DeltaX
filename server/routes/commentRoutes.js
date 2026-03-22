import express from 'express';
import { addComment, deleteComment, getCommentsByIssue } from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';
const router = express.Router();

router.post("/:issueId",protect,addComment);
router.get("/:issueId",protect,getCommentsByIssue);
router.delete("/:commentId",protect,deleteComment);


export default router;