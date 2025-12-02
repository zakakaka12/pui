const { Post, User } = require('../models');

exports.getAllPosts = async (req, res) => {
  try {
    const posts = await Post.findAll({
      include: [{ model: User, as: 'author', attributes: ['id', 'username', 'firstName', 'lastName'] }],
      order: [['createdAt', 'DESC']],
      limit: 20
    });

    res.render('feed', { posts, user: req.user || null });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).render('error', { error: 'Ошибка при загрузке постов' });
  }
};

exports.getPostById = async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id, {
      include: [{ model: User, as: 'author', attributes: ['id', 'username', 'firstName', 'lastName'] }]
    });

    if (!post) {
      return res.status(404).render('404');
    }

    res.render('post', { post, user: req.user || null });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).render('error', { error: 'Ошибка при загрузке поста' });
  }
};

exports.createPost = async (req, res) => {
  try {
    const { title, content } = req.body;
    const image = req.files?.image?.[0]?.filename || null;
    const file = req.files?.file?.[0]?.filename || null;
    const fileType = req.files?.file?.[0]?.mimetype || null;

    if (!content && !image && !file) {
      return res.status(400).render('create-post', {
        error: 'Пост должен содержать текст, изображение или файл',
        user: req.user
      });
    }

    const post = await Post.create({
      userId: req.user.id,
      title,
      content,
      image,
      file,
      fileType
    });

    res.redirect(`/post/${post.id}`);
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).render('create-post', { error: 'Ошибка при создании поста', user: req.user });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    const post = await Post.findByPk(id);

    if (!post) {
      return res.status(404).render('404');
    }

    if (post.userId !== req.user.id) {
      return res.status(403).render('error', { error: 'Нет прав на редактирование' });
    }

    await post.update({ title, content });
    res.redirect(`/post/${id}`);
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).render('error', { error: 'Ошибка при обновлении поста' });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findByPk(id);

    if (!post) {
      return res.status(404).render('404');
    }

    if (post.userId !== req.user.id) {
      return res.status(403).render('error', { error: 'Нет прав на удаление' });
    }

    await post.destroy();
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).render('error', { error: 'Ошибка при удалении поста' });
  }
};

exports.likePost = async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Пост не найден' });
    }

    await post.increment('likes');
    res.json({ likes: post.likes + 1 });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ error: 'Ошибка при лайке' });
  }
};
