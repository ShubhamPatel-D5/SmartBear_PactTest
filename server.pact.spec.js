const { PactV3, MatchersV3 } = require('@pact-foundation/pact');
const { expect } = require('chai');
const UserApiClient = require('./exampleClient');

const { like, eachLike, integer, string, regex } = MatchersV3;

describe('Consumer Pact with User API', () => {
  const provider = new PactV3({
    consumer: 'UserApiConsumer',
    provider: 'UserApiProvider',
  });

  describe('Health check endpoint', () => {
    it('returns service health', () => {
      provider
        .uponReceiving('a request for health check')
        .withRequest({
          method: 'GET',
          path: '/health',
        })
        .willRespondWith({
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: like({
            status: string('OK'),
            timestamp: regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/, '2024-01-15T10:30:00.000Z'),
          }),
        });

      return provider.executeTest(async (mockserver) => {
        const client = new UserApiClient(mockserver.url);
        const response = await client.checkHealth();
        expect(response).to.have.property('status').that.is.a('string');
        expect(response).to.have.property('timestamp').that.is.a('string');
      });
    });
  });

  describe('GET /api/users', () => {
    it('returns all users', () => {
      provider
        .uponReceiving('a request for all users')
        .withRequest({
          method: 'GET',
          path: '/api/users',
        })
        .willRespondWith({
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: like({
            users: eachLike({
              id: integer(1),
              name: string('John Doe'),
              email: regex(/^\S+@\S+\.\S+$/, 'john@example.com'),
              createdAt: regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/, '2024-01-15T10:30:00.000Z'),
            }),
            count: integer(2),
          }),
        });

      return provider.executeTest(async (mockserver) => {
        const client = new UserApiClient(mockserver.url);
        const response = await client.getAllUsers();
        expect(response).to.have.property('users').that.is.an('array');
        expect(response).to.have.property('count').that.is.a('number');
        if (response.users.length > 0) {
          expect(response.users[0]).to.include.all.keys('id', 'name', 'email', 'createdAt');
        }
      });
    });
  });

  describe('GET /api/users/:id', () => {
    it('returns a user by ID', () => {
      provider
        .given('User with ID 1 exists')
        .uponReceiving('a request for user by ID')
        .withRequest({
          method: 'GET',
          path: '/api/users/1',
        })
        .willRespondWith({
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: like({
            id: integer(1),
            name: string('John Doe'),
            email: regex(/^\S+@\S+\.\S+$/, 'john@example.com'),
            createdAt: regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/, '2024-01-15T10:30:00.000Z'),
          }),
        });

      return provider.executeTest(async (mockserver) => {
        const client = new UserApiClient(mockserver.url);
        const response = await client.getUserById(1);
        expect(response).to.include.all.keys('id', 'name', 'email', 'createdAt');
      });
    });

    it('returns 404 if user does not exist', () => {
      provider
        .given('No user with ID 999 exists')
        .uponReceiving('a request for a non-existent user by ID')
        .withRequest({
          method: 'GET',
          path: '/api/users/999',
        })
        .willRespondWith({
          status: 404,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: like({
            error: string('User not found'),
            message: string('User with ID 999 does not exist'),
          }),
        });

      return provider.executeTest(async (mockserver) => {
        const client = new UserApiClient(mockserver.url);
        try {
          await client.getUserById(999);
          throw new Error('Expected error for non-existent user');
        } catch (err) {
          expect(err.message).to.match(/not found/i);
        }
      });
    });
  });

  describe('POST /api/users', () => {
    it('creates a new user', () => {
      provider
        .given('No user with email alice@example.com exists')
        .uponReceiving('a request to create a new user')
        .withRequest({
          method: 'POST',
          path: '/api/users',
          headers: { 'Content-Type': 'application/json' },
          body: {
            name: 'Alice Johnson',
            email: 'alice@example.com',
          },
        })
        .willRespondWith({
          status: 201,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: like({
            id: integer(3),
            name: string('Alice Johnson'),
            email: regex(/^\S+@\S+\.\S+$/, 'alice@example.com'),
            createdAt: regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/, '2024-01-17T12:00:00.000Z'),
          }),
        });

      return provider.executeTest(async (mockserver) => {
        const client = new UserApiClient(mockserver.url);
        const response = await client.createUser('Alice Johnson', 'alice@example.com');
        expect(response).to.include.all.keys('id', 'name', 'email', 'createdAt');
      });
    });

    it('returns 400 if name or email is missing', () => {
      provider
        .uponReceiving('a request to create a user with missing fields')
        .withRequest({
          method: 'POST',
          path: '/api/users',
          headers: { 'Content-Type': 'application/json' },
          body: {
            name: '',
            email: ''
          },
        })
        .willRespondWith({
          status: 400,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: like({
            error: string('Validation failed'),
            message: string('Name and email are required'),
          }),
        });

      return provider.executeTest(async (mockserver) => {
        const client = new UserApiClient(mockserver.url);
        try {
          await client.createUser('', '');
          throw new Error('Expected validation error');
        } catch (err) {
          expect(err.message).to.match(/required/i);
        }
      });
    });

    it('returns 409 if user with email already exists', () => {
      provider
        .given('User with email john@example.com exists')
        .uponReceiving('a request to create a user with duplicate email')
        .withRequest({
          method: 'POST',
          path: '/api/users',
          headers: { 'Content-Type': 'application/json' },
          body: {
            name: 'John Doe',
            email: 'john@example.com',
          },
        })
        .willRespondWith({
          status: 409,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: like({
            error: string('Conflict'),
            message: string('User with this email already exists'),
          }),
        });

      return provider.executeTest(async (mockserver) => {
        const client = new UserApiClient(mockserver.url);
        try {
          await client.createUser('John Doe', 'john@example.com');
          throw new Error('Expected conflict error');
        } catch (err) {
          expect(err.message).to.match(/already exists/i);
        }
      });
    });
  });

  describe('DELETE /api/users/:id', () => {
    it('deletes a user by ID', () => {
      provider
        .given('User with ID 2 exists')
        .uponReceiving('a request to delete a user by ID')
        .withRequest({
          method: 'DELETE',
          path: '/api/users/2',
        })
        .willRespondWith({
          status: 204,
        });

      return provider.executeTest(async (mockserver) => {
        const client = new UserApiClient(mockserver.url);
        const response = await client.deleteUser(2);
        expect(response).to.have.property('success', true);
      });
    });

    it('returns 404 if user to delete does not exist', () => {
      provider
        .given('No user with ID 999 exists')
        .uponReceiving('a request to delete a non-existent user')
        .withRequest({
          method: 'DELETE',
          path: '/api/users/999',
        })
        .willRespondWith({
          status: 404,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: like({
            error: string('User not found'),
            message: string('User with ID 999 does not exist'),
          }),
        });

      return provider.executeTest(async (mockserver) => {
        const client = new UserApiClient(mockserver.url);
        try {
          await client.deleteUser(999);
          throw new Error('Expected not found error');
        } catch (err) {
          expect(err.message).to.match(/not found/i);
        }
      });
    });
  });
});
