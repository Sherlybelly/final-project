var express = require('express');
var router = express.Router();
const User = require('../models/users');

/* GET home page. */
router.get('/', async function (req, res, next) {
  try {
    const data = await User.find().lean();
    res.render('index', { title: 'Users', users: data });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
