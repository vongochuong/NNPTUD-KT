const User = require('../models/User');

const userController = {
  // Create User
  async createUser(userData) {
    try {
      const user = new User(userData);
      return await user.save();
    } catch (error) {
      throw new Error(`Error creating user: ${error.message}`);
    }
  },

  // Get all users với tìm kiếm theo username và fullName
  async getAllUsers(searchTerm = "") {
    try {
      let query = { isDelete: false };
      
      // Nếu có searchTerm, tìm kiếm trong username và fullName
      if (searchTerm) {
        query.$or = [
          { username: { $regex: searchTerm, $options: 'i' } }, // case insensitive search
          { fullName: { $regex: searchTerm, $options: 'i' } }
        ];
      }

      return await User.find(query).populate('role', 'name description');
    } catch (error) {
      throw new Error(`Error getting all users: ${error.message}`);
    }
  },

  // Get user by ID
  async getUserById(userId) {
    try {
      const user = await User.findOne({ _id: userId, isDelete: false })
        .populate('role', 'name description');
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      throw new Error(`Error getting user by ID: ${error.message}`);
    }
  },

  // Get user by username
  async getUserByUsername(username) {
    try {
      const user = await User.findOne({ username: username, isDelete: false })
        .populate('role', 'name description');
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      throw new Error(`Error getting user by username: ${error.message}`);
    }
  },

  // Update user
  async updateUser(userId, updateData) {
    try {
      const user = await User.findOneAndUpdate(
        { _id: userId, isDelete: false },
        updateData,
        { new: true, runValidators: true }
      ).populate('role', 'name description');
      
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      throw new Error(`Error updating user: ${error.message}`);
    }
  },

  // Soft delete user
  async deleteUser(userId) {
    try {
      const user = await User.findOneAndUpdate(
        { _id: userId, isDelete: false },
        { isDelete: true },
        { new: true }
      );
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      throw new Error(`Error deleting user: ${error.message}`);
    }
  }
};

module.exports = userController;