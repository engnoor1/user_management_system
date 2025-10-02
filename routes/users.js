const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all users (Admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  const users = await User.findAll();
  res.json(users);
});

// Get one user (Admin or the user themself)
router.get('/:id', verifyToken, async (req, res) => {
  if (req.userId != req.params.id && req.userRole !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const user = await User.findByPk(req.params.id);
  res.json(user);
});

// Update user (Admin or the user themself)
router.put('/:id', verifyToken, async (req, res) => {
  if (req.userId != req.params.id && req.userRole !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const updateData = { ...req.body };
  if (updateData.password) {
    updateData.password = await bcrypt.hash(updateData.password, 10);
  }

  await User.update(updateData, { where: { id: req.params.id } });
  const updated = await User.findByPk(req.params.id);
  res.json(updated);
});

// Delete user (Admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  await User.destroy({ where: { id: req.params.id } });
  res.json({ message: 'User deleted successfully' });
});

module.exports = router;
