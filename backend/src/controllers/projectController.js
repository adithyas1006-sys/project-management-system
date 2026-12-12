const Project=require('../models/Project');
const Task=require('../models/Task');
const User=require('../models/User');
const Notification=require('../models/Notification');
const activity=require('../utils/activity');

const populateProject=p=>p.populate('manager members','name email role avatarColor');
exports.list=async(req,res)=>{
 const projects=await Project.find().populate('manager members','name email role avatarColor').sort({updatedAt:-1});
 res.json(projects);
};
exports.create=async(req,res,next)=>{try{
 const payload={...req.body,createdBy:req.user._id};
 if(payload.manager && !await User.exists({_id:payload.manager}))return res.status(400).json({message:'Selected project manager was not found'});
 if(payload.members?.length){
  const count=await User.countDocuments({_id:{$in:payload.members}});
  if(count!==new Set(payload.members.map(String)).size)return res.status(400).json({message:'One or more selected teammates were not found'});
 }
 const p=await Project.create(payload);
 for(const member of (p.members||[]))if(String(member)!==String(req.user._id))await Notification.create({user:member,message:`You were added to project "${p.name}"`,type:'project'});
 await activity(req.user,'created project',p.name);
 res.status(201).json(await populateProject(p));
}catch(e){next(e)}};
exports.get=async(req,res)=>{const p=await Project.findById(req.params.id).populate('manager members','name email role avatarColor');if(!p)return res.status(404).json({message:'Project not found'});res.json(p)};
exports.update=async(req,res,next)=>{try{
 const before=await Project.findById(req.params.id);
 if(!before)return res.status(404).json({message:'Project not found'});
 if(req.body.manager && !await User.exists({_id:req.body.manager}))return res.status(400).json({message:'Selected project manager was not found'});
 if(req.body.members){
  const count=await User.countDocuments({_id:{$in:req.body.members}});
  if(count!==new Set(req.body.members.map(String)).size)return res.status(400).json({message:'One or more selected teammates were not found'});
 }
 const p=await Project.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true}).populate('manager members','name email role avatarColor');
 const previous=new Set(before.members.map(String));
 for(const member of (p.members||[]))if(!previous.has(String(member)))await Notification.create({user:member,message:`You were added to project "${p.name}"`,type:'project'});
 await activity(req.user,'updated project',p.name);
 res.json(p);
}catch(e){next(e)}};
exports.remove=async(req,res)=>{const p=await Project.findByIdAndDelete(req.params.id);if(!p)return res.status(404).json({message:'Project not found'});await Task.deleteMany({project:p._id});await activity(req.user,'deleted project',p.name);res.json({message:'Project and its tasks deleted'})};
