const Activity=require('../models/Activity');
module.exports=async(user,action,target='')=>Activity.create({user:user._id,action,target});
