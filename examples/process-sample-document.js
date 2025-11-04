#!/usr/bin/env node
/**
 * Example: Process Sample Legal Document
 *
 * This script demonstrates how to use the Agentic Legal Pipeline
 * to extract structured JSON/JSON-LD from German legal XML documents.
 *
 * Uses agentic-flow agents (researcher, reviewer) for intelligent extraction!
 *
 * Usage:
 *   node examples/process-sample-document.js
 *   npm run process:sample
 */

// Load environment variables
import 'dotenv/config';

import { AgenticLegalPipeline } from '../src/pipelines/agentic-legal-pipeline.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║   Legal Document Processing - Sample Demonstration    ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  // Configuration
  const config = {
    modelPriority: 'balanced',  // cost | quality | balanced | speed
    enableAgentDB: true,
    enableReasoningBank: true
  };

  // Initialize pipeline
  const pipeline = new AgenticLegalPipeline(config);

  // Document path
  const documentPath = path.join(__dirname, '../sample-test-data/BJNR111630990.xml');

  console.log('Configuration:');
  console.log(`  Document: ${path.basename(documentPath)}`);
  console.log(`  Model Priority: ${config.modelPriority}`);
  console.log(`  ReasoningBank: ${config.enableReasoningBank ? '✓ Enabled' : '✗ Disabled'}`);
  console.log();

  try {
    // Process the document through the full pipeline
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    const results = await pipeline.processDocument(documentPath);

    // Display results summary
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('📊 PROCESSING RESULTS SUMMARY\n');
    console.log(`Status: ${results.status === 'success' ? '✅ SUCCESS' : '❌ FAILED'}`);
    console.log(`Duration: ${results.duration}ms\n`);

    if (results.status === 'success') {
      // Display metadata
      if (results.stages.extraction?.metadata) {
        const meta = results.stages.extraction.metadata;
        console.log('📄 Document Metadata:');
        console.log(`  Title: ${meta.title || 'N/A'}`);
        console.log(`  Legal Abbreviation: ${meta.jurabk || 'N/A'}`);
        console.log(`  Publication Date: ${meta.publicationDate || 'N/A'}`);
        console.log(`  Last Modified: ${meta.lastModified || 'N/A'}\n`);
      }

      // Display structure summary
      if (results.stages.extraction?.structure) {
        const chapters = results.stages.extraction.structure.chapters || [];
        console.log(`📚 Document Structure: ${chapters.length} chapters`);
        chapters.slice(0, 3).forEach((ch, i) => {
          console.log(`  ${i + 1}. ${ch.title} (${ch.sections?.length || 0} sections)`);
        });
        if (chapters.length > 3) {
          console.log(`  ... and ${chapters.length - 3} more chapters\n`);
        } else {
          console.log();
        }
      }

      // Display Digitalcheck scores
      if (results.stages.digitalcheck?.digitalcheck) {
        const dc = results.stages.digitalcheck.digitalcheck;
        console.log('⚖️  Digitalcheck Compliance:');
        console.log(`  Overall: ${dc.overallGrade || 'N/A'} (score: ${dc.overallScore || 'N/A'})`);
        if (dc.clarity) console.log(`  Clarity: ${dc.clarity.grade || 'N/A'}`);
        if (dc.consistency) console.log(`  Consistency: ${dc.consistency.grade || 'N/A'}`);
        if (dc.completeness) console.log(`  Completeness: ${dc.completeness.grade || 'N/A'}`);
        if (dc.digitalSuitability) console.log(`  Digital Suitability: ${dc.digitalSuitability.grade || 'N/A'}\n`);
      }
    }

    console.log('Pipeline Stages:');
    Object.entries(results.stages).forEach(([stage, data]) => {
      const status = data.error ? '❌ Error' : '✅ Complete';
      console.log(`  ${status} ${stage}`);
    });
    console.log();

    // Save results
    const outputDir = path.join(__dirname, '../processed');
    const outputFile = path.join(outputDir, `${path.basename(documentPath)}.results.json`);

    await pipeline.saveResults(results, outputFile);
    console.log(`💾 Results saved to:`);
    console.log(`  JSON: ${outputFile}`);
    console.log(`  JSON-LD: ${outputFile.replace('.json', '.jsonld')}`);

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('✅ Processing complete!\n');
    console.log('Next steps:');
    console.log('  1. Review the JSON output: cat ' + outputFile);
    console.log('  2. Review the JSON-LD: cat ' + outputFile.replace('.json', '.jsonld'));
    console.log('  3. Process more documents to build up ReasoningBank patterns');
    console.log('  4. Use the structured data for compliance analysis\n');

  } catch (error) {
    console.error('\n❌ Processing failed:', error.message);
    console.error('\nStack trace:');
    console.error(error.stack);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { main };
