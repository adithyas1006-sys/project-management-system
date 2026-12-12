module.exports=(err,_req,res,_next)=>{
 console.error(err);
 if(err.code===11000) return res.status(409).json({message:'That email is already registered'});
 if(err.name==='ValidationError') return res.status(400).json({message:err.message});
 if(err.name==='CastError') return res.status(400).json({message:'Invalid resource ID'});
 res.status(err.status||500).json({message:err.message||'Server error'});
};
