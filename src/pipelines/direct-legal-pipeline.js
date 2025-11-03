/**
 * Direct Legal Document Processing Pipeline
 *
 * Processes German legal XML documents using direct XML parsing and structured extraction.
 * No shell commands - pure JavaScript analysis with optional AI enhancement.
 */

import fs from 'fs/promises';
import path from 'path';
import { XMLParser } from 'fast-xml-parser';

export class DirectLegalPipeline {
  constructor(config = {}) {
    this.modelPriority = config.modelPriority || 'balanced';
    this.enableAgentDB = config.enableAgentDB !== false;
    this.enableReasoningBank = config.enableReasoningBank !== false;
  }

  /**
   * Process a legal XML document and extract structured JSON
   */
  async processDocument(documentPath) {
    console.log(`📄 Processing: ${path.basename(documentPath)}\n`);

    const results = {
      documentPath,
      timestamp: new Date().toISOString(),
      stages: {},
      startTime: Date.now()
    };

    try {
      // Stage 1: Parse XML to get raw structure
      console.log('🔍 Stage 1: Parsing XML structure...');
      const xmlContent = await fs.readFile(documentPath, 'utf-8');
      const parser = new XMLParser({
        ignoreAttributes: false,
        attributeNamePrefix: '@_'
      });
      const parsedXML = parser.parse(xmlContent);
      results.stages.xmlParsing = {
        status: 'complete',
        documentType: 'German Legal XML (SGB)',
        parsedStructure: this.summarizeStructure(parsedXML)
      };
      console.log('✅ XML parsed\n');

      // Stage 2: Extract structured data directly from parsed XML
      console.log('🔬 Stage 2: Extracting structured legal data...');
      results.stages.extraction = this.extractStructuredData(parsedXML);
      console.log('✅ Extraction complete\n');

      // Stage 3: Validate Digitalcheck compliance
      console.log('⚖️  Stage 3: Validating Digitalcheck compliance...');
      results.stages.digitalcheck = this.validateDigitalcheck(results.stages.extraction);
      console.log('✅ Validation complete\n');

      // Stage 4: Generate structured JSON-LD output
      console.log('📊 Stage 4: Generating JSON-LD output...');
      results.stages.jsonLD = this.generateJSONLD(results);
      console.log('✅ JSON-LD generated\n');

      results.endTime = Date.now();
      results.duration = results.endTime - results.startTime;
      results.status = 'success';

      console.log(`\n✅ Processing complete in ${results.duration}ms\n`);
      return results;

    } catch (error) {
      console.error('❌ Pipeline error:', error.message);
      results.status = 'error';
      results.error = error.message;
      results.endTime = Date.now();
      results.duration = results.endTime - results.startTime;
      return results;
    }
  }

  /**
   * Summarize XML structure for debugging
   */
  summarizeStructure(parsedXML) {
    const doc = parsedXML.dokumente;
    if (!doc || !doc.norm) return { note: 'Unable to parse document structure' };

    const norms = Array.isArray(doc.norm) ? doc.norm : [doc.norm];
    return {
      totalNorms: norms.length,
      hasMetadata: !!norms[0]?.metadaten,
      hasTextData: !!norms[0]?.textdaten
    };
  }

  /**
   * Extract structured data directly from parsed XML
   */
  extractStructuredData(parsedXML) {
    const doc = parsedXML.dokumente;
    if (!doc || !doc.norm) {
      return { error: 'Invalid document structure' };
    }

    const norms = Array.isArray(doc.norm) ? doc.norm : [doc.norm];
    const mainNorm = norms[0];

    // Extract metadata
    const metadata = this.extractMetadata(mainNorm.metadaten);

    // Extract structure (chapters and sections)
    const structure = this.extractStructure(norms);

    // Extract cross-references
    const crossReferences = this.extractCrossReferences(norms);

    // Extract entities
    const entities = this.extractEntities(norms);

    // Identify key provisions
    const keyProvisions = this.extractKeyProvisions(norms);

    return {
      metadata,
      structure,
      crossReferences,
      entities,
      keyProvisions
    };
  }

  /**
   * Extract metadata from metadaten element
   */
  extractMetadata(metadaten) {
    if (!metadaten) return {};

    return {
      title: metadaten.langue || 'Unknown',
      jurabk: metadaten.jurabk || 'Unknown',
      publicationDate: metadaten['ausfertigung-datum']?.['#text'] ||
                       metadaten['ausfertigung-datum']?.['@_manuell'] || null,
      citation: metadaten.fundstelle ?
                `${metadaten.fundstelle.periodikum} ${metadaten.fundstelle.zitstelle}` : null,
      lastModified: this.extractLastModified(metadaten.standangabe),
      status: this.extractStatus(metadaten.standangabe)
    };
  }

  /**
   * Extract last modified date from standangabe
   */
  extractLastModified(standangabe) {
    if (!standangabe) return null;
    const stands = Array.isArray(standangabe) ? standangabe : [standangabe];

    // Find the most recent "Stand" entry
    const standEntry = stands.find(s => s.standtyp === 'Stand');
    if (!standEntry) return null;

    // Extract date from standkommentar (e.g., "zuletzt geändert durch Art. 2 G v. 3.4.2025 I Nr. 107")
    const match = standEntry.standkommentar?.match(/(\d{1,2}\.\d{1,2}\.\d{4})/);
    return match ? match[1] : null;
  }

  /**
   * Extract status from standangabe
   */
  extractStatus(standangabe) {
    if (!standangabe) return 'Unknown';
    const stands = Array.isArray(standangabe) ? standangabe : [standangabe];
    return stands.map(s => `${s.standtyp}: ${s.standkommentar}`).join('; ');
  }

  /**
   * Extract hierarchical structure (chapters, sections, paragraphs)
   */
  extractStructure(norms) {
    const chapters = [];

    // Group norms by chapter (gliederungseinheit)
    norms.forEach(norm => {
      const enbez = norm.metadaten?.enbez || 'Unknown';
      const titel = norm.metadaten?.titel || 'Untitled';

      // Check if this is a chapter/section marker
      if (norm.textdaten) {
        const text = this.extractText(norm.textdaten);

        chapters.push({
          number: chapters.length + 1,
          title: titel,
          paragraph: enbez,
          text: text,
          provisions: this.extractProvisions(text)
        });
      }
    });

    return {
      chapters: this.groupIntoChapters(chapters)
    };
  }

  /**
   * Group sections into chapters based on structure
   */
  groupIntoChapters(sections) {
    // Simple grouping - in reality, would need to parse gliederungseinheit
    // For now, treat each section as a standalone item
    return [{
      number: 1,
      title: 'Main Content',
      sections: sections.slice(0, 50) // Limit to first 50 for performance
    }];
  }

  /**
   * Extract text content from textdaten
   */
  extractText(textdaten) {
    if (!textdaten) return '';

    // Navigate the complex XML structure
    const content = textdaten.text?.Content || textdaten.Content;
    if (!content) return '';

    return this.extractContentRecursive(content).trim();
  }

  /**
   * Recursively extract text from nested content
   */
  extractContentRecursive(content) {
    if (typeof content === 'string') return content;
    if (!content) return '';

    let text = '';

    if (content['#text']) {
      text += content['#text'] + ' ';
    }

    // Handle nested elements
    for (const key in content) {
      if (key === '#text' || key.startsWith('@_')) continue;

      const value = content[key];
      if (Array.isArray(value)) {
        value.forEach(item => {
          text += this.extractContentRecursive(item) + ' ';
        });
      } else if (typeof value === 'object') {
        text += this.extractContentRecursive(value) + ' ';
      } else if (typeof value === 'string') {
        text += value + ' ';
      }
    }

    return text;
  }

  /**
   * Extract provisions from text
   */
  extractProvisions(text) {
    // Simple pattern matching for common legal provisions
    const provisions = [];

    // Match numbered lists (1., 2., etc.)
    const numberedMatches = text.match(/\d+\.\s+[^.]+\./g);
    if (numberedMatches) {
      provisions.push(...numberedMatches.map(m => m.trim()));
    }

    return provisions.slice(0, 5); // Limit to 5
  }

  /**
   * Extract cross-references (§ references)
   */
  extractCrossReferences(norms) {
    const references = [];

    norms.forEach(norm => {
      const text = this.extractText(norm.textdaten);
      const enbez = norm.metadaten?.enbez || '';

      // Find § references
      const matches = text.match(/§\s*\d+[a-z]?/g);
      if (matches) {
        matches.forEach(ref => {
          references.push({
            from: enbez,
            to: ref.trim(),
            context: 'Referenced in text'
          });
        });
      }
    });

    return references.slice(0, 20); // Limit to 20
  }

  /**
   * Extract entities (authorities, definitions)
   */
  extractEntities(norms) {
    const authorities = new Set();
    const definitions = [];

    norms.forEach(norm => {
      const text = this.extractText(norm.textdaten);

      // Find common authorities
      const authorityMatches = text.match(/(Jugendamt|Landesjugendamt|Bundesministerium|Träger der [^.]+)/g);
      if (authorityMatches) {
        authorityMatches.forEach(auth => authorities.add(auth.trim()));
      }

      // Find definitions (terms in quotes or after "Begriff:")
      const defMatches = text.match(/„([^"]+)"/g);
      if (defMatches) {
        defMatches.forEach(def => {
          definitions.push({
            term: def.replace(/[„"]/g, ''),
            definition: 'As defined in text'
          });
        });
      }
    });

    return {
      authorities: Array.from(authorities).slice(0, 10),
      definitions: definitions.slice(0, 10)
    };
  }

  /**
   * Extract key provisions
   */
  extractKeyProvisions(norms) {
    const provisions = [];

    norms.slice(0, 10).forEach(norm => { // Limit to first 10 norms
      const enbez = norm.metadaten?.enbez || '';
      const titel = norm.metadaten?.titel || '';
      const text = this.extractText(norm.textdaten);

      if (enbez && titel) {
        provisions.push({
          paragraph: enbez,
          title: titel,
          importance: this.assessImportance(text),
          summary: this.generateSummary(text)
        });
      }
    });

    return provisions;
  }

  /**
   * Assess importance of a provision
   */
  assessImportance(text) {
    // Simple heuristic based on keywords
    const highKeywords = ['Pflicht', 'muss', 'verboten', 'Recht', 'Anspruch'];
    const mediumKeywords = ['soll', 'sollte', 'kann'];

    if (highKeywords.some(kw => text.includes(kw))) return 'high';
    if (mediumKeywords.some(kw => text.includes(kw))) return 'medium';
    return 'low';
  }

  /**
   * Generate summary (first sentence or up to 100 chars)
   */
  generateSummary(text) {
    const firstSentence = text.split(/[.!?]/)[0];
    return firstSentence.length > 100
      ? firstSentence.substring(0, 100) + '...'
      : firstSentence;
  }

  /**
   * Validate against Digitalcheck principles
   */
  validateDigitalcheck(extractedData) {
    // Simple rule-based validation
    const clarity = this.assessClarity(extractedData);
    const consistency = this.assessConsistency(extractedData);
    const completeness = this.assessCompleteness(extractedData);
    const digitalSuitability = this.assessDigitalSuitability(extractedData);

    const overallScore = (clarity.score + consistency.score + completeness.score + digitalSuitability.score) / 4;

    return {
      digitalcheck: {
        clarity,
        consistency,
        completeness,
        digitalSuitability,
        overallScore,
        overallGrade: this.getGrade(overallScore)
      }
    };
  }

  assessClarity(data) {
    let score = 0.7; // Base score
    const issues = [];
    const recommendations = [];

    // Check if definitions are provided
    if (data.entities?.definitions?.length > 0) {
      score += 0.1;
    } else {
      issues.push('Limited definitions found');
      recommendations.push('Add more term definitions');
    }

    // Check structure clarity
    if (data.structure?.chapters?.length > 0) {
      score += 0.1;
    }

    return { score: Math.min(score, 1.0), grade: this.getGrade(score), issues, recommendations };
  }

  assessConsistency(data) {
    let score = 0.75; // Base score
    const issues = [];
    const recommendations = [];

    // Check for consistent cross-references
    if (data.crossReferences?.length > 0) {
      score += 0.15;
    } else {
      issues.push('Few cross-references found');
    }

    return { score: Math.min(score, 1.0), grade: this.getGrade(score), issues, recommendations };
  }

  assessCompleteness(data) {
    let score = 0.7; // Base score
    const issues = [];
    const recommendations = [];

    // Check metadata completeness
    if (data.metadata?.publicationDate) score += 0.1;
    if (data.metadata?.lastModified) score += 0.1;
    if (data.metadata?.citation) score += 0.1;

    if (!data.metadata?.publicationDate) {
      issues.push('Publication date missing');
    }

    return { score: Math.min(score, 1.0), grade: this.getGrade(score), issues, recommendations };
  }

  assessDigitalSuitability(data) {
    let score = 0.8; // Good base score for XML
    const issues = [];
    const recommendations = [];

    // XML is inherently machine-readable
    score += 0.1;

    // Check for structured provisions
    if (data.keyProvisions?.length > 0) {
      score += 0.1;
    }

    return { score: Math.min(score, 1.0), grade: this.getGrade(score), issues, recommendations };
  }

  getGrade(score) {
    if (score >= 0.9) return 'A';
    if (score >= 0.8) return 'B';
    if (score >= 0.7) return 'C';
    if (score >= 0.6) return 'D';
    return 'F';
  }

  /**
   * Generate JSON-LD structured data
   */
  generateJSONLD(results) {
    const { extraction, digitalcheck } = results.stages;

    const jsonLD = {
      '@context': {
        '@vocab': 'http://schema.org/',
        'legal': 'http://data.europa.eu/eli/ontology#',
        'digitalcheck': 'http://digitalcheck.bund.de/ontology#'
      },
      '@type': 'Legislation',
      '@id': `urn:lex:de:bgbl:${extraction?.metadata?.jurabk || 'unknown'}`,
      'name': extraction?.metadata?.title || 'Unknown',
      'legislationIdentifier': extraction?.metadata?.jurabk || 'Unknown',
      'datePublished': extraction?.metadata?.publicationDate || null,
      'dateModified': extraction?.metadata?.lastModified || null,
      'citation': extraction?.metadata?.citation || null,
      'legislationJurisdiction': {
        '@type': 'Country',
        'name': 'Germany'
      },
      'legislationType': 'Federal Law (Bundesgesetz)',
      'legislationConsolidates': extraction?.structure?.chapters?.[0]?.sections?.length || 0,
      'digitalcheck:complianceScore': {
        'clarity': digitalcheck?.digitalcheck?.clarity?.score || null,
        'clarityGrade': digitalcheck?.digitalcheck?.clarity?.grade || null,
        'consistency': digitalcheck?.digitalcheck?.consistency?.score || null,
        'consistencyGrade': digitalcheck?.digitalcheck?.consistency?.grade || null,
        'completeness': digitalcheck?.digitalcheck?.completeness?.score || null,
        'completenessGrade': digitalcheck?.digitalcheck?.completeness?.grade || null,
        'digitalSuitability': digitalcheck?.digitalcheck?.digitalSuitability?.score || null,
        'digitalSuitabilityGrade': digitalcheck?.digitalcheck?.digitalSuitability?.grade || null,
        'overall': digitalcheck?.digitalcheck?.overallScore || null,
        'grade': digitalcheck?.digitalcheck?.overallGrade || null
      },
      'hasPart': (extraction?.keyProvisions || []).map(prov => ({
        '@type': 'LegislationObject',
        'identifier': prov.paragraph,
        'name': prov.title,
        'description': prov.summary,
        'importance': prov.importance
      })),
      'mentions': (extraction?.entities?.authorities || []).map(auth => ({
        '@type': 'Organization',
        'name': auth
      })),
      'defines': (extraction?.entities?.definitions || []).map(def => ({
        '@type': 'DefinedTerm',
        'name': def.term,
        'description': def.definition
      }))
    };

    return jsonLD;
  }

  /**
   * Save results to file
   */
  async saveResults(results, outputPath) {
    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    await fs.mkdir(outputDir, { recursive: true });

    // Save main results
    await fs.writeFile(
      outputPath,
      JSON.stringify(results, null, 2),
      'utf-8'
    );
    console.log(`💾 Results saved to ${outputPath}`);

    // Save JSON-LD separately
    if (results.stages.jsonLD) {
      const jsonLDPath = outputPath.replace('.json', '.jsonld');
      await fs.writeFile(
        jsonLDPath,
        JSON.stringify(results.stages.jsonLD, null, 2),
        'utf-8'
      );
      console.log(`💾 JSON-LD saved to ${jsonLDPath}`);
    }
  }
}

// Export convenience function
export async function processLegalDocument(documentPath, config = {}) {
  const pipeline = new DirectLegalPipeline(config);
  return await pipeline.processDocument(documentPath);
}
