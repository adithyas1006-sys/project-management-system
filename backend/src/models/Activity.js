const mongoose=require('mongoose');
const schema=new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
  action:{type:String,required:true}, target:{type:String,default:''}
},{timestamps:true});
module.exports=mongoose.model('Activity',schema);
