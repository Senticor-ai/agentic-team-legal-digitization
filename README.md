# Agentic Legal Document Digitization

Enterprise-grade German legal document digitization system with context-aware Digitalcheck compliance validation.

## What This System Does

Validates German legal documents (XML format) against **Digitalcheck compliance principles** established by the German federal government. The system:

1. **Parses** German legal XML documents (e.g., SGB 8)
2. **Extracts** metadata, structure, entities (Behörden, Rechtsbegriffe)
3. **Validates** compliance with 28 Digitalcheck rules
4. **Generates** professional HTML reports in German

**Key Innovation:** Context-aware validation that understands the difference between framework laws (Rahmengesetze) and implementing regulations (Verwaltungsvorschriften), only applying relevant rules to each document type.

## Quick Start

### Prerequisites

- Node.js 18+
- API Keys (choose one):
  - [Anthropic API Key](https://console.anthropic.com/) (recommended)
  - [OpenRouter API Key](https://openrouter.ai/keys) (200+ models)

### Installation

```bash
# Clone and install
git clone <repository-url>
cd agentic-team-legal-digitization
npm install

# Link CLI globally (makes 'digicheck' command available)
npm link

# Set up environment
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

### CLI Usage (digicheck)

The `digicheck` CLI provides a unified interface for all operations:

```bash
# Show all available commands
digicheck --help

# Process sample document (SGB 8)
digicheck sample

# Process any German legal XML document
digicheck process path/to/document.xml

# Generate HTML report from results
digicheck generate processed/document.xml.results.jsonld

# Quick validation only (faster, no full processing)
digicheck validate path/to/document.xml

# List all Digitalcheck rules
digicheck rules

# Filter rules by principle
digicheck rules --principle clarity

# Filter rules by applicability
digicheck rules --applicability implementing

# Show system information
digicheck info
```

### Command Details

**Process a document:**
```bash
digicheck process <file> [options]

Options:
  -o, --output <dir>           Output directory (default: ./processed)
  -p, --priority <priority>    Model priority: cost|balanced|quality (default: balanced)
  --no-reasoning-bank          Disable ReasoningBank
```

**Generate report:**
```bash
digicheck generate <jsonld-file> [options]

Options:
  -o, --output <file>          Output HTML file path (default: auto)
```

**Quick validation:**
```bash
digicheck validate <file> [options]

Options:
  -t, --type <type>            Document type: framework|implementing|auto (default: auto)
```

## System Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed documentation.

### Processing Pipeline

```
XML Document → Parse → Extract Metadata → Extract Structure →
Extract Entities → Context-Aware Validation → JSON-LD → HTML Report
```

**Processing Stages:**

1. **XML Parsing** - Parse German legal XML structure
2. **Metadata Extraction** - AI-powered extraction of title, dates, citation
3. **Structure Extraction** - Hierarchical chapters and sections
4. **Entity Extraction** - Authorities (Behörden) and definitions (Rechtsbegriffe) with § references
5. **Digitalcheck Validation** - Context-aware compliance check
6. **JSON-LD Generation** - Semantic web output (ELI ontology)
7. **HTML Report** - Professional German compliance report

### Context-Aware Validation

**The Key Innovation:**

The system detects whether a document is a:
- **Framework Law (Rahmengesetz)**: High-level law establishing principles (e.g., SGB 8)
- **Implementing Regulation (Verwaltungsvorschrift)**: Detailed procedures and forms

Then it **filters Digitalcheck rules** based on applicability:
- Framework laws: Only general rules apply (e.g., clarity, consistency)
- Implementing regulations: All 28 rules apply (including forms, procedures)

**Result:** Fair and accurate compliance scoring that doesn't penalize framework laws for not having implementation details.

## Project Structure

```
agentic-team-legal-digitization/
├── src/
│   ├── pipelines/
│   │   └── agentic-legal-pipeline.js      # Main processing pipeline
│   ├── validators/
│   │   └── digitalcheck-rules.json        # 28 Digitalcheck rules
│   ├── reports/
│   │   └── digitalcheck-report-generator.js  # HTML report generator
│   ├── cli/
│   │   └── generate-report.js             # CLI tool
│   └── index.js                           # Entry point
├── processed/                             # Output directory
├── sample-test-data/                      # Test documents
├── scripts/
│   └── enhance-rules.js                   # Rule enhancement utility
├── examples/
│   └── process-sample-document.js         # Sample processor
├── CLAUDE.md                              # AI development guidelines
├── ARCHITECTURE.md                        # Technical architecture
└── README.md                              # This file
```

## Key Features

### 1. Context-Aware Validation

- Detects document type (framework vs. implementing)
- Filters rules by applicability
- Improved accuracy: SGB 8 score went from D (0.49) to B (0.8)

### 2. Professional HTML Reports

- German language throughout
- Google Material Icons (200+ instances)
- Senticor-inspired bright mode UI
- Human-readable rule names (not just IDs)
- Deep links to EU/German regulations
- Verbatim evidence in code blocks
- Digital evidence locker with repository metadata

### 3. Comprehensive Entity Extraction

- **Rechtsbegriffe** (Legal definitions) with § paragraph references
- **Behörden** (Authorities) with all § mentions
- Expandable full text for definitions
- Visual paragraph tags for easy reference

### 4. Semantic Web Output

- JSON-LD format with ELI ontology
- Schema.org CreativeWork structure
- Linked data for interoperability
- Machine-readable compliance data

### 5. Repository Metadata Capture

Every report includes:
- Git SHA and branch
- Node.js version
- agentic-flow version
- Pipeline version
- Processing timestamp and duration

## Digitalcheck Principles

The system validates against 5 Digitalcheck principles:

1. **Klarheit (Clarity)** - 7 rules
   - Clear language, logical structure, minimal references
   - Digital communication channels (implementing only)

2. **Einfachheit (Simplicity)** - 10 rules (all implementing only)
   - Minimal documents required
   - Digital submission channels
   - Once-Only principle
   - No personal appearance required

3. **Offenheit (Openness)** - 4 rules
   - Technology-neutral language
   - Open standards and interfaces
   - System independence

4. **Konsistenz (Consistency)** - 3 rules
   - Harmonized definitions
   - Open standards
   - Uniform data field definitions

5. **Digital-First** - 4 rules
   - End-to-end digital processing
   - Digital prioritization
   - No implicit analog requirements

**Total: 28 rules** with context-aware applicability.

## NPM Scripts

**Recommended: Use the `digicheck` CLI instead** (see above). Legacy npm scripts:

```bash
npm test                 # Run tests (IMPORTANT: Always run before/after changes)
npm test:watch           # Run tests in watch mode
npm run lint             # Lint code

# Legacy processing (use 'digicheck' CLI instead)
npm run process:sample   # Process sample SGB 8 document
npm run generate:report <jsonld-file> [output-file]  # Generate report

# Utilities
node scripts/enhance-rules.js   # Add names/applicability to rules
```

## Configuration

### Environment Variables (.env)

```env
# Required
ANTHROPIC_API_KEY=your_key_here

# Optional
OPENROUTER_API_KEY=your_key_here

# Model Priority (cost, quality, speed, balanced)
MODEL_PRIORITY=balanced
```

### Pipeline Configuration

Edit `src/pipelines/agentic-legal-pipeline.js`:

```javascript
// Sample text sizes
const metadataSample = documentText.substring(0, 20000);  // 20KB
const structureSample = documentText.substring(0, 50000); // 50KB

// AI agent priorities
await this.runAgent('researcher', prompt, 'cost');      // Metadata
await this.runAgent('researcher', prompt, 'balanced');  // Validation
```

## Performance

- **Processing Time**: 130-160 seconds for full document
- **Cost Optimization**: Uses 'cost' priority for metadata/structure, 'balanced' for validation
- **Accuracy**: Context-aware validation ensures fair scoring

**Breakdown:**
- XML Parsing: <1s
- AI Metadata: ~30s
- AI Structure: ~40s (two-pass)
- AI Entities: ~30s
- AI Validation: ~40s
- JSON-LD: <1s
- **Total**: ~130-160s

## Development Guidelines

**⚠️ IMPORTANT: Read [CLAUDE.md](CLAUDE.md) before making any changes!**

### Golden Rules

1. **TDD is mandatory** - Always run tests before and after changes
2. **Read before edit** - Always read files before editing them
3. **Keep German terms** - Don't translate legal terminology
4. **Context matters** - Understand framework vs. implementing distinction
5. **Never commit/push** unless explicitly requested

### Testing Workflow

```bash
# 1. Run tests first
npm test

# 2. Make your changes
# ...

# 3. Run tests again
npm test

# 4. Test with sample document
digicheck sample

# 5. Generate and verify report
digicheck generate processed/BJNR111630990.xml.results.jsonld
open processed/BJNR111630990.xml.results.report.html
```

### Common Tasks

**Add a new rule:**
1. Edit `src/validators/digitalcheck-rules.json`
2. Add `id`, `name`, `rule`, `check`, `applicability`, `examples`
3. Run `node scripts/enhance-rules.js`
4. Test with `npm run process:sample`

**Modify validation logic:**
1. Edit `src/pipelines/agentic-legal-pipeline.js`
2. Test document type detection
3. Verify rule filtering
4. Check applicable rules count

**Update report design:**
1. Edit `src/reports/digitalcheck-report-generator.js`
2. Modify CSS in `generateCSS()`
3. Update section generators
4. Test with `npm run generate:report`

## Output Examples

### JSON Results

```json
{
  "documentPath": "sample-test-data/BJNR111630990.xml",
  "repoMetadata": {
    "gitSha": "d4c30bc...",
    "gitBranch": "main",
    "nodeVersion": "v24.7.0"
  },
  "stages": {
    "digitalcheck": {
      "documentType": "framework",
      "applicableRulesCount": 11,
      "digitalcheck": {
        "principles": [...],
        "overallScore": 0.8,
        "overallGrade": "B"
      }
    }
  }
}
```

### HTML Report Features

- **Header**: Overall grade badge (A-F) with score percentage
- **Document Info**: Metadata, identifier, publication date
- **Summary**: German text with EU/German regulation references
- **Principles Overview**: Clickable cards showing score per principle
- **Detailed Assessment**: Expandable rules with:
  - Human-readable German name (e.g., "Digital ausfüllbare Formulare")
  - Rule definition with examples
  - Deep link to Digitalcheck website
  - Bewertung (assessment) in German
  - Originaltext (verbatim evidence) in code formatting
  - Festgestellte Probleme (issues) as bullet list
- **Rechtsbegriffe**: Definitions with § references and expandable full text
- **Behörden**: Authorities with § paragraph tags
- **Digitaler Beweistresor**: Complete metadata including git SHA

## Technology Stack

### Runtime
- **Node.js**: v18+ with ES6 modules
- **agentic-flow**: v1.9.1 (AI agent orchestration)
- **fast-xml-parser**: v4.3.4 (XML parsing)

### External Services
- **Anthropic Claude**: Primary AI model
- **OpenRouter**: Alternative LLM access (200+ models)

### Standards
- **ELI Ontology**: European Legislation Identifier
- **Schema.org**: CreativeWork for documents
- **JSON-LD**: Linked data format
- **Material Icons**: Google's icon system

## Troubleshooting

### Pipeline Fails

```bash
# Check API keys
cat .env | grep API_KEY

# Verify agentic-flow
npm list agentic-flow

# Check recent processing
cat processed/BJNR111630990.xml.results.json | jq '.status'
```

### Wrong Scores

```bash
# Check document type detection
cat processed/*.results.json | jq '.stages.digitalcheck.documentType'

# Check applicable rules
cat processed/*.results.json | jq '.stages.digitalcheck.applicableRulesCount'

# Verify rule has applicability
cat src/validators/digitalcheck-rules.json | jq '.principles[].rules[] | select(.id == "simplicity_8")'
```

### Report Issues

```bash
# Verify files exist
ls -lh processed/*.jsonld
ls -lh src/validators/digitalcheck-rules.json

# Check rule definitions
cat src/validators/digitalcheck-rules.json | jq '.principles[0].rules[0] | {id, name, applicability}'

# Test report generation
npm run generate:report processed/BJNR111630990.xml.results.jsonld /tmp/test-report.html
open /tmp/test-report.html
```

## Contributing

1. **Read [CLAUDE.md](CLAUDE.md)** - Essential development guidelines
2. **Fork the repository**
3. **Create a feature branch**
4. **Run tests before changes** - `npm test`
5. **Make your changes**
6. **Run tests after changes** - `npm test`
7. **Submit a pull request**

## Resources

### Documentation
- [CLAUDE.md](CLAUDE.md) - AI development guidelines (read first!)
- [ARCHITECTURE.md](ARCHITECTURE.md) - Technical architecture
- [Digitalcheck Bund](https://www.digitalcheck.bund.de/) - Official principles
- [ELI Ontology](http://data.europa.eu/eli/ontology) - Semantic web standard

### External Links
- [Agentic-Flow](https://github.com/ruvnet/agentic-flow) - AI agent framework
- [EU Directive 2016/2102](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32016L2102) - Accessibility
- [Material Icons](https://fonts.google.com/icons) - UI icons

## License

Apache-2.0

## Support

For issues and questions:
- Open an issue in this repository
- Check [CLAUDE.md](CLAUDE.md) for development guidelines
- Review [ARCHITECTURE.md](ARCHITECTURE.md) for technical details

---

**Built with [agentic-flow](https://github.com/ruvnet/agentic-flow)** | **Powered by Claude Sonnet 4.5**
