import express from 'express';
import {RegisterUser,LogIn} from '../controllers/User.js';
const router = express.Router()

router.post('/register',RegisterUser);

router.post('/login',LogIn);


export default router;