const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isAuthenticated } = require('../config/auth');

router.get('/register', (req, res) => {
  res.render('register', { user: null, error: null });
});

router.post('/register', authController.register);

router.get('/login', (req, res) => {
  res.render('login', { user: null, error: null });
});

router.post('/login', authController.login);

router.get('/logout', authController.logout);

router.get('/profile/:id', authController.getProfile);

router.post('/profile/:id', isAuthenticated, authController.updateProfile);

module.exports = router;
