import type { MetalFinish, Product, RingSizeSpec } from '../types/store';

export const RING_SIZES: RingSizeSpec[] = [
  { index: 0, inSize: '10', usSize: '5', diameterMm: 15.7, circumferenceMm: 49.3, weightMultiplier: 0.92 },
  { index: 1, inSize: '12', usSize: '6', diameterMm: 16.4, circumferenceMm: 51.5, weightMultiplier: 0.97 },
  { index: 2, inSize: '14', usSize: '7', diameterMm: 17.1, circumferenceMm: 53.7, weightMultiplier: 1.03 },
  { index: 3, inSize: '16', usSize: '8', diameterMm: 17.8, circumferenceMm: 55.9, weightMultiplier: 1.09 },
  { index: 4, inSize: '18', usSize: '9', diameterMm: 18.5, circumferenceMm: 58.1, weightMultiplier: 1.15 },
];

export const METAL_FINISHES: Array<{
  name: MetalFinish;
  swatchGradient: string;
  shortLabel: string;
}> = [
  {
    name: '18K Yellow Gold',
    swatchGradient: 'linear-gradient(135deg, #E8CD8E 0%, #B89149 52%, #DFBE77 100%)',
    shortLabel: '18K Yellow Gold',
  },
  {
    name: '18K Rose Gold',
    swatchGradient: 'linear-gradient(135deg, #EBC3B2 0%, #C78D79 52%, #E2B5A2 100%)',
    shortLabel: '18K Rose Gold',
  },
  {
    name: '925 Sterling Silver',
    swatchGradient: 'linear-gradient(135deg, #F1F2F4 0%, #B6B9BF 55%, #E4E6EA 100%)',
    shortLabel: '925 Sterling Silver',
  },
];

export const FREE_SHIPPING_THRESHOLD = {
  INR: 5000,
  USD: 75,
} as const;

export const STANDARD_INSURED_SHIPPING = {
  INR: 250,
  USD: 12,
} as const;

export const WHITE_GLOVE_SHIPPING = {
  INR: 750,
  USD: 25,
} as const;

export const COUNTRIES = [
  'India',
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Singapore',
  'Canada',
  'Australia',
] as const;

export const PRODUCTS: Product[] = [
  {
    id: 'aurelia-solitaire-ring',
    name: 'Aurelia Solitaire Ring',
    category: 'Rings',
    metalTag: 'BIS 750 Hallmarked',
    priceINR: 6450,
    priceUSD: 89,
    images: {
      '18K Yellow Gold': '/images/ring-aurelia-yellow.jpg',
      '18K Rose Gold': '/images/ring-aurelia-rose.jpg',
      '925 Sterling Silver': '/images/ring-aurelia-silver.jpg',
    },
    tagline: 'Oval-cut solitaire in a tapered cathedral gallery',
    description:
      'Designed to stack seamlessly or anchor a hand on its own, the Aurelia pairs a luminous oval-cut lab diamond with a low-profile cathedral basket and softly rounded 1.8 mm comfort-fit band.',
    craftDetail: '0.45 ct F-VS lab solitaire · 1.8 mm comfort band',
    finishes: ['18K Yellow Gold', '18K Rose Gold', '925 Sterling Silver'],
    hasRingSizes: true,
    inventoryBySize: {
      0: { status: 'in_stock', count: 7 },
      1: { status: 'low_stock', count: 2 },
      2: { status: 'in_stock', count: 6 },
      3: { status: 'sold_out', count: 0 },
      4: { status: 'in_stock', count: 4 },
    },
    craftSpecs: {
      purityByFinish: {
        '18K Yellow Gold': 'BIS 750 Hallmarked 18K Solid Gold (75% pure gold)',
        '18K Rose Gold': 'BIS 750 Hallmarked 18K Rose Gold (copper-alloyed)',
        '925 Sterling Silver': 'Rhodium-plated 925 Hallmarked Sterling Silver',
      },
      stoneCutAndDimensions: '0.45 ct Oval Brilliant Lab Diamond · F Color, VS1 Clarity · 6.0 × 4.2 mm crown · 1.8 mm band width',
      baseWeightGrams: 3.65,
      careNotes: 'Clean with warm water and mild soap using a soft brush; store separately inside the velvet pouch to preserve polish.',
      packagingDetails: 'Suede-lined KAYA velvet presentation box, numbered hallmark card, and microfiber polishing cloth.',
    },
  },
  {
    id: 'veda-sculpted-band',
    name: 'Veda Sculpted Band',
    category: 'Rings',
    metalTag: '18K Gold Vermeil',
    priceINR: 3850,
    priceUSD: 54,
    images: {
      '18K Yellow Gold': '/images/ring-veda-yellow.jpg',
      '18K Rose Gold': '/images/ring-veda-rose.jpg',
      '925 Sterling Silver': '/images/ring-veda-silver.jpg',
    },
    tagline: 'Organic undulating dome band cast over recycled silver',
    description:
      'Hand-carved fluid ridges catch ambient light across every turn of the wrist. Finished in 2.5 microns of 18K gold vermeil over hallmarked 925 sterling silver for lasting warmth.',
    craftDetail: '2.5-micron 18K vermeil · 4.2 mm architectural dome',
    finishes: ['18K Yellow Gold', '18K Rose Gold', '925 Sterling Silver'],
    hasRingSizes: true,
    inventoryBySize: {
      0: { status: 'in_stock', count: 8 },
      1: { status: 'low_stock', count: 2 },
      2: { status: 'in_stock', count: 5 },
      3: { status: 'sold_out', count: 0 },
      4: { status: 'in_stock', count: 6 },
    },
    craftSpecs: {
      purityByFinish: {
        '18K Yellow Gold': '2.5-micron 18K Yellow Gold Vermeil over 925 Sterling Silver',
        '18K Rose Gold': '2.5-micron 18K Rose Gold Vermeil over 925 Sterling Silver',
        '925 Sterling Silver': 'Mirror-polished 925 Hallmarked Recycled Sterling Silver',
      },
      stoneCutAndDimensions: 'Solid sculptural profile · 4.2 mm band width × 2.1 mm dome height · Comfort-curved interior',
      baseWeightGrams: 5.40,
      careNotes: 'Avoid direct fragrance or chlorine contact; wipe gently with the supplied dry chamois cloth after wear.',
      packagingDetails: 'KAYA travel ring cylinder, anti-tarnish storage slip, and assay purity card.',
    },
  },
  {
    id: 'noor-emerald-signet',
    name: 'Noor Emerald Signet',
    category: 'Rings',
    metalTag: 'BIS 750 Hallmarked',
    priceINR: 8900,
    priceUSD: 125,
    images: {
      '18K Yellow Gold': '/images/ring-noor-yellow.jpg',
      '18K Rose Gold': '/images/ring-noor-rose.jpg',
      '925 Sterling Silver': '/images/ring-noor-silver.jpg',
    },
    tagline: 'Step-cut emerald bezel set in a satin-brushed signet',
    description:
      'A refined silhouette for index or pinky wear, pairing a hand-selected step-cut Zambian emerald with finely brushed satin shoulders and crisp chamfered edges.',
    craftDetail: '0.60 ct emerald-cut stone · Satin bezel mount',
    finishes: ['18K Yellow Gold', '18K Rose Gold', '925 Sterling Silver'],
    hasRingSizes: true,
    inventoryBySize: {
      0: { status: 'in_stock', count: 5 },
      1: { status: 'low_stock', count: 2 },
      2: { status: 'in_stock', count: 4 },
      3: { status: 'sold_out', count: 0 },
      4: { status: 'in_stock', count: 3 },
    },
    craftSpecs: {
      purityByFinish: {
        '18K Yellow Gold': 'BIS 750 Hallmarked 18K Satin Yellow Gold',
        '18K Rose Gold': 'BIS 750 Hallmarked 18K Satin Rose Gold',
        '925 Sterling Silver': 'Satin-brushed 925 Hallmarked Sterling Silver',
      },
      stoneCutAndDimensions: '0.60 ct Natural Zambian Emerald · Step-cut Octagonal Baguette · 7.0 × 5.0 mm flush bezel face',
      baseWeightGrams: 6.20,
      careNotes: 'Natural emeralds must never be ultrasonic cleaned; wipe delicately with a damp lint-free cloth.',
      packagingDetails: 'Structured suede gift box, gemstone provenance card, and hallmark certificate.',
    },
  },
  {
    id: 'zoya-pearl-necklace',
    name: 'Zoya Baroque Pearl Necklace',
    category: 'Necklaces',
    metalTag: '18K Gold Vermeil',
    priceINR: 5450,
    priceUSD: 76,
    images: {
      '18K Yellow Gold': '/images/necklace-zoya-yellow.jpg',
      '18K Rose Gold': '/images/necklace-zoya-rose.jpg',
      '925 Sterling Silver': '/images/necklace-zoya-silver.jpg',
    },
    tagline: 'Organic freshwater baroque pearl on a fluid box chain',
    description:
      'Each one-of-a-kind freshwater baroque pearl is chosen for its warm mirror nacre and suspended from a delicate solid-cast bail along an adjustable 16" to 18" box chain.',
    craftDetail: '16–18 in adjustable box chain · Natural pearl',
    finishes: ['18K Yellow Gold', '18K Rose Gold', '925 Sterling Silver'],
    hasRingSizes: false,
    nonRingDetail: 'Adjustable 16"–18" Lobster Clasp',
    nonRingStock: { status: 'in_stock', count: 6 },
    craftSpecs: {
      purityByFinish: {
        '18K Yellow Gold': '2.5-micron 18K Yellow Gold Vermeil · Solid clasp',
        '18K Rose Gold': '2.5-micron 18K Rose Gold Vermeil · Solid clasp',
        '925 Sterling Silver': 'Rhodium-finished 925 Sterling Silver chain & bail',
      },
      stoneCutAndDimensions: '11–13 mm Freshwater Baroque Pearl · 0.9 mm Venetian box chain · 40–45 cm adjustable length',
      baseWeightGrams: 4.85,
      careNotes: 'Apply perfume and skincare before putting on pearls; store flat inside the lined velvet travel case.',
      packagingDetails: 'Flat-lay velvet necklace folder, chain detangler card, and care guide.',
    },
  },
  {
    id: 'tara-croissant-hoops',
    name: 'Tara Croissant Hoops',
    category: 'Earrings',
    metalTag: '18K Gold Vermeil',
    priceINR: 2450,
    priceUSD: 35,
    images: {
      '18K Yellow Gold': '/images/earrings-tara-yellow.jpg',
      '18K Rose Gold': '/images/earrings-tara-rose.jpg',
      '925 Sterling Silver': '/images/earrings-tara-silver.jpg',
    },
    tagline: 'Featherlight braided hoops crafted for all-day wear',
    description:
      'Hollow-cast architectural ribs deliver bold sculptural volume without pulling on the lobe. Finished with precision hinged click-top posts for effortless daily fastening.',
    craftDetail: '18 mm outer diameter · Hypoallergenic hinged post',
    finishes: ['18K Yellow Gold', '18K Rose Gold', '925 Sterling Silver'],
    hasRingSizes: false,
    nonRingDetail: '18 mm Pair · Click-Top Closure',
    nonRingStock: { status: 'in_stock', count: 9 },
    craftSpecs: {
      purityByFinish: {
        '18K Yellow Gold': '2.5-micron 18K Yellow Gold Vermeil · Nickel-free posts',
        '18K Rose Gold': '2.5-micron 18K Rose Gold Vermeil · Nickel-free posts',
        '925 Sterling Silver': 'High-polish 925 Sterling Silver · Rhodium finish',
      },
      stoneCutAndDimensions: '18 mm outer hoop diameter · 6.5 mm graduated rib width · Hollow-cast featherweight pair',
      baseWeightGrams: 4.10,
      careNotes: 'Ensure hinge clicks cleanly when fastening; wipe posts with a dry soft cloth after wear.',
      packagingDetails: 'Twin-slot suede earring pouch, travel case, and polishing square.',
    },
  },
  {
    id: 'mira-emerald-huggies',
    name: 'Mira Emerald Huggies',
    category: 'Earrings',
    metalTag: 'BIS 750 Hallmarked',
    priceINR: 4200,
    priceUSD: 58,
    images: {
      '18K Yellow Gold': '/images/earrings-mira-yellow.jpg',
      '18K Rose Gold': '/images/earrings-mira-rose.jpg',
      '925 Sterling Silver': '/images/earrings-mira-silver.jpg',
    },
    tagline: 'Petite hinge huggies with articulated emerald drops',
    description:
      'Designed for refined movement at the earlobe, each huggie suspends an articulated baguette-cut emerald charm that detaches smoothly so the pair can be worn solo as classic sleepers.',
    craftDetail: '11 mm huggie hoop · Removable emerald drop',
    finishes: ['18K Yellow Gold', '18K Rose Gold', '925 Sterling Silver'],
    hasRingSizes: false,
    nonRingDetail: '11 mm Huggie Pair · Convertible Drop',
    nonRingStock: { status: 'low_stock', count: 2 },
    craftSpecs: {
      purityByFinish: {
        '18K Yellow Gold': 'BIS 750 Hallmarked 18K Yellow Gold · Hinged sleeper latch',
        '18K Rose Gold': 'BIS 750 Hallmarked 18K Rose Gold · Hinged sleeper latch',
        '925 Sterling Silver': '925 Sterling Silver with protective rhodium finish',
      },
      stoneCutAndDimensions: '0.80 ctw Matched Baguette Zambian Emeralds · 11 mm inner huggie diameter · 20 mm total drop',
      baseWeightGrams: 3.10,
      careNotes: 'Keep convertible emerald drops cushioned separately; clean gently using warm distilled water only.',
      packagingDetails: 'Compartmentalized velvet jewelry box, emerald origin card, and care cloth.',
    },
  },
];
