const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

// Import controllers
const roleController = require('./controllers/roleController');
const userController = require('./controllers/userController');
const authController = require('./controllers/authController');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/NNPTMNM_KT', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ROLE ROUTES
// Create role
app.post('/api/roles', async (req, res) => {
  try {
    const role = await roleController.createRole(req.body);
    res.status(201).json({ success: true, data: role });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Get all roles
app.get('/api/roles', async (req, res) => {
  try {
    const roles = await roleController.getAllRoles();
    res.json({ success: true, data: roles });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get role by ID
app.get('/api/roles/:id', async (req, res) => {
  try {
    const role = await roleController.getRoleById(req.params.id);
    res.json({ success: true, data: role });
  } catch (error) {
    res.status(404).json({ success: false, error: error.message });
  }
});

// Update role
app.put('/api/roles/:id', async (req, res) => {
  try {
    const role = await roleController.updateRole(req.params.id, req.body);
    res.json({ success: true, data: role });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Delete role (soft delete)
app.delete('/api/roles/:id', async (req, res) => {
  try {
    const role = await roleController.deleteRole(req.params.id);
    res.json({ success: true, data: role });
  } catch (error) {
    res.status(404).json({ success: false, error: error.message });
  }
});

// USER ROUTES
// Create user
app.post('/api/users', async (req, res) => {
  try {
    const user = await userController.createUser(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Get all users with search
app.get('/api/users', async (req, res) => {
  try {
    const searchTerm = req.query.search || '';
    const users = await userController.getAllUsers(searchTerm);
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get user by ID
app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await userController.getUserById(req.params.id);
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(404).json({ success: false, error: error.message });
  }
});

// Get user by username
app.get('/api/users/username/:username', async (req, res) => {
  try {
    const user = await userController.getUserByUsername(req.params.username);
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(404).json({ success: false, error: error.message });
  }
});

// Update user
app.put('/api/users/:id', async (req, res) => {
  try {
    const user = await userController.updateUser(req.params.id, req.body);
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Delete user (soft delete)
app.delete('/api/users/:id', async (req, res) => {
  try {
    const user = await userController.deleteUser(req.params.id);
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(404).json({ success: false, error: error.message });
  }
});

// AUTH ROUTES
// Activate user
app.post('/api/auth/activate', async (req, res) => {
  try {
    const { email, username } = req.body;
    const result = await authController.activateUser(email, username);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Verify user info
app.post('/api/auth/verify', async (req, res) => {
  try {
    const { email, username } = req.body;
    const result = await authController.verifyUserInfo(email, username);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});