const User = require('../models/User');

const authController = {
  // Hàm POST để activate user dựa trên email và username
  async activateUser(email, username) {
    try {
      // Tìm user với email và username trùng khớp và chưa bị xóa mềm
      const user = await User.findOne({
        email: email,
        username: username,
        isDelete: false
      }).populate('role', 'name description');

      if (!user) {
        throw new Error('User not found with provided email and username');
      }

      // Kiểm tra nếu user đã được activate
      if (user.status === true) {
        return {
          success: true,
          message: 'User is already activated',
          user: user
        };
      }

      // Chuyển status về true
      user.status = true;
      await user.save();

      return {
        success: true,
        message: 'User activated successfully',
        user: user
      };

    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  },

  // Hàm kiểm tra thông tin user trước khi activate
  async verifyUserInfo(email, username) {
    try {
      const user = await User.findOne({
        email: email,
        username: username,
        isDelete: false
      });

      if (!user) {
        return {
          exists: false,
          message: 'User not found with provided email and username'
        };
      }

      return {
        exists: true,
        message: 'User information is valid',
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          fullName: user.fullName,
          status: user.status
        }
      };

    } catch (error) {
      return {
        exists: false,
        message: error.message
      };
    }
  }
};

module.exports = authController;