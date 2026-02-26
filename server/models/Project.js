import mongoose, { Schema } from 'mongoose';

const projectSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true,
    },owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    members:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
        }
    ],
},{timeStamps:true})

export default mongoose.model("Project",projectSchema)