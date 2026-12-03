/**
 * French / English Print Labels & Number-to-Words Helper
 * Used by Quotation (EstimateViewAdminAll) and Invoice (InvoiceViewAdminAll) print views.
 * Includes full French translation for item names, descriptions, units, notes, and terms.
 */

export const PRINT_LABELS = {
  en: {
    invoiceTitle: 'INVOICE',
    quotationTitle: 'QUOTATION',
    billTo: 'Bill To',
    invoiceNo: 'Invoice #',
    quotationNo: 'Quotation #',
    date: 'Date',
    dueDate: 'Due Date',
    subject: 'Subject',
    defect: 'Defect',
    action: 'ACTION',
    note: 'NOTE',
    colIndex: '#',
    colItem: 'ITEM',
    colDescription: 'DESCRIPTION',
    colQty: 'QTY',
    colRate: 'RATE',
    colDiscount: 'DISCOUNT',
    colTotal: 'TOTAL',
    thanks: 'THANKS FOR YOUR BUSINESS.',
    subTotal: 'SUB TOTAL',
    taxInclusive: '(TAX INCLUSIVE)',
    taxExcluded: '(TAX EXCLUDED)',
    shipping: 'Shipping',
    tvaLabel: 'TVA @ 16%',
    total: 'TOTAL',
    amountPaid: 'AMOUNT PAID',
    balanceDue: 'BALANCE DUE',
    totalInWords: 'TOTAL IN WORDS',
    bank: 'BANK',
    entitled: 'ENTITLED',
    bankAccount: 'BANK ACCOUNT',
    codeSwift: 'CODE SWIFT',
    termsTitle: 'TERMS & CONDITIONS',
    taxIncludedLabel: '(Tax Inclusive)',
    taxExcludedLabel: '(Tax Excluded)',
  },
  fr: {
    invoiceTitle: 'FACTURE',
    quotationTitle: 'DEVIS',
    billTo: 'Facturer à',
    invoiceNo: 'Facture N°',
    quotationNo: 'Devis N°',
    date: 'Date',
    dueDate: "Date d'échéance",
    subject: 'Objet',
    defect: 'Défaut',
    action: 'ACTION',
    note: 'NOTE',
    colIndex: 'N°',
    colItem: 'ARTICLE',
    colDescription: 'DESCRIPTION',
    colQty: 'QTÉ',
    colRate: 'PRIX UNIT.',
    colDiscount: 'REMISE',
    colTotal: 'TOTAL',
    thanks: 'MERCI POUR VOTRE CONFIANCE.',
    subTotal: 'SOUS-TOTAL',
    taxInclusive: '(TVA INCLUSE)',
    taxExcluded: '(HORS TAXE)',
    shipping: 'Livraison',
    tvaLabel: 'TVA @ 16%',
    total: 'TOTAL',
    amountPaid: 'MONTANT PAYÉ',
    balanceDue: 'SOLDE DÛ',
    totalInWords: 'TOTAL EN LETTRES',
    bank: 'BANQUE',
    entitled: 'INTITULÉ',
    bankAccount: 'COMPTE BANCAIRE',
    codeSwift: 'CODE SWIFT',
    termsTitle: 'CONDITIONS GÉNÉRALES',
    taxIncludedLabel: '(TVA Incluse)',
    taxExcludedLabel: '(Hors Taxe)',
  },
};

export function translateNoteToFrench(note) {
  if (!note) return '';
  const upper = String(note).trim().toUpperCase();
  if (upper === 'THANKS FOR YOUR BUSINESS.' || upper === 'THANK YOU FOR YOUR BUSINESS.') {
    return 'MERCI POUR VOTRE CONFIANCE.';
  }
  return note;
}

export function translateTermsToFrench(terms) {
  if (!terms) return '';
  const upper = String(terms).toUpperCase();
  if (upper.includes('ESTIMATES ARE FOR LABOR') || upper.includes('NOT RESPONSIBLE FOR LOSS')) {
    return "LES ESTIMATIONS CONCERNENT UNIQUEMENT LA MAIN-D'ŒUVRE ET LE MATÉRIEL SUPPLÉMENTAIRE. LES ARTICLES VENDUS NE SONT NI REPRIS NI ÉCHANGÉS. NOUS NE SOMMES PAS RESPONSABLES DES PERTES OU DOMMAGES CAUSÉS PAR UN INCENDIE, UN VOL, DES TESTS, DES PIÈCES DÉFECTUEUSES OU TOUTE AUTRE CAUSE INDÉPENDANTE DE NOTRE VOLONTÉ.";
  }
  if (upper.includes('QUOTE VALID FOR 30 DAYS') || upper.includes('40% DEPOSIT')) {
    return "DEVIS VALABLE 30 JOURS (SOUS RÉSERVE DE DISPONIBILITÉ ET VARIATION DU MARCHÉ). PAIEMENT : 40 % D'ACOMPTE / 50 % À MI-PROJET / 10 % À L'ACHÈVEMENT. TOUTES LES VENTES DE MATÉRIEL SONT DÉFINITIVES.";
  }
  return terms;
}

const UNITS_FR = [
  '', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'
];
const TENS_FR = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

function under100Fr(n) {
  if (n < 20) return UNITS_FR[n];
  const ten = Math.floor(n / 10);
  const unit = n % 10;
  if (ten === 7 || ten === 9) {
    const sub = 10 + unit;
    const sep = sub === 11 && ten === 7 ? ' et ' : '-';
    return TENS_FR[ten] + sep + UNITS_FR[sub];
  }
  if (unit === 0) {
    return ten === 8 ? 'quatre-vingts' : TENS_FR[ten];
  }
  if (unit === 1 && ten !== 8) {
    return `${TENS_FR[ten]} et un`;
  }
  return `${TENS_FR[ten]}-${UNITS_FR[unit]}`;
}

function under1000Fr(n) {
  if (n < 100) return under100Fr(n);
  const h = Math.floor(n / 100);
  const rem = n % 100;
  const hStr = h === 1 ? 'cent' : `${UNITS_FR[h]} cent${rem === 0 ? 's' : ''}`;
  return rem === 0 ? hStr : `${hStr} ${under100Fr(rem)}`;
}

function intToFrenchWords(n) {
  if (n === 0) return 'zéro';
  const parts = [];
  const billions = Math.floor(n / 1e9);
  const millions = Math.floor((n % 1e9) / 1e6);
  const thousands = Math.floor((n % 1e6) / 1e3);
  const rest = n % 1000;

  if (billions > 0) parts.push(`${under1000Fr(billions)} milliard${billions > 1 ? 's' : ''}`);
  if (millions > 0) parts.push(`${under1000Fr(millions)} million${millions > 1 ? 's' : ''}`);
  if (thousands > 0) {
    parts.push(thousands === 1 ? 'mille' : `${under1000Fr(thousands)} mille`);
  }
  if (rest > 0) parts.push(under1000Fr(rest));
  return parts.join(' ');
}

export function numberToFrenchWords(amount) {
  const num = Number(amount) || 0;
  const rounded = Math.round(Math.abs(num) * 100);
  const whole = Math.floor(rounded / 100);
  const cents = rounded % 100;
  const wholeWords = intToFrenchWords(whole);
  const centWords = cents === 0 ? 'zéro centime' : `${intToFrenchWords(cents)} centime${cents > 1 ? 's' : ''}`;
  return `${wholeWords} et ${centWords}`.toUpperCase();
}

const PHRASE_MAP_FR = [
  ['SUPPLY AND INSTALLATION OF', 'FOURNITURE ET INSTALLATION DE'],
  ['SUPPLY & INSTALLATION OF', 'FOURNITURE ET INSTALLATION DE'],
  ['SUPPLY AND INSTALLATION', 'FOURNITURE ET INSTALLATION'],
  ['SUPPLY & INSTALLATION', 'FOURNITURE ET INSTALLATION'],
  ['SUPPLY AND DELIVERY OF', 'FOURNITURE ET LIVRAISON DE'],
  ['SUPPLY OF', 'FOURNITURE DE'],
  ['INSTALLATION OF', 'INSTALLATION DE'],
  ['MAINTENANCE AND REPAIR OF', 'MAINTENANCE ET RÉPARATION DE'],
  ['MAINTENANCE & REPAIR', 'MAINTENANCE ET RÉPARATION'],
  ['MAINTENANCE OF', 'MAINTENANCE DE'],
  ['PREVENTIVE MAINTENANCE', 'MAINTENANCE PRÉVENTIVE'],
  ['REPAIR AND MAINTENANCE', 'RÉPARATION ET MAINTENANCE'],
  ['REPAIR OF', 'RÉPARATION DE'],
  ['REPLACEMENT OF', 'REMPLACEMENT DE'],
  ['DISMANTLING AND REINSTALLATION', 'DÉMONTAGE ET RÉINSTALLATION'],
  ['LABOR FEES', "FRAIS DE MAIN-D'ŒUVRE"],
  ['LABOUR FEES', "FRAIS DE MAIN-D'ŒUVRE"],
  ['LABOR COST', "COÛT DE LA MAIN-D'ŒUVRE"],
  ['TECHNICAL SUPPORT', 'SUPPORT TECHNIQUE'],
  ['SITE SURVEY', 'VISITE TECHNIQUE'],
  ['SOLAR INVERTER', 'ONDULEUR SOLAIRE'],
  ['HYBRID INVERTER', 'ONDULEUR HYBRIDE'],
  ['SOLAR PANEL', 'PANNEAU SOLAIRE'],
  ['SOLAR PANELS', 'PANNEAUX SOLAIRES'],
  ['LITHIUM BATTERY', 'BATTERIE LITHIUM'],
  ['DEEP CYCLE BATTERY', 'BATTERIE À DÉCHARGE PROFONDE'],
  ['SOLAR BATTERY', 'BATTERIE SOLAIRE'],
  ['CHARGE CONTROLLER', 'RÉGULATEUR DE CHARGE'],
  ['CIRCUIT BREAKER', 'DISJONCTEUR'],
  ['CHANGEOVER SWITCH', 'INVERSEUR DE SOURCE'],
  ['AUTOMATIC TRANSFER SWITCH', 'INVERSEUR AUTOMATIQUE (ATS)'],
  ['DISTRIBUTION BOARD', 'TABLEAU DE DISTRIBUTION'],
  ['ELECTRICAL PANEL', 'TABLEAU ÉLECTRIQUE'],
  ['AIR CONDITIONER', 'CLIMATISEUR'],
  ['SPLIT AIR CONDITIONER', 'CLIMATISEUR SPLIT'],
  ['WATER PUMP', 'POMPE À EAU'],
  ['SUBMERSIBLE PUMP', 'POMPE IMMERGÉE'],
  ['WATER TANK', 'RÉSERVOIR D’EAU'],
  ['HOLLOW BLOCK', 'PARPAING CREUX'],
  ['HOLLOW BLOCKS', 'PARPAINGS CREUX'],
  ['SOLID BLOCK', 'PARPAING PLEIN'],
  ['CONCRETE BLOCK', 'BLOC DE BÉTON'],
  ['PAVING BLOCK', 'PAVÉ EN BÉTON'],
  ['REINFORCEMENT BAR', 'FER À BÉTON'],
  ['STEEL BAR', 'BARRE D’ACIER'],
  ['CCTV CAMERA', 'CAMÉRA DE SURVEILLANCE'],
  ['SECURITY CAMERA', 'CAMÉRA DE SÉCURITÉ'],
  ['ACCESS CONTROL', "CONTRÔLE D'ACCÈS"],
  ['FIRE ALARM', 'ALARME INCENDIE'],
  ['POWER CABLE', "CÂBLE D'ALIMENTATION"],
  ['NETWORK CABLE', 'CÂBLE RÉSEAU'],
  ['EXTENSION CORD', 'RALLONGE ÉLECTRIQUE'],
  ['LED LIGHT', 'ÉCLAIRAGE LED'],
  ['FLOOD LIGHT', 'PROJECTEUR LED'],
  ['STREET LIGHT', 'LAMPADAIRE'],
  ['SOLAR STREET LIGHT', 'LAMPADAIRE SOLAIRE'],
  ['WATERPROOF', 'ÉTANCHE'],
  ['HEAVY DUTY', 'HAUTE RÉSISTANCE'],
  ['SPARE PARTS', 'PIÈCES DE RECHANGE'],
  ['TRANSPORTATION FEES', 'FRAIS DE TRANSPORT'],
  ['DELIVERY FEES', 'FRAIS DE LIVRAISON'],
  ['WITH WARRANTY', 'AVEC GARANTIE'],
  ['YEAR WARRANTY', 'ANS DE GARANTIE'],
  ['PER DAY', 'PAR JOUR'],
  ['PER MONTH', 'PAR MOIS'],
  ['PER HOUR', 'PAR HEURE'],
];

const WORD_MAP_FR = {
  SUPPLY: 'FOURNITURE',
  INSTALLATION: 'INSTALLATION',
  INSTALL: 'INSTALLER',
  MAINTENANCE: 'MAINTENANCE',
  REPAIR: 'RÉPARATION',
  REPLACEMENT: 'REMPLACEMENT',
  REPLACE: 'REMPLACER',
  CLEANING: 'NETTOYAGE',
  TESTING: 'TEST',
  COMMISSIONING: 'MISE EN SERVICE',
  CONFIGURATION: 'CONFIGURATION',
  TRANSPORT: 'TRANSPORT',
  TRANSPORTATION: 'TRANSPORT',
  DELIVERY: 'LIVRAISON',
  LABOR: "MAIN-D'ŒUVRE",
  LABOUR: "MAIN-D'ŒUVRE",
  FEES: 'FRAIS',
  SERVICE: 'SERVICE',
  SERVICES: 'SERVICES',
  WORK: 'TRAVAUX',
  WORKS: 'TRAVAUX',
  SOLAR: 'SOLAIRE',
  INVERTER: 'ONDULEUR',
  BATTERY: 'BATTERIE',
  BATTERIES: 'BATTERIES',
  PANEL: 'PANNEAU',
  PANELS: 'PANNEAUX',
  CABLE: 'CÂBLE',
  CABLES: 'CÂBLES',
  WIRE: 'FIL',
  WIRES: 'FILS',
  WIRING: 'CÂBLAGE',
  BREAKER: 'DISJONCTEUR',
  SWITCH: 'INTERRUPTEUR',
  SOCKET: 'PRISE',
  SOCKETS: 'PRISES',
  OUTLET: 'PRISE',
  LIGHT: 'LUMIÈRE',
  LIGHTS: 'LUMINAIRES',
  LAMP: 'LAMPE',
  LAMPS: 'LAMPES',
  BULB: 'AMPOULE',
  GENERATOR: 'GROUPE ÉLECTROGÈNE',
  TRANSFORMER: 'TRANSFORMATEUR',
  STABILIZER: 'STABILISATEUR',
  PUMP: 'POMPE',
  PIPE: 'TUYAU',
  PIPES: 'TUYAUX',
  VALVE: 'VANNE',
  TANK: 'RÉSERVOIR',
  CEMENT: 'CIMENT',
  SAND: 'SABLE',
  GRAVEL: 'GRAVIER',
  CONCRETE: 'BÉTON',
  STEEL: 'ACIER',
  IRON: 'FER',
  PAINT: 'PEINTURE',
  PAINTING: 'PEINTURE',
  WOOD: 'BOIS',
  GLASS: 'VERRE',
  DOOR: 'PORTE',
  DOORS: 'PORTES',
  WINDOW: 'FENÊTRE',
  WINDOWS: 'FENÊTRES',
  ROOF: 'TOITURE',
  ROOFING: 'TOITURE',
  WALL: 'MUR',
  FLOOR: 'SOL',
  CEILING: 'PLAFOND',
  BUILDING: 'BÂTIMENT',
  CONSTRUCTION: 'CONSTRUCTION',
  RENOVATION: 'RÉNOVATION',
  CAMERA: 'CAMÉRA',
  CAMERAS: 'CAMÉRAS',
  RECORDER: 'ENREGISTREUR',
  HARD: 'DISQUE',
  DRIVE: 'DISQUE',
  PRINTER: 'IMPRIMANTE',
  COMPUTER: 'ORDINATEUR',
  LAPTOP: 'ORDINATEUR PORTABLE',
  SCREEN: 'ÉCRAN',
  MONITOR: 'MONITEUR',
  ROUTER: 'ROUTEUR',
  ANTENNA: 'ANTENNE',
  POWER: 'ALIMENTATION',
  ELECTRIC: 'ÉLECTRIQUE',
  ELECTRICAL: 'ÉLECTRIQUE',
  WATER: 'EAU',
  AIR: 'AIR',
  COOLING: 'REFROIDISSEMENT',
  HEATING: 'CHAUFFAGE',
  FILTER: 'FILTRE',
  FILTERS: 'FILTRES',
  OIL: 'HUILE',
  FUEL: 'CARBURANT',
  TOOL: 'OUTIL',
  TOOLS: 'OUTILS',
  EQUIPMENT: 'ÉQUIPEMENT',
  MATERIAL: 'MATÉRIEL',
  MATERIALS: 'MATÉRIAUX',
  ACCESSORIES: 'ACCESSOIRES',
  ACCESSORY: 'ACCESSOIRE',
  UNIT: 'UNITÉ',
  UNITS: 'UNITÉS',
  PIECE: 'PIÈCE',
  PIECES: 'PIÈCES',
  PCS: 'PCS',
  SET: 'JEU',
  SETS: 'JEUX',
  BOX: 'BOÎTE',
  BOXES: 'BOÎTES',
  BAG: 'SAC',
  BAGS: 'SACS',
  ROLL: 'ROULEAU',
  ROLLS: 'ROULEAUX',
  METER: 'MÈTRE',
  METERS: 'MÈTRES',
  DAY: 'JOUR',
  DAYS: 'JOURS',
  WEEK: 'SEMAINE',
  WEEKS: 'SEMAINES',
  MONTH: 'MOIS',
  MONTHS: 'MOIS',
  YEAR: 'AN',
  YEARS: 'ANS',
  HOUR: 'HEURE',
  HOURS: 'HEURES',
  NEW: 'NEUF',
  OLD: 'ANCIEN',
  HIGH: 'HAUTE',
  LOW: 'BASSE',
  SMALL: 'PETIT',
  MEDIUM: 'MOYEN',
  LARGE: 'GRAND',
  FULL: 'COMPLET',
  COMPLETE: 'COMPLET',
  SYSTEM: 'SYSTÈME',
  SECURITY: 'SÉCURITÉ',
  INDUSTRIAL: 'INDUSTRIEL',
  COMMERCIAL: 'COMMERCIAL',
  RESIDENTIAL: 'RÉSIDENTIEL',
  AND: 'ET',
  WITH: 'AVEC',
  WITHOUT: 'SANS',
  FOR: 'POUR',
  FROM: 'DE',
  TO: 'À',
  IN: 'DANS',
  ON: 'SUR',
  OF: 'DE',
  THE: 'LE',
};

export function translateItemTextToFrench(text) {
  if (!text) return '';
  const raw = String(text).trim();
  if (!raw) return '';

  let result = raw.toUpperCase();
  for (const [enPhrase, frPhrase] of PHRASE_MAP_FR) {
    if (result.includes(enPhrase)) {
      const escaped = enPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      result = result.replace(new RegExp(`\\b${escaped}\\b`, 'g'), frPhrase);
    }
  }

  result = result.replace(/\b[A-Z]+\b/g, (word) => WORD_MAP_FR[word] || word);
  return result;
}

/**
 * Collects unique item strings and translates them via backend AI/dictionary endpoint
 * with instant client-side dictionary fallback (offline-safe).
 */
export async function prepareFrenchPrintMap(rowItems = [], apiClient = null, baseUrl = '') {
  const uniqueTexts = new Set();
  for (const it of rowItems || []) {
    const nameStr = typeof it?.itemName === 'string' ? it.itemName : it?.itemName?.itemName;
    if (nameStr && String(nameStr).trim().toLowerCase() !== 'empty') {
      uniqueTexts.add(String(nameStr).trim());
    }
    if (it?.itemDescription && String(it.itemDescription).trim()) {
      uniqueTexts.add(String(it.itemDescription).trim());
    }
    if (it?.newDescription && String(it.newDescription).trim()) {
      uniqueTexts.add(String(it.newDescription).trim());
    }
  }

  const list = Array.from(uniqueTexts);
  const fallbackMap = {};
  for (const s of list) {
    fallbackMap[s] = translateItemTextToFrench(s);
  }

  if (!list.length || !apiClient || !baseUrl) {
    return fallbackMap;
  }

  try {
    const apiRoot = String(baseUrl).replace(/\/endpoint\/?$/, '');
    const res = await apiClient.post(`${apiRoot}/api/translate/french`, { texts: list }, { timeout: 4500 });
    const serverMap = res?.data?.translations;
    if (serverMap && typeof serverMap === 'object') {
      return { ...fallbackMap, ...serverMap };
    }
  } catch (_err) {
    // Offline or backend unavailable — use instant client-side French dictionary
  }
  return fallbackMap;
}
