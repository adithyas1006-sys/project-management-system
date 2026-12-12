const r=require('express').Router(),c=require('../controllers/reportController'),auth=require('../middleware/auth');r.use(auth);r.get('/summary',c.summary);r.get('/tasks.csv',c.csv);module.exports=r;
