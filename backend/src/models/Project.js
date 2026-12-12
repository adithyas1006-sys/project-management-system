const mongoose=require('mongoose');
const schema=new mongoose.Schema({
  name:{type:String,required:true,trim:true},
  description:{type:String,default:''},
  status:{type:String,enum:['Planning','Active','On Hold','Completed'],default:'Active'},
  priority:{type:String,enum:['Low','Medium','High','Critical'],default:'Medium'},
  startDate:{type:Date,default:Date.now}, endDate:{type:Date},
  manager:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
  members:[{type:mongoose.Schema.Types.ObjectId,ref:'User'}],
  createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}
},{timestamps:true});
module.exports=mongoose.model('Project',schema);
