const r=require('express').Router();
const c=require('../controllers/userController');
const auth=require('../middleware/auth');
const roles=require('../middleware/roles');
r.use(auth);
r.get('/',c.list);
r.post('/',roles('Admin','Project Manager'),c.create);
module.exports=r;
