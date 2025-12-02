const { User } = require('../models');
const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key';

exports.register = async (req, res) => {
  try {
    const { username, email, password, firstName, lastName } = req.body;

    const existingUser = await User.findOne({
      where: { username }
    });

    if (existingUser) {
      return res.status(400).render('register', {
        error: 'Пользователь с таким именем уже существует',
        user: null
      });
    }

    const user = await User.create({
      username,
      email,
      password,
      firstName,
      lastName
    });

    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, {
      expiresIn: '7d'
    });

    res.cookie('token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).render('register', { error: 'Ошибка при регистрации', user: null });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ where: { username } });

    if (!user) {
      return res.status(400).render('login', {
        error: 'Неверное имя пользователя или пароль',
        user: null
      });
    }

    const isValidPassword = await user.validatePassword(password);

    if (!isValidPassword) {
      return res.status(400).render('login', {
        error: 'Неверное имя пользователя или пароль',
        user: null
      });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, {
      expiresIn: '7d'
    });

    res.cookie('token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).render('login', { error: 'Ошибка при входе', user: null });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/');
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [{ association: 'posts', limit: 5, order: [['createdAt', 'DESC']] }]
    });

    if (!user) {
      return res.status(404).render('404', { user: req.user || null });
    }

    res.render('profile', { user, currentUser: req.user });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).render('error', { error: 'Ошибка при загрузке профиля', user: req.user || null });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, bio } = req.body;

    await User.update(
      { firstName, lastName, bio },
      { where: { id: req.user.id } }
    );

    res.redirect(`/auth/profile/${req.user.id}`);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).render('error', { error: 'Ошибка при обновлении профиля', user: req.user });
  }
};
