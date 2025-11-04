#!/usr/bin/env node

/**
 * Digicheck CLI - German Legal Document Digitalcheck Validator
 *
 * A unified command-line interface for processing German legal documents
 * and validating them against Digitalcheck compliance principles.
 */

// Load environment variables from .env file
import dotenv from 'dotenv';
dotenv.config();

import { Command } from 'commander';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load package.json for version
const packageJson = JSON.parse(
  readFileSync(join(__dirname, '../package.json'), 'utf-8')
);

const program = new Command();

program
  .name('digicheck')
  .description('German Legal Document Digitalcheck Validator')
  .version(packageJson.version);

// Process command
program
  .command('process <file>')
  .description('Process a German legal XML document')
  .option('-o, --output <dir>', 'Output directory', './processed')
  .option('-p, --priority <priority>', 'Model priority (cost|balanced|quality)', 'balanced')
  .option('--no-reasoning-bank', 'Disable ReasoningBank')
  .action(async (file, options) => {
    console.log('🔍 Digicheck - Processing Document\n');

    try {
      const { processDocument } = await import('../src/index.js');

      const result = await processDocument(file, {
        outputDir: options.output,
        priority: options.priority,
        reasoningBank: options.reasoningBank
      });

      console.log('\n✅ Processing complete!');
      console.log(`📊 Overall Grade: ${result.stages?.digitalcheck?.digitalcheck?.overallGrade || 'N/A'}`);
      console.log(`📄 Results: ${result.outputPath}`);

      process.exit(0);
    } catch (error) {
      console.error('❌ Processing failed:', error.message);
      process.exit(1);
    }
  });

// Generate command
program
  .command('generate <jsonld-file>')
  .description('Generate HTML compliance report from JSON-LD results')
  .option('-o, --output <file>', 'Output HTML file path')
  .action(async (jsonldFile, options) => {
    console.log('📝 Digicheck - Generating Report\n');

    try {
      const { generateReportFromPath } = await import('../src/reports/digitalcheck-report-generator.js');
      const { basename } = await import('path');

      // Determine output path
      let outputPath;
      if (options.output) {
        outputPath = options.output;
      } else {
        const base = basename(jsonldFile, '.jsonld');
        outputPath = jsonldFile.replace('.jsonld', '') + '.report.html';
      }

      await generateReportFromPath(jsonldFile, outputPath);

      console.log('✅ Report generated successfully!');
      console.log(`📊 Output: ${outputPath}`);
      console.log(`\n💡 Open in browser: open "${outputPath}"`);

      process.exit(0);
    } catch (error) {
      console.error('❌ Report generation failed:', error.message);
      process.exit(1);
    }
  });

// Validate command (just validation, no full processing)
program
  .command('validate <file>')
  .description('Quick Digitalcheck validation (no full processing)')
  .option('-t, --type <type>', 'Document type (framework|implementing|auto)', 'auto')
  .action(async (file, options) => {
    console.log('⚖️  Digicheck - Quick Validation\n');

    try {
      const { AgenticLegalPipeline } = await import('../src/pipelines/agentic-legal-pipeline.js');
      const fs = await import('fs/promises');

      const pipeline = new AgenticLegalPipeline();

      // Read and parse XML
      const xmlContent = await fs.readFile(file, 'utf-8');
      const { XMLParser } = await import('fast-xml-parser');
      const parser = new XMLParser({
        ignoreAttributes: false,
        attributeNamePrefix: '@_'
      });
      const parsedXML = parser.parse(xmlContent);

      // Extract text
      const documentText = pipeline.extractPlainText(parsedXML);
      const sampleText = documentText.substring(0, 50000);

      // Validate
      console.log('📄 Document loaded');
      console.log(`📏 Length: ${documentText.length} characters`);
      console.log('⚖️  Validating...\n');

      const result = await pipeline.validateDigitalcheckWithAgent(sampleText);

      const assessment = result.digitalcheck;
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`📋 Document Type: ${result.documentType === 'framework' ? 'Framework Law (Rahmengesetz)' : 'Implementing Regulation (Verwaltungsvorschrift)'}`);
      console.log(`📊 Applicable Rules: ${result.applicableRulesCount}`);
      console.log(`\n🎯 Overall Grade: ${assessment.overallGrade} (${Math.round(assessment.overallScore * 100)}%)`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

      // Show principle scores
      console.log('📊 Principle Scores:\n');
      assessment.principles.forEach(principle => {
        const icon = principle.score >= 0.8 ? '✅' : principle.score >= 0.5 ? '⚠️ ' : '❌';
        const compliant = principle.rules.filter(r => r.compliant).length;
        const total = principle.rules.length;
        console.log(`${icon} ${principle.name}: ${principle.grade} (${compliant}/${total} rules)`);
      });

      console.log('\n💡 Run "digicheck process" for full analysis with report generation');

      process.exit(0);
    } catch (error) {
      console.error('❌ Validation failed:', error.message);
      console.error(error.stack);
      process.exit(1);
    }
  });

// Rules command
program
  .command('rules')
  .description('List all Digitalcheck rules')
  .option('-p, --principle <id>', 'Filter by principle ID')
  .option('-a, --applicability <type>', 'Filter by applicability (all|framework|implementing)')
  .action(async (options) => {
    try {
      const fs = await import('fs/promises');
      const { join } = await import('path');

      const rulesPath = join(process.cwd(), 'src/validators/digitalcheck-rules.json');
      const rulesContent = await fs.readFile(rulesPath, 'utf-8');
      const rules = JSON.parse(rulesContent);

      console.log('📋 Digitalcheck Rules\n');
      console.log(`Version: ${rules.version}`);
      console.log(`Source: ${rules.source}\n`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

      let filteredPrinciples = rules.principles;

      if (options.principle) {
        filteredPrinciples = filteredPrinciples.filter(p => p.id === options.principle);
      }

      filteredPrinciples.forEach(principle => {
        console.log(`\n📌 ${principle.name} (${principle.id})`);
        console.log(`   ${principle.description}\n`);

        let filteredRules = principle.rules;
        if (options.applicability) {
          filteredRules = filteredRules.filter(r => r.applicability === options.applicability);
        }

        filteredRules.forEach(rule => {
          const appLabel = rule.applicability === 'all' ? '🌐 All' :
                          rule.applicability === 'framework' ? '📜 Framework' :
                          '📋 Implementing';
          console.log(`   ${rule.id}`);
          console.log(`   ├─ Name: ${rule.name}`);
          console.log(`   ├─ Applicability: ${appLabel}`);
          console.log(`   └─ Rule: ${rule.rule}\n`);
        });
      });

      const totalRules = rules.principles.reduce((sum, p) => sum + p.rules.length, 0);
      console.log(`\n📊 Total: ${totalRules} rules across ${rules.principles.length} principles`);

      process.exit(0);
    } catch (error) {
      console.error('❌ Failed to load rules:', error.message);
      process.exit(1);
    }
  });

// Info command
program
  .command('info')
  .description('Show system information and configuration')
  .action(async () => {
    console.log('ℹ️  Digicheck System Information\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Version info
    console.log('📦 Versions:');
    console.log(`   Digicheck: ${packageJson.version}`);
    console.log(`   Node.js: ${process.version}`);
    console.log(`   agentic-flow: ${packageJson.dependencies['agentic-flow']}`);

    // Environment
    console.log('\n🔧 Environment:');
    console.log(`   ANTHROPIC_API_KEY: ${process.env.ANTHROPIC_API_KEY ? '✅ Set' : '❌ Not set'}`);
    console.log(`   OPENROUTER_API_KEY: ${process.env.OPENROUTER_API_KEY ? '✅ Set' : '❌ Not set'}`);

    // Git info
    try {
      const { exec } = await import('child_process');
      const { promisify } = await import('util');
      const execAsync = promisify(exec);

      const gitSha = await execAsync('git rev-parse --short HEAD').then(r => r.stdout.trim()).catch(() => 'N/A');
      const gitBranch = await execAsync('git rev-parse --abbrev-ref HEAD').then(r => r.stdout.trim()).catch(() => 'N/A');

      console.log('\n📍 Repository:');
      console.log(`   Branch: ${gitBranch}`);
      console.log(`   Commit: ${gitSha}`);
    } catch (error) {
      // Git not available
    }

    // Rules info
    try {
      const fs = await import('fs/promises');
      const { join } = await import('path');

      const rulesPath = join(process.cwd(), 'src/validators/digitalcheck-rules.json');
      const rulesContent = await fs.readFile(rulesPath, 'utf-8');
      const rules = JSON.parse(rulesContent);

      const totalRules = rules.principles.reduce((sum, p) => sum + p.rules.length, 0);
      const allRules = rules.principles.reduce((sum, p) => sum + p.rules.filter(r => r.applicability === 'all').length, 0);
      const implementingRules = rules.principles.reduce((sum, p) => sum + p.rules.filter(r => r.applicability === 'implementing').length, 0);

      console.log('\n📋 Digitalcheck Rules:');
      console.log(`   Total: ${totalRules} rules`);
      console.log(`   All types: ${allRules} rules`);
      console.log(`   Implementing only: ${implementingRules} rules`);
      console.log(`   Principles: ${rules.principles.length}`);
    } catch (error) {
      // Rules file not available
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n💡 Documentation:');
    console.log('   README.md - Quick start and overview');
    console.log('   CLAUDE.md - Development guidelines');
    console.log('   ARCHITECTURE.md - Technical details');

    process.exit(0);
  });

// Sample command
program
  .command('sample')
  .description('Process sample document (BJNR111630990.xml - SGB 8)')
  .action(async () => {
    console.log('📄 Processing sample document: SGB 8\n');

    try {
      const { spawn } = await import('child_process');

      const child = spawn('npm', ['run', 'process:sample'], {
        stdio: 'inherit',
        shell: true
      });

      child.on('exit', (code) => {
        if (code === 0) {
          console.log('\n💡 Next steps:');
          console.log('   digicheck generate processed/BJNR111630990.xml.results.jsonld');
          console.log('   open processed/BJNR111630990.xml.results.report.html');
        }
        process.exit(code);
      });
    } catch (error) {
      console.error('❌ Sample processing failed:', error.message);
      process.exit(1);
    }
  });

// Parse arguments
program.parse();
