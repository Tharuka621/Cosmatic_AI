import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const concerns = [
  {
    key: "acne_and_acne_marks",
    displayName: "Acne & Acne Marks",
    category: "skin",
    description: "Visible active breakouts or leftover marks from past acne.",
  },
  {
    key: "pigmentation_and_dark_spots",
    displayName: "Pigmentation & Dark Spots",
    category: "skin",
    description: "Visible dark spots or patches of uneven pigmentation.",
  },
  {
    key: "enlarged_pores",
    displayName: "Enlarged Pores",
    category: "skin",
    description: "Visibly enlarged, more noticeable pores.",
  },
  {
    key: "fine_lines_and_wrinkles",
    displayName: "Fine Lines & Wrinkles",
    category: "skin",
    description: "Visible fine lines or wrinkles, often around the eyes or forehead.",
  },
  {
    key: "uneven_skin_texture",
    displayName: "Uneven Skin Texture",
    category: "skin",
    description: "A visibly rough or bumpy surface texture.",
  },
  {
    key: "uneven_skin_tone",
    displayName: "Uneven Skin Tone",
    category: "skin",
    description: "Visible blotchiness or unevenness in overall skin tone.",
  },
  {
    key: "redness",
    displayName: "Redness",
    category: "skin",
    description: "Visible redness or flushed-looking areas of the skin.",
  },
  {
    key: "facial_skin_sagging",
    displayName: "Facial Skin Sagging",
    category: "skin",
    description: "Visibly reduced firmness or sagging in the facial skin.",
  },
  {
    key: "visible_scars",
    displayName: "Visible Scars",
    category: "skin",
    description: "Visible scarring on the skin's surface.",
  },
  {
    key: "hair_thinning",
    displayName: "Hair Thinning",
    category: "hair",
    description: "Visibly reduced hair density, seen from an uploaded scalp image.",
  },
];

const treatments = [
  {
    name: "Acne Clearing Facial",
    category: "skin",
    priceRange: "LKR 4,500 – 8,000",
    description: "A deep-cleansing facial to calm active breakouts and congestion.",
  },
  {
    name: "Acne Scar & Marks Peel",
    category: "skin",
    priceRange: "LKR 8,000 – 15,000",
    description: "A resurfacing peel to fade acne marks and light scarring.",
  },
  {
    name: "Brightening & Pigmentation Facial",
    category: "skin",
    priceRange: "LKR 6,000 – 12,000",
    description: "Targeted brightening care for dark spots and uneven tone.",
  },
  {
    name: "Laser Pigmentation Removal",
    category: "skin",
    priceRange: "LKR 15,000 – 30,000",
    description: "Laser treatment for more stubborn pigmentation and dark spots.",
  },
  {
    name: "Pore Refining Facial",
    category: "skin",
    priceRange: "LKR 5,500 – 10,000",
    description: "Deep pore cleansing to visibly minimize enlarged pores.",
  },
  {
    name: "Anti-Aging Collagen Facial",
    category: "skin",
    priceRange: "LKR 9,000 – 18,000",
    description: "Firming, collagen-boosting care for fine lines and wrinkles.",
  },
  {
    name: "Micro-needling Treatment",
    category: "skin",
    priceRange: "LKR 15,000 – 28,000",
    description: "Collagen-stimulating treatment for texture, scars, and fine lines.",
  },
  {
    name: "Exfoliating Renewal Facial",
    category: "skin",
    priceRange: "LKR 5,000 – 9,000",
    description: "Gentle exfoliation to smooth texture and refine pores.",
  },
  {
    name: "Soothing Calm Facial",
    category: "skin",
    priceRange: "LKR 5,000 – 9,000",
    description: "A calming facial to reduce visible redness and sensitivity.",
  },
  {
    name: "Skin Tightening & Firming Therapy",
    category: "skin",
    priceRange: "LKR 12,000 – 25,000",
    description: "Firming therapy to visibly improve skin laxity and sagging.",
  },
  {
    name: "Scalp Renewal Therapy",
    category: "hair",
    priceRange: "LKR 7,000 – 13,000",
    description: "Deep-cleansing scalp treatment to support a healthy scalp environment.",
  },
  {
    name: "Hair Restoration Therapy",
    category: "hair",
    priceRange: "LKR 12,000 – 25,000",
    description: "Nourishing treatment to support thicker, healthier-looking hair.",
  },
] as const;

const mappings: { concernKey: string; treatmentName: (typeof treatments)[number]["name"]; priority: number }[] = [
  { concernKey: "acne_and_acne_marks", treatmentName: "Acne Clearing Facial", priority: 1 },
  { concernKey: "acne_and_acne_marks", treatmentName: "Acne Scar & Marks Peel", priority: 2 },

  { concernKey: "pigmentation_and_dark_spots", treatmentName: "Brightening & Pigmentation Facial", priority: 1 },
  { concernKey: "pigmentation_and_dark_spots", treatmentName: "Laser Pigmentation Removal", priority: 2 },

  { concernKey: "enlarged_pores", treatmentName: "Pore Refining Facial", priority: 1 },
  { concernKey: "enlarged_pores", treatmentName: "Exfoliating Renewal Facial", priority: 2 },

  { concernKey: "fine_lines_and_wrinkles", treatmentName: "Anti-Aging Collagen Facial", priority: 1 },
  { concernKey: "fine_lines_and_wrinkles", treatmentName: "Micro-needling Treatment", priority: 2 },

  { concernKey: "uneven_skin_texture", treatmentName: "Exfoliating Renewal Facial", priority: 1 },
  { concernKey: "uneven_skin_texture", treatmentName: "Micro-needling Treatment", priority: 2 },

  { concernKey: "uneven_skin_tone", treatmentName: "Brightening & Pigmentation Facial", priority: 1 },
  { concernKey: "uneven_skin_tone", treatmentName: "Exfoliating Renewal Facial", priority: 2 },

  { concernKey: "redness", treatmentName: "Soothing Calm Facial", priority: 1 },

  { concernKey: "facial_skin_sagging", treatmentName: "Skin Tightening & Firming Therapy", priority: 1 },
  { concernKey: "facial_skin_sagging", treatmentName: "Anti-Aging Collagen Facial", priority: 2 },

  { concernKey: "visible_scars", treatmentName: "Acne Scar & Marks Peel", priority: 1 },
  { concernKey: "visible_scars", treatmentName: "Micro-needling Treatment", priority: 2 },

  { concernKey: "hair_thinning", treatmentName: "Scalp Renewal Therapy", priority: 1 },
  { concernKey: "hair_thinning", treatmentName: "Hair Restoration Therapy", priority: 2 },
];

async function main() {
  await prisma.concernTreatmentMap.deleteMany();
  await prisma.treatment.deleteMany();
  await prisma.concern.deleteMany();

  const createdConcerns = await Promise.all(
    concerns.map((concern) => prisma.concern.create({ data: concern }))
  );
  const createdTreatments = await Promise.all(
    treatments.map((treatment) => prisma.treatment.create({ data: treatment }))
  );

  const concernIdByKey = new Map(createdConcerns.map((c) => [c.key, c.id]));
  const treatmentIdByName = new Map(createdTreatments.map((t) => [t.name, t.id]));

  await Promise.all(
    mappings.map((mapping) =>
      prisma.concernTreatmentMap.create({
        data: {
          concernId: concernIdByKey.get(mapping.concernKey)!,
          treatmentId: treatmentIdByName.get(mapping.treatmentName)!,
          priority: mapping.priority,
        },
      })
    )
  );

  console.log(
    `Seeded ${createdConcerns.length} concerns, ${createdTreatments.length} treatments, ${mappings.length} mappings.`
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
