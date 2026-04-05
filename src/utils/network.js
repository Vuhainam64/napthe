/**
 * src/utils/network.js
 *
 * Phone carrier detection for Vietnamese numbers.
 * Data sourced from Gotit's network.json (example/network.json).
 *
 * Carrier IDs match Gotit API brand_id values.
 */

export const CARRIERS = [
  {
    id:       62,
    name:     'Viettel',
    color:    '#e60000',
    bgClass:  'bg-red-900/30 text-red-400 border-red-600/40',
    prefixes: [
      '032','033','034','035','036','037','038','039',
      '0862','0865','0866','0867','0868','0869',
      '0961','0962','0963','0964','0965','0966','0967','0968','0969',
      '0971','0972','0973','0974','0975','0976','0977','0978','0979',
      '0981','0982','0983','0984','0985','0986','0987','0988','0989',
    ],
  },
  {
    id:       60,
    name:     'Mobifone',
    color:    '#00a651',
    bgClass:  'bg-green-900/30 text-green-400 border-green-600/40',
    prefixes: ['070','076','077','078','079','089','090','093'],
  },
  {
    id:       61,
    name:     'Vinaphone',
    color:    '#0066cc',
    bgClass:  'bg-blue-900/30 text-blue-400 border-blue-600/40',
    prefixes: ['081','082','083','084','085','088','091','094','0876','0877','0878','0879'],
  },
  {
    id:       154,
    name:     'Vietnamobile',
    color:    '#ff6600',
    bgClass:  'bg-orange-900/30 text-orange-400 border-orange-600/40',
    prefixes: ['052','056','058','092'],
  },
  {
    id:       266,
    name:     'Itelecom',
    color:    '#7c3aed',
    bgClass:  'bg-purple-900/30 text-purple-400 border-purple-600/40',
    prefixes: ['087'],
  },
]

// Build O(1) lookup map: prefix → carrier
const PREFIX_MAP = new Map()
for (const carrier of CARRIERS) {
  for (const prefix of carrier.prefixes) {
    PREFIX_MAP.set(prefix, carrier)
  }
}

/**
 * Normalize a Vietnamese phone number to 10-digit format starting with 0.
 * Handles: spaces, +84, 84 prefix.
 */
export function normalizePhone(raw) {
  return raw
    .replace(/[\s\-\.]/g, '')
    .replace(/^(\+84|84)/, '0')
}

/**
 * Detect carrier from phone number prefix.
 * Tries 4-digit prefix first (higher precision), then 3-digit.
 * Returns carrier object or null if unknown.
 */
export function detectCarrier(phone) {
  if (!phone) return null
  const normalized = normalizePhone(phone)
  // 4-digit prefix has higher priority (e.g. 0876 = Vinaphone, not just 087)
  return PREFIX_MAP.get(normalized.slice(0, 4))
      || PREFIX_MAP.get(normalized.slice(0, 3))
      || null
}

/** Returns the unknown carrier placeholder */
export const UNKNOWN_CARRIER = {
  id:      0,
  name:    'Không rõ',
  color:   '#64748b',
  bgClass: 'bg-slate-800/50 text-slate-400 border-slate-600/40',
  prefixes: [],
}

export function getCarrierById(id) {
  return CARRIERS.find(c => c.id === id) || UNKNOWN_CARRIER
}

export function getAllCarriers() {
  return CARRIERS
}
