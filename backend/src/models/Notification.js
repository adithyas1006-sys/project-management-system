const mongoose=require('mongoose');
const schema=new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  message:{type:String,required:true}, type:{type:String,default:'info'},
  read:{type:Boolean,default:false}, link:{type:String,default:'/tasks'}
},{timestamps:true});
module.exports=mongoose.model('Notification',schema);
