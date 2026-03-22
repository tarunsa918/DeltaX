import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
    user:{
        type:mongoose.Types.ObjectId,
        ref:"User",
        required:true,
    },
    project:{
        type:mongoose.Types.ObjectId,
        ref:"Project",
        required:true,

    },
    issue:{
        type:mongoose.Types.ObjectId,
        ref:"Issue",
    },
    action:{
        type:String,
        required:true,
    }
},{timestamps:true})

const Activity = mongoose.model("Activity",activitySchema);

export default Activity;