const r=require('express').Router(),c=require('../controllers/authController'),auth=require('../middleware/auth');
r.post('/register',c.register);r.post('/login',c.login);r.get('/me',auth,c.me);module.exports=r;
