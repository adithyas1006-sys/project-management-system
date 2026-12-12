const mongoose=require('mongoose');
const schema=new mongoose.Schema({
  title:{type:String,required:true,trim:true},
  description:{type:String,default:''},
  project:{type:mongoose.Schema.Types.ObjectId,ref:'Project',required:true},
  assignee:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
  createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  status:{type:String,enum:['To Do','In Progress','Review','Completed'],default:'To Do'},
  priority:{type:String,enum:['Low','Medium','High','Critical'],default:'Medium'},
  dueDate:{type:Date}, tags:[String]
},{timestamps:true});
module.exports=mongoose.model('Task',schema);
