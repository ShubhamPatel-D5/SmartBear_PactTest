const fs = require('fs');
const path = require('path');
const axios = require('axios');
const https = require('https');
const { version } = require('./package.json');

const pactBrokerUrl = process.env.PACT_BROKER_BASE_URL || 'https://varian-c836f1db.pactflow.io';
const pactBrokerToken = process.env.PACT_BROKER_TOKEN || 'eHN939M3qzrgss9LkJNmhQ';
const consumerVersion = process.env.BUILD_NUMBER || version;
const branch = process.env.BRANCH_NAME || process.env.GIT_BRANCH || 'main';
const pactsDir = path.resolve(__dirname, 'pacts');

// Disable SSL verification (development only)
const httpsAgent = new https.Agent({  
  rejectUnauthorized: false
});

console.log('📤 Publishing Pacts to PactFlow...');
console.log(`   Consumer Version: ${consumerVersion}`);
console.log(`   Branch: ${branch}`);
console.log(`   Broker: ${pactBrokerUrl}`);
console.log('');

async function publishPact() {
  try {
    // Read pact file
    const pactFiles = fs.readdirSync(pactsDir).filter(f => f.endsWith('.json'));
    
    if (pactFiles.length === 0) {
      throw new Error('No pact files found in pacts directory');
    }

    for (const pactFile of pactFiles) {
      const pactPath = path.join(pactsDir, pactFile);
      const pactContent = JSON.parse(fs.readFileSync(pactPath, 'utf8'));
      
      const consumer = pactContent.consumer.name;
      const provider = pactContent.provider.name;
      
      console.log(`Publishing pact: ${consumer} -> ${provider}`);
      
      // Publish using axios
      const url = `${pactBrokerUrl}/pacts/provider/${encodeURIComponent(provider)}/consumer/${encodeURIComponent(consumer)}/version/${encodeURIComponent(consumerVersion)}`;
      
      const response = await axios.put(url, pactContent, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${pactBrokerToken}`
        },
        httpsAgent: httpsAgent
      });

      console.log(`✓ Published: ${pactFile}`);
      
      // Tag the version
      const tagUrl = `${pactBrokerUrl}/pacticipants/${encodeURIComponent(consumer)}/versions/${encodeURIComponent(consumerVersion)}/tags/${branch}`;
      
      await axios.put(tagUrl, {}, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${pactBrokerToken}`
        },
        httpsAgent: httpsAgent
      });
      
      console.log(`✓ Tagged with: ${branch}`);
    }

    console.log('');
    console.log('✅ Pacts published successfully!');
    console.log(`   View at: ${pactBrokerUrl}`);
    
  } catch (error) {
    console.error('');
    console.error('❌ Failed to publish pacts');
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Error:', error.response.data);
    } else {
      console.error('   Error:', error.message);
    }
    process.exit(1);
  }
}

publishPact();
