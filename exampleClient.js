const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

class UserApiClient {
  constructor(baseUrl = BASE_URL) {
    this.baseUrl = baseUrl;
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // Health check
  async checkHealth() {
    try {
      const response = await this.client.get('/health');
      return response.data;
    } catch (error) {
      throw new Error(`Health check failed: ${error.message}`);
    }
  }

  // Get all users
  async getAllUsers() {
    try {
      const response = await this.client.get('/api/users');
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get users: ${error.message}`);
    }
  }

  // Get user by ID
  async getUserById(id) {
    try {
      const response = await this.client.get(`/api/users/${id}`);
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 404) {
        throw new Error(`User with ID ${id} not found`);
      }
      throw new Error(`Failed to get user: ${error.message}`);
    }
  }

  // Create new user
  async createUser(name, email) {
    try {
      const response = await this.client.post('/api/users', { name, email });
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 400) {
        throw new Error('Invalid user data: name and email are required');
      }
      if (error.response && error.response.status === 409) {
        throw new Error('User with this email already exists');
      }
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  // Delete user by ID
  async deleteUser(id) {
    try {
      await this.client.delete(`/api/users/${id}`);
      return { success: true, message: `User ${id} deleted` };
    } catch (error) {
      if (error.response && error.response.status === 404) {
        throw new Error(`User with ID ${id} not found`);
      }
      throw new Error(`Failed to delete user: ${error.message}`);
    }
  }
}

// Example usage (only runs if executed directly)
if (require.main === module) {
  const client = new UserApiClient();

  (async () => {
    try {
      console.log('🔍 Testing User API Client...\n');

      // 1. Health check
      console.log('1. Health Check:');
      const health = await client.checkHealth();
      console.log('   ✓', health);

      // 2. Get all users
      console.log('\n2. Get All Users:');
      const allUsers = await client.getAllUsers();
      console.log('   ✓ Found', allUsers.count, 'users');

      // 3. Get specific user
      console.log('\n3. Get User by ID (1):');
      const user = await client.getUserById(1);
      console.log('   ✓', user);

      // 4. Create new user
      console.log('\n4. Create New User:');
      const newUser = await client.createUser('Alice Johnson', 'alice@example.com');
      console.log('   ✓ Created:', newUser);

      // 5. Try to get non-existent user
      console.log('\n5. Get Non-existent User (999):');
      try {
        await client.getUserById(999);
      } catch (error) {
        console.log('   ✓ Expected error:', error.message);
      }

      console.log('\n✅ All tests passed!');
    } catch (error) {
      console.error('❌ Error:', error.message);
      process.exit(1);
    }
  })();
}

module.exports = UserApiClient;
