# Agentic Team Legal Digitization

Enterprise-grade legal document digitization system powered by [agentic-flow](https://github.com/ruvnet/agentic-flow) and [Deepset Haystack](https://haystack.deepset.ai/) with OpenRouter integration.

## Overview

This project combines ruvnet's agentic-flow framework (the first AI agent framework that gets smarter AND faster every time it runs) with Deepset's Haystack OpenRouter integration to create an intelligent, cost-effective legal document processing system. The system leverages multi-agent orchestration for automated legal document analysis, digitization, and processing workflows.

### Why This Stack?

- **Agentic-Flow**: Delivers 352ms → 1ms single edits, 85-99% cost savings, and persistent learning that improves from 70% to 90% accuracy
- **Deepset + OpenRouter**: Access to 200+ LLMs with unified API, streaming, provider routing, and model fallback
- **Perfect for Legal**: Combines speed, cost-efficiency, and accuracy critical for large-scale document processing

## Key Features

### Performance & Cost
- **Blazing Fast**: 0.1s vs 35s traditional latency through Agent Booster local transformations
- **Cost Optimization**: 85-99% cost savings (100 daily reviews: $240/mo → $36/mo)
- **Parallel Processing**: 3-5x speedup through swarm optimization

### Intelligence & Learning
- **ReasoningBank**: Persistent learning across tasks, eliminating repeated errors
- **Self-Improving**: 70% → 90% success rates with 46% faster execution over time
- **Multi-Model Router**: Intelligent model selection across 100+ LLMs

### Legal Document Processing
- **Automated Extraction**: Contracts, clauses, entities, dates, obligations
- **Classification**: Document type, jurisdiction, risk assessment
- **Compliance Checking**: Regulatory verification and validation
- **Version Control**: Document comparison and change tracking

### Enterprise Ready
- **QUIC Transport**: 50-70% faster connections with 0-RTT setup
- **Federation Hub**: Ephemeral agents with persistent cross-agent memory
- **150+ Agent Types**: Specialized agents for every legal processing task
- **Full MCP Support**: 200+ tools available through MCP ecosystem

## Architecture

### Core Components

1. **Agentic-Flow Framework** (ruvnet)
   - Multi-agent orchestration and coordination
   - AgentDB for reflexion memory and skill libraries
   - Causal memory graphs for context persistence
   - Automatic parallel execution through swarm optimization
   - Full MCP (Model Context Protocol) support

2. **Deepset Haystack with OpenRouter**
   - OpenRouterChatGenerator for unified LLM access
   - Support for multiple providers (OpenAI, Anthropic, Google, Cohere)
   - Streaming responses and provider routing
   - Tool integration for function-calling capabilities
   - Model fallback and redundancy

3. **Legal Digitization Pipeline**
   - Document ingestion and preprocessing
   - OCR and text extraction
   - Entity recognition and classification
   - Structured data extraction
   - Quality assurance and validation

## Prerequisites

- Node.js 18+ (for agentic-flow CLI)
- Python 3.10+ (for Deepset Haystack)
- API Keys (get them free):
  - [Anthropic API Key](https://console.anthropic.com/) (for Claude)
  - [OpenRouter API Key](https://openrouter.ai/keys) (access 200+ models)

## Installation

### Option 1: Quick Start (No Installation)

Start immediately using npx:

```bash
# Set your API key
export ANTHROPIC_API_KEY=your_anthropic_key_here

# Run agentic-flow directly
npx agentic-flow --help

# List all 150+ available agents
npx agentic-flow --list

# Start processing legal documents
npx agentic-flow --agent legal-processor --task "Extract contract terms" --optimize
```

### Option 2: Global Installation (Recommended)

```bash
# Install agentic-flow globally
npm install -g agentic-flow

# Install Deepset Haystack with OpenRouter
pip install openrouter-haystack haystack-ai

# Verify installation
agentic-flow --version
```

### Option 3: Full Development Setup

```bash
# Clone the repository
git clone <repository-url>
cd agentic-team-legal-digitization

# Install Node.js dependencies
npm install

# Install Python dependencies
pip install -r requirements.txt

# Copy environment template
cp .env.example .env

# Edit .env and add your API keys
```

### Environment Configuration

Create a `.env` file (or copy from `.env.example`):

```env
# Required: API Keys
ANTHROPIC_API_KEY=your_anthropic_api_key_here
OPENROUTER_API_KEY=your_openrouter_api_key_here

# Model Configuration (Cost-Optimized for Legal)
PRIMARY_MODEL=anthropic/claude-3.5-sonnet      # High accuracy
COST_MODEL=deepseek/deepseek-r1                # 85% cheaper ($0.55/$2.19 per 1M tokens)
FALLBACK_MODEL=openai/gpt-4o
LOCAL_MODEL=onnx/phi-4                          # Free offline processing

# Agentic Flow Features
AGENT_BOOSTER=true              # Enable 352ms → 1ms local transformations
REASONING_BANK=true             # Enable persistent learning
QUIC_TRANSPORT=true             # Enable 50-70% faster connections
FEDERATION_HUB=true             # Enable ephemeral agent coordination

# Router Optimization
ROUTER_PRIORITY=balanced        # Options: cost | quality | speed | balanced

# Legal Processing
OCR_ENGINE=tesseract
DOCUMENT_STORAGE_PATH=./documents
OUTPUT_PATH=./processed
MAX_PARALLEL_AGENTS=10
```

## Quick Start

### CLI Usage (Fastest Way)

```bash
# Set your API key
export ANTHROPIC_API_KEY=your_key_here

# Extract contract terms from a legal document
npx agentic-flow --agent legal-processor \
  --task "Extract all key terms, obligations, and parties from contract.pdf" \
  --optimize

# Analyze multiple documents with cost optimization
npx agentic-flow --agent document-analyzer \
  --task "Classify and extract entities from ./documents/*.pdf" \
  --priority cost

# Use specialized legal agents
npx agentic-flow --agent contract-reviewer \
  --task "Review employment contract for compliance issues" \
  --priority quality

# Process with reasoning persistence
npx agentic-flow --agent legal-processor \
  --task "Extract clauses and compare versions" \
  --reasoning-bank

# Available agents for legal work
npx agentic-flow --list | grep -E "legal|document|review"
```

### CLI Commands Reference

```bash
# Core commands
agentic-flow --agent <agent-type> --task "<description>" [options]

# Options
--optimize              # Enable all performance optimizations
--priority <value>      # cost | quality | speed | balanced
--reasoning-bank        # Enable persistent learning
--federation           # Enable ephemeral agent coordination

# AgentDB operations
npx agentdb reflexion store      # Store reasoning patterns
npx agentdb reflexion query      # Query learned patterns
npx agentdb skills list          # List acquired skills

# Federation Hub
npx agentic-flow federation start    # Start coordination hub
npx agentic-flow federation status   # Check agent status

# MCP Server (access 200+ tools)
npx agentic-flow mcp start          # Start MCP server
npx agentic-flow mcp list           # List available tools
```

### Programmatic Usage (Node.js)

```javascript
const { AgenticFlow } = require('agentic-flow');

// Initialize with optimizations
const flow = new AgenticFlow({
  apiKey: process.env.ANTHROPIC_API_KEY,
  openRouterKey: process.env.OPENROUTER_API_KEY,
  features: {
    agentBooster: true,      // 352ms → 1ms speedup
    reasoningBank: true,     // Persistent learning
    quicTransport: true,     // 50-70% faster
    federationHub: true      // Multi-agent coordination
  },
  router: {
    priority: 'balanced',    // cost | quality | speed | balanced
    costModel: 'deepseek/deepseek-r1',
    qualityModel: 'anthropic/claude-3.5-sonnet'
  }
});

// Process legal documents
const result = await flow.executeTask({
  agent: 'legal-processor',
  task: 'Extract all contract terms and obligations',
  input: './documents/contract.pdf',
  output: './processed/contract-analysis.json'
});

console.log(result);
```

### Programmatic Usage (Python + Haystack)

```python
import os
from haystack_integrations.components.generators.openrouter import OpenRouterChatGenerator
from haystack import Pipeline
from haystack.components.converters import PDFToDocument
from haystack.components.preprocessors import DocumentCleaner

# Initialize OpenRouter generator
generator = OpenRouterChatGenerator(
    api_key=os.getenv("OPENROUTER_API_KEY"),
    model="anthropic/claude-3.5-sonnet",
    generation_kwargs={
        "max_tokens": 4096,
        "temperature": 0.1,  # Low temp for legal accuracy
        "provider": {
            "order": ["anthropic", "openai", "google"],  # Fallback order
            "allow_fallbacks": True
        }
    },
    streaming_callback=lambda chunk: print(chunk.content, end="", flush=True)
)

# Build legal document processing pipeline
pipeline = Pipeline()
pipeline.add_component("pdf_converter", PDFToDocument())
pipeline.add_component("cleaner", DocumentCleaner())
pipeline.add_component("legal_analyzer", generator)

# Connect components
pipeline.connect("pdf_converter", "cleaner")
pipeline.connect("cleaner", "legal_analyzer")

# Process document
result = pipeline.run({
    "pdf_converter": {"sources": ["./documents/contract.pdf"]},
    "legal_analyzer": {
        "messages": [{
            "role": "user",
            "content": "Extract all key terms, parties, dates, and obligations from this contract."
        }]
    }
})

print(result)
```

## Supported Models

Access 200+ models through OpenRouter:

- **Anthropic**: claude-3.5-sonnet, claude-3-opus
- **OpenAI**: gpt-4o, gpt-4-turbo
- **Google**: gemini-pro, gemini-ultra
- **Meta**: llama-3-70b, llama-3-8b
- **Mistral**: mixtral-8x7b, mistral-large
- **DeepSeek**: deepseek-r1 (85% cost savings)
- **And many more...**

## Project Structure

```
agentic-team-legal-digitization/
├── src/
│   ├── agents/              # Agentic flow agents
│   ├── pipelines/           # Haystack processing pipelines
│   ├── processors/          # Document processors
│   ├── utils/               # Utility functions
│   └── config/              # Configuration files
├── documents/               # Input documents
├── processed/               # Processed output
├── tests/                   # Test suites
├── .env                     # Environment variables (create from .env.example)
├── .env.example             # Environment template
├── .gitignore               # Git ignore rules
├── package.json             # Node.js dependencies
├── requirements.txt         # Python dependencies
└── README.md
```

## Development

### Running Tests

```bash
npm test
```

### Linting

```bash
npm run lint
```

### Building

```bash
npm run build
```

### NPM Scripts

```bash
npm run start              # Start the application
npm run dev                # Development mode with watch
npm run process:legal      # Quick legal document processing
npm run process:contracts  # Contract review with quality priority
```

## Advanced Features

### AgentDB Integration

Enable persistent memory and learning:

```javascript
const agent = flow.createAgent({
  name: 'memory-enabled-agent',
  agentDB: {
    enabled: true,
    reflexion: true,
    skillLibrary: true,
    causalMemory: true
  }
});
```

### QUIC Transport

Enable high-performance networking:

```javascript
const flow = new AgenticFlow({
  transport: 'quic',
  multiThreaded: true
});
```

### Provider Routing

Configure fallback strategies:

```python
generator = OpenRouterChatGenerator(
    model='anthropic/claude-3.5-sonnet',
    generation_kwargs={
        "provider": {
            "order": ["anthropic", "openai", "google"],
            "allow_fallbacks": True
        }
    }
)
```

## Use Cases

- **Contract Analysis**: Automated extraction of key terms, clauses, and obligations
- **Legal Document Classification**: Categorization of documents by type and jurisdiction
- **Compliance Checking**: Verification against regulatory requirements
- **Document Comparison**: Identification of differences between versions
- **Entity Recognition**: Extraction of parties, dates, and legal entities
- **Due Diligence**: Bulk document review and risk assessment
- **Legal Research**: Automated case law and precedent analysis

## Performance

- **Cost**: 85-99% savings compared to traditional solutions
- **Speed**: QUIC transport for minimal latency (50-70% faster)
- **Scalability**: Distributed swarm processing with 3-5x speedup
- **Reliability**: Multi-model fallback and redundancy
- **Accuracy**: Self-improving from 70% to 90% with ReasoningBank

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

Apache-2.0

## Resources

- [Agentic-Flow Documentation](https://github.com/ruvnet/agentic-flow)
- [Deepset Haystack Documentation](https://haystack.deepset.ai/)
- [OpenRouter API Documentation](https://openrouter.ai/docs)
- [Claude Code Documentation](https://docs.claude.com/)

## Support

For issues and questions:
- Open an issue in this repository
- Check the [agentic-flow discussions](https://github.com/ruvnet/agentic-flow/discussions)
- Visit [Haystack community](https://haystack.deepset.ai/community)

## Roadmap

- [ ] Enhanced OCR capabilities with multiple engines
- [ ] Real-time collaboration features
- [ ] Advanced legal entity relationship mapping
- [ ] Integration with legal databases and APIs
- [ ] Multi-language support for international documents
- [ ] AgentDB production deployment (Q4 2025)
- [ ] Advanced reasoning and causal memory features
- [ ] Web UI for document management
- [ ] REST API for programmatic access
- [ ] Batch processing workflows

---

Built with [agentic-flow](https://github.com/ruvnet/agentic-flow) and [Deepset Haystack](https://haystack.deepset.ai/)
