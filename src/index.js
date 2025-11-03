import 'dotenv/config';

console.log('Agentic Team Legal Digitization System');
console.log('======================================\n');

// Check for required environment variables
const requiredEnvVars = ['ANTHROPIC_API_KEY', 'OPENROUTER_API_KEY'];
const missing = requiredEnvVars.filter(key => !process.env[key]);

if (missing.length > 0) {
  console.error('Error: Missing required environment variables:');
  missing.forEach(key => console.error(`  - ${key}`));
  console.error('\nPlease copy .env.example to .env and add your API keys.');
  process.exit(1);
}

console.log('✓ Environment configured');
console.log(`✓ Primary Model: ${process.env.PRIMARY_MODEL || 'anthropic/claude-3.5-sonnet'}`);
console.log(`✓ Cost Model: ${process.env.COST_MODEL || 'deepseek/deepseek-r1'}`);
console.log(`✓ Agent Booster: ${process.env.AGENT_BOOSTER || 'true'}`);
console.log(`✓ Reasoning Bank: ${process.env.REASONING_BANK || 'true'}`);
console.log('\nReady to process legal documents!\n');

// Example usage hint
console.log('Quick Start:');
console.log('  npx agentic-flow --agent legal-processor --task "Extract contract terms" --optimize');
console.log('\nOr use npm scripts:');
console.log('  npm run process:legal');
console.log('  npm run process:contracts');
