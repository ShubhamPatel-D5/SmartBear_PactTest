const express = require('express');
const app = express();
const PORT = 3000;

// Middleware to parse JSON
app.use(express.json());

// In-memory data store
let users = [
  { id: 1, name: 'John Doe', email: 'john@example.com', createdAt: '2024-01-15T10:30:00.000Z' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', createdAt: '2024-01-16T14:20:00.000Z' }
];

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// GET all users
app.get('/api/users', (req, res) => {
  res.status(200).json({
    users: users,
    count: users.length
  });
});

// GET user by ID
app.get('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ 
      error: 'User not found',
      message: `User with ID ${userId} does not exist`
    });
  }
  
  res.status(200).json(user);
});

// POST create new user
app.post('/api/users', (req, res) => {
  const { name, email } = req.body;
  
  // Validation
  if (!name || !email) {
    return res.status(400).json({ 
      error: 'Validation failed',
      message: 'Name and email are required'
    });
  }
  
  // Check if email already exists
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(409).json({ 
      error: 'Conflict',
      message: 'User with this email already exists'
    });
  }
  
  // Create new user
  const newUser = {
    id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
    name,
    email,
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  res.status(201).json(newUser);
});

// DELETE user by ID
app.delete('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ 
      error: 'User not found',
      message: `User with ID ${userId} does not exist`
    });
  }
  
  users.splice(userIndex, 1);
  res.status(204).send();
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 User API Server running on http://localhost:${PORT}`);
  console.log(`📚 Available endpoints:`);
  console.log(`   GET  /health`);
  console.log(`   GET  /api/users`);
  console.log(`   GET  /api/users/:id`);
  console.log(`   POST /api/users`);
  console.log(`   DELETE /api/users/:id`);
});

module.exports = app;
