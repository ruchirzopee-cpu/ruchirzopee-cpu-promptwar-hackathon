import type { SchemeRecord } from '../types.ts';
import { CENTRAL_SCHEMES_A } from './schemesCentralA.ts';
import { CENTRAL_SCHEMES_B } from './schemesCentralB.ts';
import { CORE_12_SCHEMES } from './schemesCore12.ts';
import { MAHARASHTRA_SCHEMES } from './schemesMaharashtra.ts';
import { STATE_UT_SCHEMES } from './schemesStatesUTs.ts';

/**
 * Unified catalog of Indian Government schemes (132 curated records):
 * - 12 preserved core schemes
 * - 72 expanded Central schemes across all 15 categories (including 4 explicitly flagged discontinued/expired schemes)
 * - 20 verified Maharashtra State schemes
 * - 28 verified State & Union Territory schemes across 21 states and 3 UTs
 */
export const VERIFIED_SCHEMES: SchemeRecord[] = [
  ...CORE_12_SCHEMES,
  ...CENTRAL_SCHEMES_A,
  ...CENTRAL_SCHEMES_B,
  ...MAHARASHTRA_SCHEMES,
  ...STATE_UT_SCHEMES,
];
