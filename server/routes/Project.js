import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createProject, getProjects, getSingleProject, removeMember } from '../controllers/ProjectController.js';
import { addMember } from '../controllers/ProjectController.js';
const router = express.Router();

router.get('/',protect,getProjects);
router.get('/:projectId',protect,getSingleProject);
router.post('/',protect,createProject);
router.put("/:projectId/add-member",protect,addMember);
router.put("/:projectId/remove-member",protect,removeMember);

export default router;