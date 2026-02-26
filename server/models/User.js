import mongoose,{Schema} from 'mongoose';
const UserSchema = new Schema({
    name:{
        type:String,
        required:true,
    },
    email:{
        type:String,
        requried:true,
        unique:true,
    },
    password:{
        type:String,
        required:true,

    },

},{timeStamps:true})

const User= mongoose.model("User",UserSchema);
export default User;