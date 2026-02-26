import mongoose from 'mongoose';
import Project from './Project.js';
const issueSchema = new mongoose.Schema({
    title:{
        type:String,
        required:true,
    },
    description:{
        type:String,
    },
    priority:{
        type:String,
        emum:["Low","Medium","High"],
        default:"Medium"
    },
    status:{
        type:String,
        enum:["Todo","InProgress","Done"],
        default:"Todo"
    },
    project:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Project",
        required:true,
    },
    assignedTo:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        
    },
},{timestamps:true})

export default mongoose.model("Issue",issueSchema);