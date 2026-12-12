const bcrypt=require('bcryptjs');
const User=require('../models/User');
const activity=require('../utils/activity');

exports.list=async(_req,res)=>res.json(await User.find().select('name email role avatarColor createdAt').sort({name:1}));

exports.create=async(req,res,next)=>{
  try{
    const {name,email,password,role='Team Member'}=req.body;
    if(!name?.trim()||!email?.trim()||!password||password.length<8)
      return res.status(400).json({message:'Name, email and a password of at least 8 characters are required'});
    if(!['Project Manager','Team Member'].includes(role))
      return res.status(400).json({message:'Choose Project Manager or Team Member'});
    const normalized=email.trim().toLowerCase();
    if(await User.findOne({email:normalized}))
      return res.status(409).json({message:'An account with this email already exists'});
    const user=await User.create({name:name.trim(),email:normalized,password:await bcrypt.hash(password,12),role});
    await activity(req.user,'added teammate',user.name);
    res.status(201).json({user:{_id:user._id,name:user.name,email:user.email,role:user.role,avatarColor:user.avatarColor}});
  }catch(e){next(e)}
};
