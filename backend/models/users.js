import mongoose from "mongoose";
const userSchema= new mongoose.Schema(
    {
        name:{
            type: String,
            require: true,
            trim: true,
        },
        age:{
            type: Number,
            minimum: 0,
        },
        email:{
            type: String,
            require: true,
            unique: true,
            lowecase: true,
            trim: true,
        },
        password:{
            type: String,
            require: true,
            minlength: 5,
            lowecase: true,
        },   
},
{timestamps: true}

);

const User=mongoose.model("User", userSchema);
export default User;