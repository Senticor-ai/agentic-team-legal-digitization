#!/usr/bin/env node

import { generateReportFromPath } from '../reports/digitalcheck-report-generator.js';
import { fileURLToPath } from 'url';
import { dirname, join, resolve, basename } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  const args = process.argv.slice(2);

  // Show usage if no arguments
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`
Digitalcheck HTML Report Generator

Usage:
  npm run generate:report <jsonld-file> [output-file]

Arguments:
  jsonld-file    Path to JSON-LD results file (required)
  output-file    Path to output HTML file (optional)
                 Default: <jsonld-file>.report.html

Examples:
  npm run generate:report processed/BJNR111630990.xml.results.jsonld
  npm run generate:report processed/document.jsonld reports/document-report.html

Options:
  --help, -h     Show this help message
    `);
    process.exit(0);
  }

  // Parse arguments
  const jsonldPath = resolve(args[0]);
  let outputPath;

  if (args[1]) {
    outputPath = resolve(args[1]);
  } else {
    // Default: same directory, add .report.html
    const base = basename(jsonldPath, '.jsonld');
    outputPath = join(dirname(jsonldPath), `${base}.report.html`);
  }

  // Validate input file exists
  if (!existsSync(jsonldPath)) {
    console.error(`❌ Error: Input file not found: ${jsonldPath}`);
    process.exit(1);
  }

  // Generate report
  console.log(`📄 Reading: ${jsonldPath}`);
  console.log(`📝 Generating HTML report...`);

  try {
    await generateReportFromPath(jsonldPath, outputPath);
    console.log(`✅ Report generated successfully!`);
    console.log(`📊 Output: ${outputPath}`);
    console.log(`\n💡 Open in browser: open "${outputPath}"`);
  } catch (error) {
    console.error(`❌ Error generating report:`, error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

main();
