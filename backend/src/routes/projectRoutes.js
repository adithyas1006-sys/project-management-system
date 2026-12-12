const r=require('express').Router(),c=require('../controllers/projectController'),auth=require('../middleware/auth'),roles=require('../middleware/roles');
r.use(auth);r.get('/',c.list);r.post('/',c.create);r.get('/:id',c.get);r.put('/:id',c.update);r.delete('/:id',roles('Admin','Project Manager'),c.remove);module.exports=r;
