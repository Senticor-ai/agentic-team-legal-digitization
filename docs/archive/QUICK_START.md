# Quick Start Guide

Your legal document digitization system is ready! Here's how to get started immediately.

## ✅ What's Working

- **agentic-flow v1.9.1** with OpenRouter integration
- **Cost-optimized** processing (deepseek for $0.55/$2.19 per 1M tokens)
- **Successfully tested** with German legal document (SGB 8)
- **All dependencies installed** (Node.js + Python)

## 🚀 Run Your First Document

```bash
# Process the sample German legal document
npx agentic-flow --agent researcher \
  --task "Analyze ./sample-test-data/BJNR111630990.xml and extract all legal provisions" \
  --priority cost
```

## 📋 Common Commands

### 1. Extract Document Structure

```bash
npx agentic-flow --agent researcher \
  --task "Extract metadata, chapters, and key provisions from ./sample-test-data/BJNR111630990.xml"
```

### 2. Validate Against Digitalcheck

```bash
npx agentic-flow --agent researcher \
  --task "Validate document against Digitalcheck principles: clarity, consistency, completeness, digital suitability" \
  --priority quality
```

### 3. Create Processing Pipeline

```bash
npx agentic-flow --agent planner \
  --task "Create a pipeline for processing German legal XML documents with metadata extraction and validation"
```

### 4. Implement Custom Parser

```bash
npx agentic-flow --agent coder \
  --task "Create a Python parser for German legal XML that extracts paragraphs, sections, and cross-references"
```

## 🎯 Recommended Workflow

### For Single Document Processing

```bash
# Step 1: Analyze
npx agentic-flow --agent researcher \
  --task "Analyze legal document structure" \
  --priority cost

# Step 2: Extract
npx agentic-flow --agent researcher \
  --task "Extract all metadata and provisions" \
  --priority cost

# Step 3: Validate
npx agentic-flow --agent researcher \
  --task "Validate compliance with Digitalcheck and EU regulations" \
  --priority quality
```

### For Batch Processing

```bash
# Start federation hub
npx agentic-flow federation start

# Process multiple documents
for doc in documents/*.xml; do
  npx agentic-flow --agent researcher \
    --task "Process $doc" \
    --federation \
    --priority cost &
done
```

## 💡 Available Agents

| Agent | Use For | Priority |
|-------|---------|----------|
| `researcher` | Document analysis, extraction | cost |
| `planner` | Workflow design, pipeline creation | quality |
| `coder` | Implementation, parser development | balanced |
| `tester` | Test creation, validation rules | quality |
| `reviewer` | Quality assurance, compliance review | quality |

## 📊 Cost Estimates

| Task | Model | Cost per 1K docs |
|------|-------|------------------|
| Metadata extraction | deepseek | $0.30 |
| Full analysis | deepseek | $0.50 |
| Validation (quality) | claude-3.5 | $3.00 |

## 🔧 Configuration

Your `.env` is configured for OpenRouter only:

```env
OPENROUTER_API_KEY=sk-or-v1-... (configured ✓)
PRIMARY_MODEL=anthropic/claude-3.5-sonnet
COST_MODEL=deepseek/deepseek-r1
ROUTER_PRIORITY=balanced
```

## 📚 Documentation

- **Full Recommendations**: [RECOMMENDATIONS.md](RECOMMENDATIONS.md)
- **Project README**: [README.md](README.md)
- **Setup Guide**: [SETUP_COMPLETE.md](SETUP_COMPLETE.md)

## 🎓 Learning Resources

- [agentic-flow docs](https://github.com/ruvnet/agentic-flow)
- [OpenRouter models](https://openrouter.ai/docs)
- [Haystack docs](https://haystack.deepset.ai/)

## 🐛 Troubleshooting

### Agent not found?

```bash
# List all available agents
npx agentic-flow --list
```

### Need help with a task?

```bash
npx agentic-flow --help
```

### Want to see agent details?

```bash
npx agentic-flow agent info researcher
```

---

**Start processing your legal documents now!** 🚀
