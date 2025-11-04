/**
 * Digitalcheck Report Generator
 *
 * Generates comprehensive HTML reports for legal document Digitalcheck compliance assessments.
 * Features:
 * - German language throughout
 * - EU and German regulation references
 * - Deep links to official sources
 * - Verbatim evidence extraction
 * - Digital evidence locker for metadata
 * - Fully enumerated definitions and authorities
 * - Senticor-inspired UI design (bright mode)
 * - Google Material Icons
 */

import fs from 'fs/promises';
import path from 'path';

// Deep link references for Digitalcheck and EU regulations
const REFERENCE_LINKS = {
  digitalcheck: 'https://www.digitalcheck.bund.de/',
  digitalcheckPrinciples: 'https://www.digitalcheck.bund.de/Webs/DC/DE/grundlagen/grundlagen-node.html',
  euAccessibility: 'https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32016L2102',
  euSingleDigitalGateway: 'https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32018R1724',
  eliOntology: 'http://data.europa.eu/eli/ontology',
  gesetzeImInternet: 'https://www.gesetze-im-internet.de/'
};

export class DigitalcheckReportGenerator {
  /**
   * Generate HTML report from JSON-LD results
   */
  async generateReport(jsonldPath, outputPath) {
    console.log(`📄 Generating Digitalcheck report from: ${path.basename(jsonldPath)}`);

    // Load JSON-LD data
    const jsonldContent = await fs.readFile(jsonldPath, 'utf-8');
    const data = JSON.parse(jsonldContent);

    // Load companion .results.json for full metadata
    const resultsPath = jsonldPath.replace('.jsonld', '').replace('.results', '') + '.results.json';
    let fullResults = null;
    try {
      const resultsContent = await fs.readFile(resultsPath, 'utf-8');
      fullResults = JSON.parse(resultsContent);
    } catch (error) {
      console.warn('⚠️  Could not load full results JSON:', error.message);
    }

    // Load Digitalcheck rules for deep linking
    const rulesPath = path.join(process.cwd(), 'src/validators/digitalcheck-rules.json');
    let rules = null;
    try {
      const rulesContent = await fs.readFile(rulesPath, 'utf-8');
      rules = JSON.parse(rulesContent);
    } catch (error) {
      console.warn('⚠️  Could not load Digitalcheck rules:', error.message);
    }

    // Extract compliance assessment
    const assessment = data['digitalcheck:complianceAssessment'];
    if (!assessment) {
      throw new Error('No Digitalcheck compliance assessment found in JSON-LD');
    }

    // Generate HTML
    const html = this.generateHTML(data, assessment, fullResults, rules);

    // Save report
    await fs.writeFile(outputPath, html, 'utf-8');
    console.log(`✅ Report saved to: ${outputPath}`);

    return outputPath;
  }

  /**
   * Generate complete HTML report
   */
  generateHTML(data, assessment, fullResults, rules) {
    const documentTitle = data.name || 'Rechtsdokument';
    const reportDate = new Date().toLocaleDateString('de-DE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    return `<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Digitalcheck-Bericht: ${this.escapeHtml(documentTitle)}</title>

    <!-- Google Material Icons -->
    <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">

    <style>
        ${this.generateCSS()}
    </style>
</head>
<body>
    <div class="container">
        ${this.generateHeader(documentTitle, assessment, reportDate)}
        ${this.generateDocumentInfo(data)}
        ${this.generateSummary(assessment, data)}
        ${this.generatePrinciplesOverview(assessment)}
        ${this.generateDetailedAssessment(assessment, rules)}
        ${this.generateDefinitions(fullResults)}
        ${this.generateAuthorities(fullResults)}
        ${this.generateEvidenceLocker(data, fullResults)}
        ${this.generateFooter()}
    </div>

    <script>
        ${this.generateJavaScript()}
    </script>
</body>
</html>`;
  }

  /**
   * Generate CSS with Senticor-inspired design (bright mode)
   */
  generateCSS() {
    return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        :root {
            --primary-color: #2563eb;
            --secondary-color: #7c3aed;
            --success-color: #10b981;
            --warning-color: #f59e0b;
            --danger-color: #ef4444;
            --text-dark: #1f2937;
            --text-medium: #4b5563;
            --text-light: #6b7280;
            --bg-light: #f9fafb;
            --bg-white: #ffffff;
            --border-color: #e5e7eb;
            --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
            --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
            --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            line-height: 1.6;
            color: var(--text-dark);
            background: var(--bg-light);
        }

        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: var(--bg-white);
            box-shadow: var(--shadow-lg);
        }

        /* Header */
        .report-header {
            background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
            color: white;
            padding: 3rem 2.5rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 2rem;
        }

        .header-content h1 {
            font-size: 2em;
            margin-bottom: 0.5rem;
            font-weight: 600;
        }

        .header-meta {
            font-size: 0.95em;
            opacity: 0.95;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .header-meta .material-icons {
            font-size: 1.2em;
        }

        .overall-grade-badge {
            background: rgba(255,255,255,0.15);
            padding: 1.5rem 2.5rem;
            border-radius: 0.5rem;
            text-align: center;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
        }

        .grade-label {
            font-size: 0.9em;
            margin-bottom: 0.5rem;
            opacity: 0.95;
        }

        .grade-value {
            font-size: 3.5em;
            font-weight: bold;
            line-height: 1;
        }

        .grade-score {
            font-size: 1.1em;
            margin-top: 0.5rem;
            opacity: 0.9;
        }

        /* Grade colors */
        .grade-a { color: #10b981; }
        .grade-b { color: #3b82f6; }
        .grade-c { color: #f59e0b; }
        .grade-d { color: #f97316; }
        .grade-f { color: #ef4444; }

        /* Sections */
        section {
            padding: 2.5rem;
            border-bottom: 1px solid var(--border-color);
        }

        section h2 {
            font-size: 1.75em;
            margin-bottom: 1.5rem;
            color: var(--text-dark);
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        section h2 .material-icons {
            font-size: 1.2em;
            color: var(--primary-color);
        }

        section h3 {
            font-size: 1.3em;
            margin-bottom: 1rem;
            color: var(--text-dark);
            font-weight: 600;
        }

        /* Cards */
        .card {
            background: var(--bg-white);
            border: 1px solid var(--border-color);
            border-radius: 0.5rem;
            padding: 1.5rem;
            margin-bottom: 1.5rem;
            transition: box-shadow 0.2s;
        }

        .card:hover {
            box-shadow: var(--shadow-md);
        }

        /* Document Info */
        .document-info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 1.5rem;
        }

        .info-item {
            display: flex;
            align-items: start;
            gap: 1rem;
        }

        .info-item .material-icons {
            color: var(--primary-color);
            margin-top: 0.2rem;
        }

        .info-item strong {
            display: block;
            color: var(--text-dark);
            margin-bottom: 0.25rem;
        }

        .info-item span {
            color: var(--text-medium);
        }

        /* Summary */
        .summary-box {
            background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
            border-left: 4px solid var(--primary-color);
            padding: 1.5rem;
            border-radius: 0.5rem;
            margin-bottom: 1.5rem;
        }

        .summary-box p {
            color: var(--text-dark);
            line-height: 1.8;
            margin-bottom: 1rem;
        }

        .summary-box .references {
            margin-top: 1rem;
            padding-top: 1rem;
            border-top: 1px solid rgba(37, 99, 235, 0.2);
        }

        .summary-box .references h4 {
            font-size: 0.95em;
            color: var(--text-medium);
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .reference-link {
            display: inline-flex;
            align-items: center;
            gap: 0.25rem;
            color: var(--primary-color);
            text-decoration: none;
            font-size: 0.9em;
            padding: 0.25rem 0.5rem;
            border-radius: 0.25rem;
            transition: background 0.2s;
        }

        .reference-link:hover {
            background: rgba(37, 99, 235, 0.1);
        }

        .reference-link .material-icons {
            font-size: 1em;
        }

        /* Principles Overview Grid */
        .principles-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 1.5rem;
            margin-top: 1.5rem;
        }

        .principle-card {
            background: var(--bg-white);
            border: 1px solid var(--border-color);
            border-radius: 0.5rem;
            padding: 1.5rem;
            transition: all 0.2s;
            cursor: pointer;
            text-decoration: none;
            color: inherit;
            display: block;
        }

        .principle-card:hover {
            box-shadow: var(--shadow-md);
            transform: translateY(-2px);
        }

        .principle-card-header {
            display: flex;
            justify-content: space-between;
            align-items: start;
            margin-bottom: 1rem;
        }

        .principle-card h3 {
            font-size: 1.2em;
            margin: 0;
            color: var(--text-dark);
        }

        .principle-grade-badge {
            padding: 0.5rem 1rem;
            border-radius: 0.25rem;
            font-weight: bold;
            font-size: 1.5em;
        }

        .principle-grade-badge.grade-a { background: #d1fae5; color: #065f46; }
        .principle-grade-badge.grade-b { background: #dbeafe; color: #1e40af; }
        .principle-grade-badge.grade-c { background: #fef3c7; color: #92400e; }
        .principle-grade-badge.grade-d { background: #fed7aa; color: #9a3412; }
        .principle-grade-badge.grade-f { background: #fee2e2; color: #991b1b; }

        .principle-stats {
            display: flex;
            gap: 1rem;
            font-size: 0.9em;
            color: var(--text-medium);
        }

        .principle-stats .material-icons {
            font-size: 1em;
            vertical-align: middle;
        }

        /* Detailed Assessment */
        .principle-section {
            margin-bottom: 3rem;
        }

        .principle-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
            padding-bottom: 1rem;
            border-bottom: 2px solid var(--border-color);
        }

        .rules-list {
            display: flex;
            flex-direction: column;
            gap: 1rem;
        }

        .rule-item {
            border: 1px solid var(--border-color);
            border-radius: 0.5rem;
            overflow: hidden;
        }

        .rule-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1rem 1.5rem;
            cursor: pointer;
            transition: background 0.2s;
        }

        .rule-header:hover {
            background: var(--bg-light);
        }

        .rule-item.compliant .rule-header {
            background: #f0fdf4;
            border-left: 4px solid var(--success-color);
        }

        .rule-item.non-compliant .rule-header {
            background: #fef2f2;
            border-left: 4px solid var(--danger-color);
        }

        .rule-title {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            flex: 1;
        }

        .rule-status-icon {
            font-size: 1.5em;
        }

        .rule-item.compliant .rule-status-icon {
            color: var(--success-color);
        }

        .rule-item.non-compliant .rule-status-icon {
            color: var(--danger-color);
        }

        .rule-id {
            font-family: 'Courier New', monospace;
            font-size: 0.85em;
            color: var(--text-light);
            background: rgba(0,0,0,0.05);
            padding: 0.25rem 0.5rem;
            border-radius: 0.25rem;
        }

        .expand-icon {
            color: var(--text-light);
            transition: transform 0.2s;
        }

        .rule-item.expanded .expand-icon {
            transform: rotate(180deg);
        }

        .rule-details {
            display: none;
            padding: 1.5rem;
            border-top: 1px solid var(--border-color);
            background: var(--bg-white);
        }

        .rule-item.expanded .rule-details {
            display: block;
        }

        .rule-reference {
            background: var(--bg-light);
            padding: 1rem;
            border-radius: 0.5rem;
            margin-bottom: 1rem;
            border: 1px solid var(--border-color);
        }

        .rule-reference h5 {
            font-size: 0.9em;
            color: var(--text-medium);
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .rule-reference h5 .material-icons {
            font-size: 1em;
        }

        .rule-text {
            font-size: 0.95em;
            color: var(--text-dark);
            line-height: 1.6;
        }

        .evidence-box {
            margin: 1rem 0;
        }

        .evidence-box h5 {
            font-size: 0.9em;
            color: var(--text-medium);
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .evidence-box h5 .material-icons {
            font-size: 1em;
        }

        .evidence-text {
            background: #fffbeb;
            border-left: 3px solid var(--warning-color);
            padding: 1rem;
            border-radius: 0.25rem;
            font-size: 0.95em;
            line-height: 1.7;
            color: var(--text-dark);
        }

        .evidence-verbatim {
            background: var(--text-dark);
            color: #e5e7eb;
            padding: 1rem;
            border-radius: 0.25rem;
            font-family: 'Courier New', monospace;
            font-size: 0.85em;
            line-height: 1.6;
            overflow-x: auto;
            white-space: pre-wrap;
            word-wrap: break-word;
        }

        .issues-box {
            margin-top: 1rem;
        }

        .issues-box h5 {
            font-size: 0.9em;
            color: var(--danger-color);
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .issues-box h5 .material-icons {
            font-size: 1em;
        }

        .issues-list {
            list-style: none;
            padding: 0;
        }

        .issues-list li {
            background: #fef2f2;
            border-left: 3px solid var(--danger-color);
            padding: 0.75rem 1rem;
            margin-bottom: 0.5rem;
            border-radius: 0.25rem;
            font-size: 0.9em;
        }

        /* Definitions & Authorities */
        .definitions-grid, .authorities-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
            gap: 1rem;
            margin-top: 1rem;
        }

        .definition-card, .authority-card {
            background: var(--bg-light);
            border: 1px solid var(--border-color);
            border-radius: 0.5rem;
            padding: 1rem;
        }

        .definition-term, .authority-name {
            font-weight: 600;
            color: var(--text-dark);
            margin-bottom: 0.5rem;
            font-size: 1.05em;
        }

        .definition-text {
            color: var(--text-medium);
            font-size: 0.95em;
            line-height: 1.6;
        }

        .definition-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 0.5rem;
        }

        .definition-paragraph {
            font-size: 0.85em;
            color: var(--primary-color);
            font-weight: 500;
        }

        .definition-details {
            margin-top: 0.75rem;
            border-top: 1px solid var(--border-color);
            padding-top: 0.75rem;
        }

        .definition-details summary {
            cursor: pointer;
            font-size: 0.9em;
            color: var(--primary-color);
            display: flex;
            align-items: center;
            gap: 0.25rem;
            user-select: none;
        }

        .definition-details summary:hover {
            color: var(--secondary-color);
        }

        .definition-details summary .material-icons {
            font-size: 1em;
            transition: transform 0.2s;
        }

        .definition-details[open] summary .material-icons {
            transform: rotate(180deg);
        }

        .definition-fulltext {
            margin-top: 0.5rem;
            padding: 0.75rem;
            background: var(--bg-white);
            border-left: 3px solid var(--primary-color);
            font-size: 0.9em;
            line-height: 1.6;
            color: var(--text-dark);
        }

        .authority-paragraphs {
            margin-top: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .paragraph-tag {
            display: inline-block;
            background: var(--primary-color);
            color: white;
            padding: 0.15rem 0.4rem;
            border-radius: 0.25rem;
            font-size: 0.85em;
            font-weight: 500;
        }

        /* Evidence Locker */
        .evidence-locker {
            background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
            border: 1px solid var(--border-color);
            border-radius: 0.5rem;
            padding: 1.5rem;
        }

        .metadata-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 1rem;
            margin-top: 1rem;
        }

        .metadata-item {
            background: var(--bg-white);
            border: 1px solid var(--border-color);
            border-radius: 0.5rem;
            padding: 1rem;
        }

        .metadata-label {
            font-size: 0.85em;
            color: var(--text-light);
            margin-bottom: 0.25rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }

        .metadata-value {
            color: var(--text-dark);
            font-family: 'Courier New', monospace;
            font-size: 0.9em;
            word-break: break-all;
        }

        /* Footer */
        .report-footer {
            background: var(--bg-light);
            padding: 2rem;
            text-align: center;
            color: var(--text-medium);
            font-size: 0.9em;
        }

        .report-footer a {
            color: var(--primary-color);
            text-decoration: none;
        }

        .report-footer a:hover {
            text-decoration: underline;
        }

        /* Print styles */
        @media print {
            body {
                background: white;
            }
            .container {
                box-shadow: none;
            }
            .principle-card, .rule-item {
                page-break-inside: avoid;
            }
            .rule-details {
                display: block !important;
            }
        }

        /* Responsive */
        @media (max-width: 768px) {
            .report-header {
                flex-direction: column;
                text-align: center;
            }

            .principles-grid {
                grid-template-columns: 1fr;
            }

            .document-info-grid {
                grid-template-columns: 1fr;
            }
        }
    `;
  }

  /**
   * Generate header section
   */
  generateHeader(documentTitle, assessment, reportDate) {
    const gradeClass = `grade-${assessment.grade.toLowerCase()}`;
    const scorePercent = Math.round(assessment.overall * 100);

    return `
        <header class="report-header">
            <div class="header-content">
                <h1>Digitalcheck-Bericht</h1>
                <div class="header-meta">
                    <span class="material-icons">description</span>
                    <span>${this.escapeHtml(documentTitle)}</span>
                </div>
                <div class="header-meta">
                    <span class="material-icons">calendar_today</span>
                    <span>${reportDate}</span>
                </div>
            </div>
            <div class="overall-grade-badge">
                <div class="grade-label">Gesamtnote</div>
                <div class="grade-value ${gradeClass}">${assessment.grade}</div>
                <div class="grade-score">${scorePercent}%</div>
            </div>
        </header>
    `;
  }

  /**
   * Generate document information section
   */
  generateDocumentInfo(data) {
    const pubDate = data.datePublished ? new Date(data.datePublished).toLocaleDateString('de-DE') : 'Unbekannt';

    return `
        <section id="document-info">
            <h2>
                <span class="material-icons">info</span>
                Dokumentinformationen
            </h2>
            <div class="document-info-grid">
                <div class="info-item">
                    <span class="material-icons">badge</span>
                    <div>
                        <strong>Kennung</strong>
                        <span>${this.escapeHtml(data.legislationIdentifier || 'N/A')}</span>
                    </div>
                </div>
                <div class="info-item">
                    <span class="material-icons">gavel</span>
                    <div>
                        <strong>Art</strong>
                        <span>${this.escapeHtml(data.legislationType || 'N/A')}</span>
                    </div>
                </div>
                <div class="info-item">
                    <span class="material-icons">public</span>
                    <div>
                        <strong>Rechtsgebiet</strong>
                        <span>${this.escapeHtml(data.legislationJurisdiction?.name || 'N/A')}</span>
                    </div>
                </div>
                <div class="info-item">
                    <span class="material-icons">event</span>
                    <div>
                        <strong>Veröffentlicht</strong>
                        <span>${pubDate}</span>
                    </div>
                </div>
                <div class="info-item">
                    <span class="material-icons">format_quote</span>
                    <div>
                        <strong>Fundstelle</strong>
                        <span>${this.escapeHtml(data.citation || 'N/A')}</span>
                    </div>
                </div>
                <div class="info-item">
                    <span class="material-icons">link</span>
                    <div>
                        <strong>ELI URI</strong>
                        <span class="metadata-value">${this.escapeHtml(data['@id'] || 'N/A')}</span>
                    </div>
                </div>
            </div>
        </section>
    `;
  }

  /**
   * Generate summary section with references
   */
  generateSummary(assessment, data) {
    const summaryText = assessment.summary || 'Keine Zusammenfassung verfügbar.';

    return `
        <section id="summary">
            <h2>
                <span class="material-icons">summarize</span>
                Zusammenfassung
            </h2>
            <div class="summary-box">
                <p>${this.escapeHtml(summaryText)}</p>

                <div class="references">
                    <h4>
                        <span class="material-icons">source</span>
                        Rechtsgrundlagen und Referenzen
                    </h4>
                    <p style="font-size: 0.9em; color: var(--text-medium); margin-bottom: 0.75rem;">
                        Diese Bewertung basiert auf den Digitalcheck-Prinzipien des Bundes sowie einschlägigen EU-Richtlinien zur Digitalisierung und Barrierefreiheit öffentlicher Dienste.
                    </p>
                    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                        <a href="${REFERENCE_LINKS.digitalcheck}" target="_blank" class="reference-link" title="Digitalcheck des Bundes">
                            <span class="material-icons">policy</span>
                            Digitalcheck Bund
                        </a>
                        <a href="${REFERENCE_LINKS.digitalcheckPrinciples}" target="_blank" class="reference-link" title="Digitalcheck Grundlagen und Prinzipien">
                            <span class="material-icons">menu_book</span>
                            DC Prinzipien
                        </a>
                        <a href="${REFERENCE_LINKS.euAccessibility}" target="_blank" class="reference-link" title="EU-Richtlinie 2016/2102 über Barrierefreiheit">
                            <span class="material-icons">accessibility</span>
                            EU RL 2016/2102
                        </a>
                        <a href="${REFERENCE_LINKS.euSingleDigitalGateway}" target="_blank" class="reference-link" title="EU-Verordnung 2018/1724 über das Single Digital Gateway">
                            <span class="material-icons">language</span>
                            EU VO 2018/1724
                        </a>
                        <a href="${REFERENCE_LINKS.eliOntology}" target="_blank" class="reference-link" title="European Legislation Identifier Ontologie">
                            <span class="material-icons">schema</span>
                            ELI Ontologie
                        </a>
                        <a href="${REFERENCE_LINKS.gesetzeImInternet}" target="_blank" class="reference-link" title="Gesetze im Internet">
                            <span class="material-icons">account_balance</span>
                            Gesetze im Internet
                        </a>
                    </div>
                </div>
            </div>
        </section>
    `;
  }

  /**
   * Generate principles overview grid
   */
  generatePrinciplesOverview(assessment) {
    const principlesHTML = assessment.principles.map(principle => {
      const gradeClass = `grade-${principle.grade.toLowerCase()}`;
      const scorePercent = Math.round(principle.score * 100);
      const compliantCount = principle.rules.filter(r => r.compliant).length;
      const totalCount = principle.rules.length;
      const nonCompliantCount = totalCount - compliantCount;

      return `
                <a href="#principle-${principle.id}" class="principle-card">
                    <div class="principle-card-header">
                        <h3>${this.escapeHtml(principle.name)}</h3>
                        <div class="principle-grade-badge ${gradeClass}">
                            ${principle.grade}
                        </div>
                    </div>
                    <div class="principle-stats">
                        <span><span class="material-icons" style="color: var(--success-color);">check_circle</span> ${compliantCount} erfüllt</span>
                        <span><span class="material-icons" style="color: var(--danger-color);">cancel</span> ${nonCompliantCount} nicht erfüllt</span>
                    </div>
                    <div style="margin-top: 0.75rem; font-size: 0.9em; color: var(--text-medium);">
                        Score: ${scorePercent}%
                    </div>
                </a>
            `;
    }).join('');

    return `
        <section id="principles-overview">
            <h2>
                <span class="material-icons">dashboard</span>
                Prinzipien-Übersicht
            </h2>
            <p style="color: var(--text-medium); margin-bottom: 1rem;">
                Klicken Sie auf ein Prinzip, um zur detaillierten Bewertung zu springen.
            </p>
            <div class="principles-grid">
                ${principlesHTML}
            </div>
        </section>
    `;
  }

  /**
   * Generate detailed assessment section
   */
  generateDetailedAssessment(assessment, rules) {
    const principlesHTML = assessment.principles.map(principle => {
      const gradeClass = `grade-${principle.grade.toLowerCase()}`;
      const scorePercent = Math.round(principle.score * 100);

      // Get full rule definitions from rules file
      const principleRules = rules?.principles.find(p => p.id === principle.id);

      const rulesHTML = principle.rules.map(rule => {
        const complianceClass = rule.compliant ? 'compliant' : 'non-compliant';
        const statusIcon = rule.compliant ? 'check_circle' : 'cancel';

        // Find full rule definition
        const ruleDefinition = principleRules?.rules.find(r => r.id === rule.id);

        const issuesHTML = rule.issues && rule.issues.length > 0 ? `
                        <div class="issues-box">
                            <h5>
                                <span class="material-icons">warning</span>
                                Festgestellte Probleme
                            </h5>
                            <ul class="issues-list">
                                ${rule.issues.map(issue => `<li>${this.escapeHtml(issue)}</li>`).join('')}
                            </ul>
                        </div>
                    ` : '';

        // Get human-readable name and rule text
        const ruleName = ruleDefinition?.name || rule.id;
        const ruleText = ruleDefinition?.rule || rule.id;

        return `
                    <div class="rule-item ${complianceClass}" data-rule-id="${rule.id}">
                        <div class="rule-header" onclick="toggleRule('${rule.id}')">
                            <div class="rule-title">
                                <span class="material-icons rule-status-icon">${statusIcon}</span>
                                <span class="rule-id">${rule.id}</span>
                                <strong style="margin-right: 0.5rem;">${this.escapeHtml(ruleName)}</strong>
                                <span style="color: var(--text-medium);">${this.escapeHtml(ruleText)}</span>
                            </div>
                            <span class="material-icons expand-icon">expand_more</span>
                        </div>
                        <div class="rule-details">
                            ${ruleDefinition ? `
                            <div class="rule-reference">
                                <h5>
                                    <span class="material-icons">rule</span>
                                    Regel-Definition
                                </h5>
                                <div class="rule-text">
                                    <strong>Regel:</strong> ${this.escapeHtml(ruleDefinition.rule)}<br>
                                    <strong>Prüfkriterium:</strong> ${this.escapeHtml(ruleDefinition.check)}
                                    ${ruleDefinition.examples ? `<br><strong>Beispiele:</strong> ${ruleDefinition.examples.map(ex => this.escapeHtml(ex)).join('; ')}` : ''}
                                </div>
                                <div style="margin-top: 0.5rem;">
                                    <a href="${REFERENCE_LINKS.digitalcheckPrinciples}" target="_blank" class="reference-link">
                                        <span class="material-icons">open_in_new</span>
                                        Zum Digitalcheck
                                    </a>
                                </div>
                            </div>
                            ` : ''}

                            <div class="evidence-box">
                                <h5>
                                    <span class="material-icons">description</span>
                                    Bewertung
                                </h5>
                                <div class="evidence-text">
                                    ${this.escapeHtml(rule.evidence)}
                                </div>
                            </div>

                            <div class="evidence-box">
                                <h5>
                                    <span class="material-icons">code</span>
                                    Originaltext (Verbatim-Beweis)
                                </h5>
                                <div class="evidence-verbatim">${this.escapeHtml(rule.evidence)}</div>
                            </div>

                            ${issuesHTML}
                        </div>
                    </div>
                `;
      }).join('');

      return `
                <div class="principle-section" id="principle-${principle.id}">
                    <div class="principle-header">
                        <h3>${this.escapeHtml(principle.name)}</h3>
                        <span class="principle-grade-badge ${gradeClass}">
                            Note: ${principle.grade} (${scorePercent}%)
                        </span>
                    </div>
                    <div class="rules-list">
                        ${rulesHTML}
                    </div>
                </div>
            `;
    }).join('');

    return `
        <section id="detailed-assessment">
            <h2>
                <span class="material-icons">assignment</span>
                Detaillierte Bewertung
            </h2>
            <p style="color: var(--text-medium); margin-bottom: 1.5rem;">
                Klicken Sie auf eine Regel, um Details, Nachweise und Originaltext anzuzeigen.
            </p>
            ${principlesHTML}
        </section>
    `;
  }

  /**
   * Generate definitions section
   */
  generateDefinitions(fullResults) {
    if (!fullResults?.stages?.entities?.definitions || fullResults.stages.entities.definitions.length === 0) {
      return '';
    }

    const definitions = fullResults.stages.entities.definitions;
    const definitionsHTML = definitions.map((def, index) => {
      // Handle both old and new structure
      const term = def.term;
      const definition = def.definition;
      const paragraph = def.paragraph || 'N/A';
      const fullText = def.fullText || definition;
      const tooltipId = `def-tooltip-${index}`;

      return `
            <div class="definition-card">
                <div class="definition-header">
                    <div class="definition-term">${this.escapeHtml(term)}</div>
                    <div class="definition-paragraph">
                        <span class="material-icons" style="font-size: 0.9em; vertical-align: middle;">gavel</span>
                        ${this.escapeHtml(paragraph)}
                    </div>
                </div>
                <div class="definition-text">${this.escapeHtml(definition)}</div>
                ${fullText && fullText !== definition ? `
                <details class="definition-details">
                    <summary>
                        <span class="material-icons">expand_more</span>
                        Vollständiger Gesetzestext
                    </summary>
                    <div class="definition-fulltext">${this.escapeHtml(fullText)}</div>
                </details>
                ` : ''}
            </div>
        `;
    }).join('');

    return `
        <section id="definitions">
            <h2>
                <span class="material-icons">book</span>
                Rechtsbegriffe (${definitions.length})
            </h2>
            <p style="color: var(--text-medium); margin-bottom: 1rem;">
                Im Dokument gefundene Definitionen und Begriffsbestimmungen mit Paragraphenreferenzen.
            </p>
            <div class="definitions-grid">
                ${definitionsHTML}
            </div>
        </section>
    `;
  }

  /**
   * Generate authorities section
   */
  generateAuthorities(fullResults) {
    if (!fullResults?.stages?.entities?.authorities || fullResults.stages.entities.authorities.length === 0) {
      return '';
    }

    const authorities = fullResults.stages.entities.authorities;
    const authoritiesHTML = authorities.map(auth => {
      // Handle both old (string) and new (object) structure
      const name = typeof auth === 'string' ? auth : auth.name;
      const paragraphs = typeof auth === 'object' ? auth.paragraphs : [];

      return `
            <div class="authority-card">
                <div class="authority-name">
                    <span class="material-icons" style="color: var(--primary-color); font-size: 1em; vertical-align: middle; margin-right: 0.5rem;">account_balance</span>
                    ${this.escapeHtml(name)}
                </div>
                ${paragraphs && paragraphs.length > 0 ? `
                <div class="authority-paragraphs">
                    <span class="material-icons" style="font-size: 0.85em; vertical-align: middle; color: var(--text-light);">link</span>
                    <span style="font-size: 0.85em; color: var(--text-medium);">
                        Erwähnt in: ${paragraphs.map(p => `<span class="paragraph-tag">${this.escapeHtml(p)}</span>`).join(', ')}
                    </span>
                </div>
                ` : ''}
            </div>
        `;
    }).join('');

    return `
        <section id="authorities">
            <h2>
                <span class="material-icons">account_balance</span>
                Behörden und Institutionen (${authorities.length})
            </h2>
            <p style="color: var(--text-medium); margin-bottom: 1rem;">
                Im Dokument erwähnte Behörden, Institutionen und Organe mit Paragraphenreferenzen.
            </p>
            <div class="authorities-grid">
                ${authoritiesHTML}
            </div>
        </section>
    `;
  }

  /**
   * Generate evidence locker (digital forensics section)
   */
  generateEvidenceLocker(data, fullResults) {
    const metadata = [];

    // Document metadata
    if (data['@id']) metadata.push({ label: 'ELI URI', value: data['@id'], category: 'document' });
    if (data.legislationIdentifier) metadata.push({ label: 'Kennung', value: data.legislationIdentifier, category: 'document' });
    if (data['@type']) metadata.push({ label: 'Typ', value: data['@type'], category: 'document' });
    if (data.datePublished) metadata.push({ label: 'Veröffentlichungsdatum', value: data.datePublished, category: 'document' });
    if (data.citation) metadata.push({ label: 'Fundstelle', value: data.citation, category: 'document' });

    // Processing metadata from fullResults
    if (fullResults) {
      if (fullResults.documentPath) metadata.push({ label: 'Quelldatei', value: fullResults.documentPath, category: 'processing' });
      if (fullResults.processedAt) metadata.push({ label: 'Verarbeitet am', value: new Date(fullResults.processedAt).toLocaleString('de-DE'), category: 'processing' });
      if (fullResults.duration) metadata.push({ label: 'Verarbeitungsdauer', value: `${Math.round(fullResults.duration / 1000)} Sekunden`, category: 'processing' });
      if (fullResults.status) metadata.push({ label: 'Status', value: fullResults.status, category: 'processing' });

      // Repository metadata
      if (fullResults.repoMetadata) {
        const repo = fullResults.repoMetadata;
        if (repo.gitSha) metadata.push({ label: 'Git SHA', value: repo.gitSha, category: 'repo' });
        if (repo.gitBranch) metadata.push({ label: 'Git Branch', value: repo.gitBranch, category: 'repo' });
        if (repo.nodeVersion) metadata.push({ label: 'Node.js Version', value: repo.nodeVersion, category: 'repo' });
        if (repo.agenticFlowVersion) metadata.push({ label: 'agentic-flow Version', value: repo.agenticFlowVersion, category: 'repo' });
        if (repo.pipelineVersion) metadata.push({ label: 'Pipeline Version', value: repo.pipelineVersion, category: 'repo' });
      }
    }

    // JSON-LD context
    if (data['@context']) {
      const context = JSON.stringify(data['@context'], null, 2);
      metadata.push({ label: 'JSON-LD Kontext', value: context, category: 'technical' });
    }

    const metadataHTML = metadata.map(item => `
            <div class="metadata-item">
                <div class="metadata-label">${this.escapeHtml(item.label)}</div>
                <div class="metadata-value">${this.escapeHtml(item.value)}</div>
            </div>
        `).join('');

    return `
        <section id="evidence-locker">
            <h2>
                <span class="material-icons">lock</span>
                Digitaler Beweistresor
            </h2>
            <p style="color: var(--text-medium); margin-bottom: 1rem;">
                Vollständige Metadaten des verarbeiteten Rechtsdokuments für Nachvollziehbarkeit und Compliance.
            </p>
            <div class="evidence-locker">
                <div class="metadata-grid">
                    ${metadataHTML}
                </div>
            </div>
        </section>
    `;
  }

  /**
   * Generate footer
   */
  generateFooter() {
    return `
        <footer class="report-footer">
            <p>
                <strong>Erstellt mit:</strong>
                <a href="https://www.senticor.runs.onstackit.cloud/" target="_blank">Senticor</a>
                Agentic Legal Document Processing Pipeline
            </p>
            <p style="margin-top: 0.5rem; font-size: 0.85em;">
                Powered by <a href="https://github.com/PaSR-SH/agentic-flow" target="_blank">agentic-flow</a>
                | Basierend auf Digitalcheck-Prinzipien des Bundes und EU-Richtlinien
            </p>
        </footer>
    `;
  }

  /**
   * Generate JavaScript for interactivity
   */
  generateJavaScript() {
    return `
        function toggleRule(ruleId) {
            const ruleItem = document.querySelector(\`[data-rule-id="\${ruleId}"]\`);
            if (ruleItem) {
                ruleItem.classList.toggle('expanded');
            }
        }

        // Smooth scroll for principle cards
        document.addEventListener('DOMContentLoaded', function() {
            const principleCards = document.querySelectorAll('.principle-card');
            principleCards.forEach(card => {
                card.addEventListener('click', function(e) {
                    e.preventDefault();
                    const targetId = this.getAttribute('href');
                    const targetElement = document.querySelector(targetId);
                    if (targetElement) {
                        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                });
            });
        });
    `;
  }

  /**
   * Escape HTML special characters
   */
  escapeHtml(text) {
    if (typeof text !== 'string') return text;
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }
}

/**
 * Standalone function to generate report from file path
 */
export async function generateReportFromPath(jsonldPath, outputPath) {
  const generator = new DigitalcheckReportGenerator();
  return await generator.generateReport(jsonldPath, outputPath);
}
