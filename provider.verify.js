const { Verifier } = require('@pact-foundation/pact');
const path = require('path');
const { version } = require('./package.json');

// Provider states setup
const stateHandlers = {
  'User with ID 1 exists': async () => {
    console.log('   Setting up state: User with ID 1 exists');
    // In a real scenario, you'd set up your database here
    return Promise.resolve();
  },
  'No user with ID 999 exists': async () => {
    console.log('   Setting up state: No user with ID 999 exists');
    return Promise.resolve();
  },
  'User with ID 2 exists': async () => {
    console.log('   Setting up state: User with ID 2 exists');
    return Promise.resolve();
  },
  'No user with email alice@example.com exists': async () => {
    console.log('   Setting up state: No user with email alice@example.com exists');
    return Promise.resolve();
  },
  'User with email john@example.com exists': async () => {
    console.log('   Setting up state: User with email john@example.com exists');
    return Promise.resolve();
  },
};

const opts = {
  provider: 'UserApiProvider',
  providerBaseUrl: process.env.PROVIDER_BASE_URL || 'http://localhost:3000',
  
  // Fetch pacts from PactFlow broker
  pactBrokerUrl: process.env.PACT_BROKER_BASE_URL || 'https://varian-c836f1db.pactflow.io',
  pactBrokerToken: process.env.PACT_BROKER_TOKEN || 'eHN939M3qzrgss9LkJNmhQ',
  
  // Provider version
  providerVersion: process.env.PROVIDER_VERSION || process.env.BUILD_NUMBER || version,
  providerVersionBranch: process.env.BRANCH_NAME || process.env.GIT_BRANCH || 'main',
  
  // Publish verification results back to PactFlow
  publishVerificationResult: true,
  
  // State handlers
  stateHandlers: stateHandlers,
  
  // Log level
  logLevel: 'info',
  
  // Consumer version selectors
  consumerVersionSelectors: [
    { latest: true },
    { branch: 'main' },
  ],
};

console.log('🔍 Verifying Provider Contracts...');
console.log(`   Provider: ${opts.provider}`);
console.log(`   Provider URL: ${opts.providerBaseUrl}`);
console.log(`   Provider Version: ${opts.providerVersion}`);
console.log(`   Broker: ${opts.pactBrokerUrl}`);
console.log('');
console.log('⚠️  Make sure your server is running on http://localhost:3000');
console.log('   Run: npm start (in another terminal)');
console.log('');

const verifier = new Verifier(opts);

verifier
  .verifyProvider()
  .then(() => {
    console.log('');
    console.log('✅ Provider verification successful!');
    console.log('   All contracts verified against your API');
    process.exit(0);
  })
  .catch((error) => {
    console.error('');
    console.error('❌ Provider verification failed:', error.message);
    console.error('');
    console.error('Troubleshooting:');
    console.error('  1. Make sure your server is running: npm start');
    console.error('  2. Check if server URL is correct: http://localhost:3000');
    console.error('  3. Review error details above');
    process.exit(1);
  });
