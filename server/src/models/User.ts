import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document{
    name: string;
    email:string;
    password:string;
}

const UserSchema= new Schema<IUser>({ //<IUser> is used to specify the type of the document (generics)
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true
    },
},
{
    timestamps:true // this will automatically add createdAt and updatedAt fields to the schema
}
);
export default mongoose.model<IUser>("User", UserSchema);