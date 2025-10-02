const Role = require('../models/Role');

const roleController = {
  // Create Role
  async createRole(roleData) {
    try {
      const role = new Role(roleData);
      return await role.save();
    } catch (error) {
      throw new Error(`Error creating role: ${error.message}`);
    }
  },

  // Get all roles (không bao gồm các role đã xóa mềm)
  async getAllRoles() {
    try {
      return await Role.find({ isDelete: false });
    } catch (error) {
      throw new Error(`Error getting all roles: ${error.message}`);
    }
  },

  // Get role by ID
  async getRoleById(roleId) {
    try {
      const role = await Role.findOne({ _id: roleId, isDelete: false });
      if (!role) {
        throw new Error('Role not found');
      }
      return role;
    } catch (error) {
      throw new Error(`Error getting role by ID: ${error.message}`);
    }
  },

  // Update role
  async updateRole(roleId, updateData) {
    try {
      const role = await Role.findOneAndUpdate(
        { _id: roleId, isDelete: false },
        updateData,
        { new: true, runValidators: true }
      );
      if (!role) {
        throw new Error('Role not found');
      }
      return role;
    } catch (error) {
      throw new Error(`Error updating role: ${error.message}`);
    }
  },

  // Soft delete role
  async deleteRole(roleId) {
    try {
      const role = await Role.findOneAndUpdate(
        { _id: roleId, isDelete: false },
        { isDelete: true },
        { new: true }
      );
      if (!role) {
        throw new Error('Role not found');
      }
      return role;
    } catch (error) {
      throw new Error(`Error deleting role: ${error.message}`);
    }
  }
};

module.exports = roleController;