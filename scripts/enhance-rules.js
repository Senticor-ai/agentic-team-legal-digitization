/**
 * Script to enhance Digitalcheck rules with human-readable names and applicability context
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Human-readable German names for each rule
const RULE_NAMES = {
  // Clarity
  'clarity_1': 'Sprachliche Klarheit',
  'clarity_2': 'Vermeidung von Verweisen',
  'clarity_3': 'Einfache Sprachform',
  'clarity_4': 'Verzicht auf Überflüssiges',
  'clarity_5': 'Systematischer Aufbau',
  'clarity_6': 'Digitale Kommunikationswege',
  'clarity_7': 'Auffindbarkeit von Auslegungshilfen',

  // Simplicity
  'simplicity_1': 'Geringe Anzahl von Nachweisen',
  'simplicity_2': 'Digitale Übermittlung',
  'simplicity_3': 'Konkretisierung der Nachweise',
  'simplicity_4': 'Mehrfacheinreichung vermeiden',
  'simplicity_5': 'Automatisierte Datenabfrage',
  'simplicity_6': 'Kein persönliches Erscheinen',
  'simplicity_7': 'Keine physischen Dokumente',
  'simplicity_8': 'Digital ausfüllbare Formulare',
  'simplicity_9': 'Kurze Bearbeitungsfristen',
  'simplicity_10': 'Nutzung digitaler Identitäten',

  // Openness
  'openness_1': 'Technologieoffenheit',
  'openness_2': 'Offene Standards und Schnittstellen',
  'openness_3': 'Systemunabhängigkeit',
  'openness_4': 'Open-Source-Präferenz',

  // Consistency
  'consistency_1': 'Harmonisierung mit anderen Regelungen',
  'consistency_2': 'Einheitliche Definitionen',
  'consistency_3': 'Widerspruchsfreiheit',

  // Digital-First
  'digital_first_1': 'Digitale Priorisierung',
  'digital_first_2': 'Digitale Archivierung',
  'digital_first_3': 'Digitale Schnittstellen',
  'digital_first_4': 'Automatisierung und Transparenz'
};

// Applicability context: which types of laws does this rule apply to?
// "all" = all types, "implementing" = only Verwaltungsvorschriften/implementing regulations,
// "framework" = only framework laws
const RULE_APPLICABILITY = {
  // Clarity - applies to all
  'clarity_1': 'all',
  'clarity_2': 'all',
  'clarity_3': 'all',
  'clarity_4': 'all',
  'clarity_5': 'all',
  'clarity_6': 'implementing',  // Only implementing regulations need to specify communication channels
  'clarity_7': 'implementing',  // Only implementing regulations need to link to guides

  // Simplicity - mostly implementing regulations
  'simplicity_1': 'implementing',  // Framework laws don't specify documents
  'simplicity_2': 'implementing',
  'simplicity_3': 'implementing',
  'simplicity_4': 'implementing',
  'simplicity_5': 'implementing',
  'simplicity_6': 'implementing',
  'simplicity_7': 'implementing',
  'simplicity_8': 'implementing',  // Framework laws don't define forms
  'simplicity_9': 'implementing',
  'simplicity_10': 'implementing',

  // Openness - applies to all
  'openness_1': 'all',
  'openness_2': 'implementing',  // Technical specs in implementing regulations
  'openness_3': 'all',
  'openness_4': 'implementing',

  // Consistency - applies to all
  'consistency_1': 'all',
  'consistency_2': 'all',
  'consistency_3': 'all',

  // Digital-First - applies to all
  'digital_first_1': 'all',
  'digital_first_2': 'implementing',
  'digital_first_3': 'implementing',
  'digital_first_4': 'implementing'
};

async function enhanceRules() {
  const rulesPath = path.join(process.cwd(), 'src/validators/digitalcheck-rules.json');

  // Read rules
  const rulesContent = await fs.readFile(rulesPath, 'utf-8');
  const rules = JSON.parse(rulesContent);

  // Add names and applicability to each rule
  for (const principle of rules.principles) {
    for (const rule of principle.rules) {
      rule.name = RULE_NAMES[rule.id] || rule.id;
      rule.applicability = RULE_APPLICABILITY[rule.id] || 'all';
    }
  }

  // Write back
  await fs.writeFile(rulesPath, JSON.stringify(rules, null, 2), 'utf-8');

  console.log('✅ Enhanced rules with names and applicability context');
  console.log(`   Added ${Object.keys(RULE_NAMES).length} rule names`);
  console.log(`   Added ${Object.keys(RULE_APPLICABILITY).length} applicability contexts`);
}

enhanceRules().catch(console.error);
