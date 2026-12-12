const mongoose=require('mongoose');
const userSchema=new mongoose.Schema({
  name:{type:String,required:true,trim:true},
  email:{type:String,required:true,unique:true,lowercase:true,trim:true},
  password:{type:String,required:true,select:false},
  role:{type:String,enum:['Admin','Project Manager','Team Member'],default:'Team Member'},
  avatarColor:{type:String,default:'#6658e8'}
},{timestamps:true});
module.exports=mongoose.model('User',userSchema);
