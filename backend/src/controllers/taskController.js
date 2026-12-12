const Task=require('../models/Task'), Notification=require('../models/Notification'), activity=require('../utils/activity');
exports.list=async(req,res)=>{const filter={};if(req.query.project)filter.project=req.query.project;if(req.query.status)filter.status=req.query.status;const tasks=await Task.find(filter).populate('project','name').populate('assignee','name email').populate('createdBy','name').sort({updatedAt:-1});res.json(tasks)};
exports.create = async (req, res, next) => {
  try {
    const { project } = req.body;

    if (!project) {
      return res.status(400).json({
        message: "Please select a project before creating a task."
      });
    }

    const task = await Task.create({
      ...req.body,
      project,
      createdBy: req.user._id
    });

    res.status(201).json(task);

  } catch (error) {
    next(error);
  }
};
exports.update=async(req,res,next)=>{try{const t=await Task.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true}).populate('project assignee','name email');if(!t)return res.status(404).json({message:'Task not found'});await activity(req.user,'updated task',t.title);res.json(t)}catch(e){next(e)}};
exports.remove=async(req,res)=>{const t=await Task.findByIdAndDelete(req.params.id);if(!t)return res.status(404).json({message:'Task not found'});res.json({message:'Task deleted'})};
