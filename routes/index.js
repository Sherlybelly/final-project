var express = require('express');
var router = express.Router();
const User = require('../models/users');
const Items = require('../models/items');

/* GET home page. */
router.get('/', async function (req, res, next) {
  try {
    const users = await User.find().lean();
    const items = await Items.find().lean();
    res.render('index', { title: 'My Movie Reviews', users: users, items: items });
  } catch (error) {
    console.log(error);
    res.send("Something went wrong");
  }
});

module.exports = router;
