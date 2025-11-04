# Architecture Documentation

## System Overview

This is an enterprise-grade legal document digitization system that validates German legal documents against Digitalcheck compliance principles. The system uses AI-powered document processing with context-aware validation logic.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Input Layer                              │
│  German Legal XML Documents (e.g., SGB 8, Verwaltungsvorschriften) │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Processing Pipeline                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ XML Parser   │→ │ AI Metadata  │→ │ AI Structure │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│          │                                     │                 │
│          ▼                                     ▼                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ AI Entities  │→ │Context-Aware │→ │  JSON-LD     │         │
│  │  Extraction  │  │  Validation  │  │  Generator   │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Output Layer                               │
│  ┌──────────────────┐          ┌──────────────────┐            │
│  │ JSON Results     │          │ JSON-LD Semantic │            │
│  │ (Full Metadata)  │          │ Web Output       │            │
│  └──────────────────┘          └──────────────────┘            │
│             │                             │                      │
│             └─────────────┬───────────────┘                      │
│                           ▼                                      │
│                  ┌──────────────────┐                           │
│                  │  HTML Report     │                           │
│                  │  Generator       │                           │
│                  └──────────────────┘                           │
│                           │                                      │
│                           ▼                                      │
│            Professional German Compliance Report                │
└─────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Processing Pipeline (`src/pipelines/agentic-legal-pipeline.js`)

The main orchestrator that coordinates all document processing stages.

**Key Methods:**
- `processDocument(documentPath)` - Main entry point
- `extractPlainText(parsedXML)` - Extract text from XML
- `extractMetadataWithAgent(parsedXML, documentText)` - AI metadata extraction
- `extractStructureWithAgent(sampleText)` - AI structure extraction
- `extractEntitiesWithAgent(sampleText)` - AI entity extraction
- `validateDigitalcheckWithAgent(documentText)` - Context-aware validation
- `detectDocumentType(documentText)` - Framework vs. Implementing detection
- `getRepoMetadata()` - Capture git/version metadata

**Processing Stages:**

1. **XML Parsing** (Lines 76-87)
   - Uses `fast-xml-parser`
   - Converts XML to JSON structure
   - Preserves attributes and hierarchy

2. **Plain Text Extraction** (Lines 89-93)
   - Recursive content extraction
   - Removes XML noise
   - Produces clean text for AI analysis

3. **Metadata Extraction** (Lines 95-98)
   - AI agent: `researcher` with `priority: cost`
   - Extracts title, dates, citation, status
   - Returns structured JSON

4. **Structure Extraction** (Lines 100-103)
   - AI agent: `researcher` with `priority: cost`
   - Two-pass approach: chapters first, then sections
   - Hierarchical structure with IDs

5. **Entity Extraction** (Lines 105-108)
   - AI agent: `researcher` with `priority: cost`
   - Extracts authorities with § references
   - Extracts definitions with full text

6. **Digitalcheck Validation** (Lines 110-113)
   - AI agent: `researcher` with `priority: balanced`
   - **Context-aware**: Filters rules by document type
   - Returns compliance assessment

7. **JSON-LD Generation** (Lines 115-118)
   - Converts to semantic web format
   - ELI (European Legislation Identifier) ontology
   - Schema.org CreativeWork structure

### 2. Document Type Detection (`agentic-legal-pipeline.js:373-405`)

**Purpose:** Determine if document is a framework law or implementing regulation.

**Algorithm:**
```javascript
detectDocumentType(documentText) {
  // Framework indicators
  const frameworkIndicators = [
    'Rahmengesetz', 'Grundgesetz', 'Sozialgesetzbuch', 'SGB',
    'Bundesgesetz', 'allgemeine Vorschriften', 'Zweck und Grundsätze'
  ];

  // Implementing indicators
  const implementingIndicators = [
    'Verwaltungsvorschrift', 'Durchführungsverordnung',
    'Ausführungsvorschrift', 'Verfahren zur', 'Antragsverfahren',
    'einzureichende Unterlagen'
  ];

  // Score by presence of indicators
  const frameworkScore = frameworkIndicators.filter(term =>
    documentText.toLowerCase().includes(term.toLowerCase())
  ).length;

  const implementingScore = implementingIndicators.filter(term =>
    documentText.toLowerCase().includes(term.toLowerCase())
  ).length;

  return frameworkScore > implementingScore ? 'framework' : 'implementing';
}
```

**Impact:**
- Framework laws: Only general rules apply (11 rules)
- Implementing regulations: All rules apply (28 rules)

### 3. Context-Aware Validation (`agentic-legal-pipeline.js:410-528`)

**Key Innovation:** Rules are filtered based on document type BEFORE validation.

**Process:**

1. **Detect Document Type** (Line 414)
   ```javascript
   const documentType = this.detectDocumentType(sampleText);
   ```

2. **Load Rules** (Lines 418-426)
   ```javascript
   const rules = JSON.parse(await fs.readFile('digitalcheck-rules.json', 'utf-8'));
   ```

3. **Filter Rules** (Lines 428-434)
   ```javascript
   const applicableRules = rules.principles.map(principle => ({
     ...principle,
     rules: principle.rules.filter(r =>
       r.applicability === 'all' || r.applicability === documentType
     )
   })).filter(p => p.rules.length > 0);
   ```

4. **Build Context** (Lines 437-442)
   - Creates German prompt with filtered rules
   - Explains document type context
   - Provides examples in German

5. **Execute Validation** (Lines 499-516)
   - Calls AI agent with filtered rules
   - AI only sees applicable rules
   - Returns compliance assessment

6. **Enrich Results** (Lines 512-516)
   - Adds `documentType` field
   - Adds `applicableRulesCount` field
   - Returns to pipeline

### 4. Digitalcheck Rules (`src/validators/digitalcheck-rules.json`)

**Structure:**
```json
{
  "version": "1.0.0",
  "principles": [
    {
      "id": "clarity",
      "name": "Klarheit",
      "description": "...",
      "rules": [
        {
          "id": "clarity_1",
          "name": "Sprachliche Klarheit",
          "rule": "Der Regelungstext ist...",
          "check": "Verständlichkeit...",
          "applicability": "all",
          "examples": [...]
        }
      ]
    }
  ]
}
```

**Rule Applicability:**
- `"all"` - Applies to both framework and implementing (13 rules)
- `"framework"` - Only framework laws (0 rules currently)
- `"implementing"` - Only implementing regulations (15 rules)

**Principles:**
1. **Klarheit (Clarity)** - 7 rules (5 all, 2 implementing)
2. **Einfachheit (Simplicity)** - 10 rules (all implementing)
3. **Offenheit (Openness)** - 4 rules (2 all, 2 implementing)
4. **Konsistenz (Consistency)** - 3 rules (all all)
5. **Digital-First** - 4 rules (1 all, 3 implementing)

### 5. Report Generator (`src/reports/digitalcheck-report-generator.js`)

**Purpose:** Generate professional HTML compliance reports in German.

**Key Features:**
- German language throughout
- Google Material Icons (200+ instances)
- Senticor-inspired bright mode UI
- Human-readable rule names
- Deep links to EU/German regulations
- Verbatim evidence in code blocks
- Digital evidence locker with metadata

**Main Methods:**

1. **generateReport(jsonldPath, outputPath)** (Lines 33-74)
   - Loads JSON-LD results
   - Loads companion .results.json
   - Loads digitalcheck-rules.json
   - Generates HTML
   - Saves to file

2. **generateHTML(data, assessment, fullResults, rules)** (Lines 79-119)
   - Assembles complete HTML document
   - Includes CSS, JavaScript
   - Calls section generators

3. **generateDetailedAssessment(assessment, rules)** (Lines 983-1092)
   - **Critical:** Merges rule definitions with results
   - Extracts `ruleDefinition.name` for display
   - Shows human-readable names like "Digital ausfüllbare Formulare"
   - Lines 1010-1021: Human-readable name extraction

4. **generateDefinitions(fullResults)** (Lines 1097-1148)
   - Shows Rechtsbegriffe with § references
   - Expandable full text
   - Material Icons for visual appeal

5. **generateAuthorities(fullResults)** (Lines 1153-1196)
   - Shows Behörden with § references
   - Blue pill-styled paragraph tags
   - Linked to document sections

6. **generateEvidenceLocker(data, fullResults)** (Lines 1201-1258)
   - Git SHA, branch, versions
   - Document metadata
   - Processing metadata
   - JSON-LD context

### 6. CLI Tools

**Generate Report** (`src/cli/generate-report.js`)
```bash
npm run generate:report <jsonld-file> [output-file]
```

**Process Sample** (`examples/process-sample-document.js`)
```bash
npm run process:sample
```

## Data Flow

### Input → Processing → Output

**1. Input: XML Document**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<dokumente>
  <norm>
    <metadaten>
      <jurabk>SGB 8</jurabk>
      <langue>Sozialgesetzbuch...</langue>
    </metadaten>
    <textdaten>
      <text>...</text>
    </textdaten>
  </norm>
</dokumente>
```

**2. Processing: Pipeline Stages**

Each stage enriches the `results` object:
```javascript
{
  documentPath: "/path/to/BJNR111630990.xml",
  timestamp: "2025-11-04T...",
  repoMetadata: {
    gitSha: "d4c30bc...",
    gitBranch: "main",
    nodeVersion: "v24.7.0",
    agenticFlowVersion: "^1.9.1",
    pipelineVersion: "1.0.0"
  },
  stages: {
    xmlParsing: { status: "complete", ... },
    metadata: { title: "...", ... },
    structure: { chapters: [...], sections: [...] },
    entities: { authorities: [...], definitions: [...] },
    digitalcheck: {
      documentType: "framework",
      applicableRulesCount: 11,
      digitalcheck: {
        principles: [...],
        overallScore: 0.8,
        overallGrade: "B",
        summary: "..."
      }
    },
    jsonLD: { "@context": {...}, ... }
  },
  duration: 160604,
  status: "success"
}
```

**3. Output: JSON-LD**
```json
{
  "@context": {
    "@vocab": "http://schema.org/",
    "eli": "http://data.europa.eu/eli/ontology#"
  },
  "@type": "CreativeWork",
  "@id": "http://data.europa.eu/eli/bund/bgbl-1/1990/s/1163/deu",
  "name": "Sozialgesetzbuch...",
  "digitalcheck:complianceAssessment": {
    "principles": [...],
    "overall": 0.8,
    "grade": "B"
  }
}
```

**4. Output: HTML Report**
- Header with overall grade badge
- Document information panel
- Summary with EU/German references
- Principles overview (clickable cards)
- Detailed assessment (expandable rules)
- Rechtsbegriffe with § references
- Behörden with § references
- Digitaler Beweistresor with metadata

## Key Design Decisions

### 1. Context-Aware Validation

**Problem:** Framework laws were penalized for not having implementation details (forms, procedures) that they're not supposed to have.

**Solution:**
- Detect document type based on content
- Filter rules by applicability
- Only validate applicable rules
- Improved score: D (0.49) → B (0.8) for SGB 8

### 2. Two-Pass Structure Extraction

**Problem:** Single-pass extraction missed nested sections.

**Solution:**
- First pass: Extract chapters
- Second pass: Extract sections within each chapter
- Results in accurate hierarchy

### 3. Human-Readable Rule Names

**Problem:** Technical IDs like "simplicity_8" not user-friendly.

**Solution:**
- Add `name` field to each rule in JSON
- Extract and display in report generator
- Keep technical ID for traceability
- Example: "simplicity_8" → "Digital ausfüllbare Formulare"

### 4. German-First Processing

**Problem:** AI returned English content despite German prompts.

**Solution:**
- Explicit German instructions at start and end of prompts
- German examples in prompts
- Validation checks for German output
- All evidence, issues, summary in German

## Performance Characteristics

### Processing Time
- **Total**: 130-160 seconds for full document
- **Per Stage**: ~30-40 seconds each
- **Breakdown**:
  - XML Parsing: <1s
  - Metadata: ~30s (AI)
  - Structure: ~40s (AI, two-pass)
  - Entities: ~30s (AI)
  - Validation: ~40s (AI, largest prompt)
  - JSON-LD: <1s

### Cost Optimization
- **Metadata/Structure/Entities**: `priority: 'cost'`
- **Validation**: `priority: 'balanced'` (accuracy matters)
- **Model**: Uses agentic-flow researcher agent
- **Sample Size**: 20KB for most stages, 50KB for validation

### Accuracy
- **Document Type Detection**: Keyword-based scoring
- **Validation**: Context-aware, filtered rules
- **Entity Extraction**: AI-powered with examples
- **German Content**: 100% after prompt improvements

## Technology Stack

### Runtime
- **Node.js**: v18+ (ES6 modules)
- **Dependencies**:
  - `agentic-flow`: v1.9.1 (AI agent orchestration)
  - `fast-xml-parser`: v4.3.4 (XML parsing)
  - `dotenv`: v16.4.5 (environment config)

### External Services
- **OpenRouter**: LLM access via agentic-flow
- **Claude Sonnet**: Primary model for processing
- **DeepSeek**: Cost-optimized alternative

### Standards & Formats
- **ELI Ontology**: European Legislation Identifier
- **Schema.org**: CreativeWork for documents
- **JSON-LD**: Linked data format
- **Material Icons**: Google's icon system

## Security Considerations

### API Keys
- Stored in `.env` file (not committed)
- Accessed via `process.env`
- Required: `ANTHROPIC_API_KEY`, `OPENROUTER_API_KEY`

### Input Validation
- XML parsing with error handling
- AI output validation (JSON structure)
- Fallback values for missing data

### Output Sanitization
- HTML escaping in report generator (`escapeHtml()`)
- No user input directly in HTML
- No executable code in reports

## Extensibility

### Adding New Rules
1. Edit `src/validators/digitalcheck-rules.json`
2. Add rule with `id`, `name`, `rule`, `check`, `applicability`, `examples`
3. Update `scripts/enhance-rules.js` mappings
4. Run `node scripts/enhance-rules.js`
5. Test with sample document

### Supporting New Document Types
1. Add indicators to `detectDocumentType()`
2. Update rule applicability values
3. Test with representative documents
4. Verify score improvements

### Adding Pipeline Stages
1. Create new method in `AgenticLegalPipeline`
2. Call in `processDocument()` method
3. Add result to `results.stages`
4. Update report generator if UI needed

### Customizing Reports
1. Edit CSS in `generateCSS()`
2. Modify section generators
3. Add new Material Icons
4. Update German translations

## Testing Strategy

### Manual Testing
```bash
# Process sample document
npm run process:sample

# Check results
cat processed/BJNR111630990.xml.results.json | jq '.stages.digitalcheck'

# Generate report
npm run generate:report processed/BJNR111630990.xml.results.jsonld

# Open in browser
open processed/BJNR111630990.xml.results.report.html
```

### Verification Points
- ✅ Document type detected correctly
- ✅ Applicable rules count matches expected
- ✅ Score improved vs. previous version
- ✅ All content in German
- ✅ Human-readable rule names displayed
- ✅ Repository metadata captured
- ✅ HTML report renders correctly

## Future Enhancements

### Short Term
- [ ] Unit tests for document type detection
- [ ] Integration tests for pipeline stages
- [ ] Performance benchmarks
- [ ] Error logging and monitoring

### Medium Term
- [ ] Article-by-article assessment workflow
- [ ] Batch processing multiple documents
- [ ] Comparison between document versions
- [ ] Export to PDF/Word formats

### Long Term
- [ ] Web UI for document upload
- [ ] REST API for programmatic access
- [ ] Real-time collaboration features
- [ ] Machine learning for improved detection

## Troubleshooting

### Pipeline Fails
- Check API keys in `.env`
- Verify agentic-flow installed: `npm list agentic-flow`
- Check AI agent response format
- Review prompt construction

### Wrong Scores
- Verify document type detection
- Check rule filtering logic
- Inspect `applicableRulesCount`
- Review AI agent response

### Report Issues
- Ensure JSON-LD file exists
- Verify rules file has `name` and `applicability`
- Check report generator loads both files
- Inspect browser console for errors

## References

- [ELI Ontology](http://data.europa.eu/eli/ontology)
- [Schema.org CreativeWork](https://schema.org/CreativeWork)
- [Digitalcheck Bund](https://www.digitalcheck.bund.de/)
- [EU Directive 2016/2102](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32016L2102)
- [Material Icons](https://fonts.google.com/icons)
