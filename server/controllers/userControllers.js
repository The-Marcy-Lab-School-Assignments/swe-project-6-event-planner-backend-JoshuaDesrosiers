// ====================================
// Imports
// ====================================

const userModel = require('../models/userModel');

// ====================================
// Update User (password)
// ====================================

const updateUser = async (req, res, next) => {
  try {
    const { user_id } = req.params;
    const { password } = req.body;

    // 400 — missing password
    if (!password) {
      return res.status(400).send({ message: 'Password is required' });
    }

    // 401 — not logged in
    if (!req.session.user_id) {
      return res.status(401).send({ message: 'Unauthorized' });
    }

    // 403 — not your account
    if (Number(user_id) !== req.session.user_id) {
      return res.status(403).send({ message: 'Forbidden' });
    }

    // Check user exists
    const existingUser = await userModel.find(user_id);
    if (!existingUser) {
      return res.status(404).send({ message: 'User not found' });
    }

    // Update password (model should hash it)
    const updatedUser = await userModel.updatePassword(user_id, password);

    res.status(200).send(updatedUser);
  } catch (err) {
    next(err);
  }
};

// ====================================
// Delete User
// ====================================

const deleteUser = async (req, res, next) => {
  try {
    const { user_id } = req.params;

    // 401 — not logged in
    if (!req.session.user_id) {
      return res.status(401).send({ message: 'Unauthorized' });
    }

    // 403 — not your account
    if (Number(user_id) !== req.session.user_id) {
      return res.status(403).send({ message: 'Forbidden' });
    }

    // Check user exists
    const existingUser = await userModel.find(user_id);
    if (!existingUser) {
      return res.status(404).send({ message: 'User not found' });
    }

    // Delete user
    const deletedUser = await userModel.delete(user_id);

    // Clear session after deletion
    req.session = null;

    res.status(200).send(deletedUser);
  } catch (err) {
    next(err);
  }
};

// ====================================
// Exports
// ====================================

module.exports = {
  updateUser,
  deleteUser,
};