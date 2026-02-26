import express from "express";
import dotenv from 'dotenv';
import cors from 'cors';
const PORT=5000 || process.env.PORT;
import connectDB from "./config/db.js";
import { protect } from "./middleware/authMiddleware.js";
import authRoutes from './routes/User.js'
import projectRoute from './routes/Project.js' 
import issueRoutes from './routes/issueRoutes.js'
dotenv.config();

connectDB();
const app= express();

app.use(cors());
app.use(express.json());
app.use('/api/auth',authRoutes);
app.use('/api/projects',projectRoute);
app.use('/api/issues',issueRoutes);


app.get("/",(req,res)=>{
    res.send("this is homepage")
})


app.get('/api/test',protect,(req,res)=>{
    res.json({
        message:"Protected route working",
        user:req.user
    })
})

app.listen(PORT,()=>{
    console.log(`Server Started at the PORT:${PORT}`);
})