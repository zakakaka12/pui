const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { isAuthenticated, isOptional } = require('../config/auth');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../public/uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'image/jpeg', 'image/png', 'image/gif',
      'application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Неподдерживаемый тип файла'));
    }
  }
});

router.get('/', isOptional, postController.getAllPosts);

router.get('/dashboard', isAuthenticated, (req, res) => {
  res.render('dashboard', { user: req.user, error: null });
});

router.get('/create', isAuthenticated, (req, res) => {
  res.render('create-post', { user: req.user, error: null });
});

router.post('/create', isAuthenticated, upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'file', maxCount: 1 }
]), postController.createPost);

router.get('/post/:id', isOptional, postController.getPostById);

router.post('/post/:id/update', isAuthenticated, postController.updatePost);

router.post('/post/:id/delete', isAuthenticated, postController.deletePost);

router.post('/post/:id/like', isAuthenticated, postController.likePost);

module.exports = router;
