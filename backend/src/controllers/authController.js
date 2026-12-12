const bcrypt=require('bcryptjs'), jwt=require('jsonwebtoken'), User=require('../models/User');
const tokenFor=id=>jwt.sign({id},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'7d'});
exports.register=async(req,res,next)=>{try{
 const {name,email,password,role}=req.body;
 if(!name||!email||!password||password.length<8) return res.status(400).json({message:'Name, email and password (8+ characters) are required'});
 const count=await User.countDocuments();
 const safeRole=count===0?'Admin':'Team Member';
 const user=await User.create({name,email,password:await bcrypt.hash(password,12),role:safeRole});
 res.status(201).json({token:tokenFor(user._id),user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 }catch(e){next(e)}};
exports.login=async(req,res,next)=>{try{
 const user=await User.findOne({email:req.body.email}).select('+password');
 if(!user||!(await bcrypt.compare(req.body.password||'',user.password))) return res.status(401).json({message:'Invalid email or password'});
 res.json({token:tokenFor(user._id),user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 }catch(e){next(e)}};
exports.me=async(req,res)=>res.json({user:req.user});
