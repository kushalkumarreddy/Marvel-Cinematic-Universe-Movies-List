import { TITLES, CATALOGUE_REFERENCE_DATE } from '../src/data/titles.js';
import { CHARACTERS, POPULAR_CHARACTER_IDS } from '../src/data/characters.js';
import { MCU_CHRONOLOGY } from '../src/data/chronology.js';
import { validateArchiveData } from '../src/utils/validation.js';

const result = validateArchiveData(
  TITLES,
  CHARACTERS,
  POPULAR_CHARACTER_IDS,
  MCU_CHRONOLOGY,
  CATALOGUE_REFERENCE_DATE
);

console.log('=== MCU ARCHIVE DATA VALIDATION REPORT (PHASE 9) ===');
console.log('Summary:', JSON.stringify(result.summary, null, 2));
if (result.warnings.length) console.warn('Warnings:', result.warnings);
if (!result.valid) {
  console.error('Data Validation Errors:', result.errors);
  process.exit(1);
}
console.log(`Data validation PASSED (0 errors, ${result.warnings.length} warnings).`);
