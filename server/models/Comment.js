import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
    text:{
        type:String,
        required:true,
        trim:true,
    },
    issue:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Issue",
        required:true,
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
mentions: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
}],
},{
    timestamps:true,

})

export default mongoose.model("Comment",commentSchema);