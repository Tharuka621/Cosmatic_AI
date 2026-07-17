# AI-Powered Cosmetic Center Website — Build Spec

## Project Overview
Build a modern, premium, single-page-feel responsive website for a cosmetic and skin/hair care center. Visitors can upload a facial or scalp image (via device camera or gallery), the system sends it to Azure OpenAI (GPT-4o vision) for cosmetic concern analysis, and the app maps detected concerns to the center's treatments, products, and packages.

**Important:** This is NOT a medical diagnosis tool. All copy, prompts, and UI must frame results as cosmetic observations and suggestions only — never diagnostic language.

---

## Tech Stack
- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Database:** MySQL + Prisma ORM
- **Image storage:** Supabase Storage
- **AI:** Azure OpenAI Service (GPT-4o or GPT-4o-mini, vision-capable deployment)
- **Auth:** Not required for MVP — anonymous session-based flow (use a UUID stored in a cookie to track a user's scan history if needed later)
- **Hosting target:** Azure VM (same pattern as prior deployments — Docker + nginx)

---

## Design System — Pastel Mixed Palette

Use a soft, premium pastel palette blending pink, yellow, orange, and green. Avoid anything clinical/sterile-looking (no plain white/blue medical look) — this should feel warm, boutique, and skincare-brand premium.

```css
:root {
  /* Core pastels */
  --color-pink: #ffd6e8;
  --color-pink-deep: #ff9ec5;
  --color-yellow: #fff3c4;
  --color-yellow-deep: #ffe066;
  --color-orange: #ffd8b8;
  --color-orange-deep: #ffab73;
  --color-green: #d9f2e1;
  --color-green-deep: #9ae6b4;

  /* Neutrals */
  --color-bg: #fffaf5;
  --color-surface: #ffffff;
  --color-text-primary: #2d2a26;
  --color-text-secondary: #6b6259;

  /* Accent gradient (hero sections, CTAs) */
  --gradient-primary: linear-gradient(135deg, #ffd6e8 0%, #fff3c4 35%, #ffd8b8 70%, #d9f2e1 100%);
}
```

Design guidance for Claude Code to follow:
- Use soft gradients (the mixed pastel gradient above) sparingly for hero backgrounds and section dividers — not everywhere.
- Rounded corners throughout (rounded-2xl / rounded-3xl on cards).
- Soft drop shadows, glassmorphism cards for the upload/results section.
- Generous whitespace, large friendly typography (something like a rounded sans-serif — e.g. "Poppins" or "Quicksand" from Google Fonts for headings, a clean sans like "Inter" for body).
- Use the four pastel colors as accent tags for different concern categories (e.g. pink = skin, green = hair/scalp, yellow = highlights, orange = CTA buttons) rather than randomly.

---

## Pages / Sections (single page, scroll-based)

1. **Hero** — headline, subheadline, primary CTA "Start Your Free Skin & Hair Analysis", pastel gradient background, mockup image.
2. **How It Works** — 3-step visual (Upload → AI Analysis → Get Recommendations).
3. **Upload & Analysis Widget** (core feature — see below).
4. **Results Section** — appears after analysis, shows detected concerns + recommended treatments/products.
5. **Services / Treatments Overview** — grid of the center's actual treatment categories.
6. **About the Center** — trust-building content, credentials, photos.
7. **Testimonials** (placeholder content, editable later).
8. **Contact / Book Appointment** — form + location.
9. **Footer** — disclaimer repeated here in full.

---

## Core Feature: Upload & Analysis Flow

### Step 1 — Consent
Before showing the upload control, show a consent checkbox:
> "I understand this tool provides cosmetic observations and suggestions only, and is not a medical diagnosis. My photo will be analyzed by AI and I consent to this analysis."

Log consent (timestamp + session id) to the database before allowing upload.

### Step 2 — Capture
- `<input type="file" accept="image/*" capture="environment">` for mobile camera + gallery access.
- Optional: live camera preview via `getUserMedia()` + canvas snapshot for desktop users, with a "retake" option.
- Client-side compression before upload (target under 1MB) using `browser-image-compression`.
- Basic client-side validation: file type check, max size, and a simple "face detected" check (can skip this for MVP v1, add later).

### Step 3 — Upload
- Image uploads to Supabase Storage in a bucket named `scan-images`, path pattern: `scans/{sessionId}/{timestamp}.jpg`.
- Store the resulting storage path (not the raw file) in the MySQL `scans` table.

### Step 4 — AI Analysis (Azure OpenAI call)
Server-side API route (`/api/analyze`) that:
1. Fetches the image from Supabase Storage.
2. Sends it to Azure OpenAI with the prompt below.
3. Parses the returned JSON.
4. Runs the concern → treatment mapping (see Database section).
5. Saves the result to `scans.result_json`.
6. Returns structured recommendations to the frontend.

**System prompt to use for the Azure OpenAI call:**

```
You are a cosmetic image analysis assistant for a skin and hair care center.
You are NOT a medical professional and must never provide a medical diagnosis.
Analyze the uploaded image and identify ONLY visible, surface-level cosmetic
characteristics related to skin or hair/scalp appearance.

Rules:
- Never use diagnostic or medical terms (e.g. do not say "eczema", "psoriasis",
  "alopecia", "rosacea" — describe only visible surface appearance).
- Use cautious, observational language ("appears to show", "mild visible signs of").
- If the image is unclear, low quality, or does not clearly show a face or scalp,
  return an error result instead of guessing.
- Only report concerns you can visually justify from the image.
- Output must be valid JSON matching the schema below, with no extra text,
  no markdown formatting, and no commentary outside the JSON object.

Schema:
{
  "valid_image": boolean,
  "image_type": "face" | "scalp" | "unclear",
  "concerns": [
    {
      "type": string,          // e.g. "hyperpigmentation", "fine_lines", "acne_prone_appearance",
                                //      "dryness", "oiliness", "dullness", "under_eye_darkness",
                                //      "hair_thinning_appearance", "dandruff_visible", "scalp_oiliness"
      "region": string,        // e.g. "cheeks", "forehead", "under_eye", "crown", "hairline"
      "severity": "mild" | "moderate" | "noticeable",
      "confidence": number     // 0 to 1
    }
  ],
  "overall_notes": string      // 1-2 sentence friendly summary, non-diagnostic
}

If valid_image is false, concerns should be an empty array and overall_notes
should explain why (e.g. "Image too blurry to analyze" or "No face/scalp clearly visible").
```

**User message sent alongside the image:** `"Analyze this image according to your instructions and return only the JSON object."`

**API call notes for Claude Code:**
- Deployment name: `cosmetic-vision`, model: `gpt-5-mini`, deployment type: Global Standard.
- This deployment uses Azure OpenAI's **Responses API** (not the older Chat Completions API). Endpoint format:
  `{AZURE_OPENAI_ENDPOINT}/openai/responses?api-version=2025-04-01-preview`
- Auth header: `api-key: {AZURE_OPENAI_API_KEY}` (not Bearer token — Azure OpenAI uses `api-key` header).
- Responses API request body shape is different from Chat Completions — use `model` (set to the deployment name, `cosmetic-vision`) and an `input` array instead of `messages`:

```json
{
  "model": "cosmetic-vision",
  "input": [
    {
      "role": "system",
      "content": [{ "type": "input_text", "text": "<the system prompt below>" }]
    },
    {
      "role": "user",
      "content": [
        { "type": "input_text", "text": "Analyze this image according to your instructions and return only the JSON object." },
        { "type": "input_image", "image_url": "data:image/jpeg;base64,<BASE64_DATA>" }
      ]
    }
  ]
}
```

- The response comes back under `output` (an array of message objects) rather than `choices` — parse accordingly, and log a raw sample response during dev to confirm the exact shape before writing the parser.
- Before writing the integration code, open the deployment in Azure AI Foundry → **Deployments → cosmetic-vision → "View code"** and copy the exact working sample for this deployment — Azure's Responses API is newer and details (auth format, exact field names) can shift between API versions. Treat the sample there as the source of truth over this spec if they differ.
- Ask the model to return valid JSON only; validate the parsed output against the schema with zod before trusting it, and handle non-JSON or malformed responses gracefully (retry once, then fall back to an error state in the UI).

### Step 5 — Concern → Treatment Mapping
This mapping is NOT done by the AI — it's a lookup against your own database, so you control what gets recommended.

```
concerns table:        id, key, display_name, category (skin/hair), description
treatments table:      id, name, description, category, price_range, image_url
concern_treatment_map: id, concern_id, treatment_id, priority
scans table:            id, session_id, image_path, image_type, result_json,
                         consent_given_at, created_at
```

Backend logic: for each detected concern in the AI response, look up matching `concern_treatment_map` rows, sort by priority, return top 2-3 treatments per concern, deduplicated.

### Step 6 — Results Display
- Group results by category (Skin / Hair).
- Each concern shown as a soft pastel "tag" card (pink for skin, green for hair) with severity indicator.
- Below, a treatments/products grid with the center's actual offerings matched to those concerns.
- Repeat the disclaimer directly above the results.
- CTA: "Book a Consultation" button linking to the contact section.

---

## Database Schema (Prisma)

```prisma
model Scan {
  id              String   @id @default(uuid())
  sessionId       String
  imagePath       String
  imageType       String?  // "face" | "scalp" | "unclear"
  resultJson      Json?
  consentGivenAt  DateTime
  createdAt       DateTime @default(now())
}

model Concern {
  id           String   @id @default(uuid())
  key          String   @unique
  displayName  String
  category     String   // "skin" | "hair"
  description  String?  @db.Text
  mappings     ConcernTreatmentMap[]
}

model Treatment {
  id           String   @id @default(uuid())
  name         String
  description  String?  @db.Text
  category     String
  priceRange   String?
  imageUrl     String?
  mappings     ConcernTreatmentMap[]
}

model ConcernTreatmentMap {
  id           String   @id @default(uuid())
  concernId    String
  treatmentId  String
  priority     Int      @default(1)
  concern      Concern   @relation(fields: [concernId], references: [id])
  treatment    Treatment @relation(fields: [treatmentId], references: [id])
}
```

---

## Environment Variables (I will fill in the actual values myself — just use these names)

```
AZURE_OPENAI_ENDPOINT=https://cosmetic-ai-openai.openai.azure.com/
AZURE_OPENAI_API_KEY=          # regenerate this in the portal and paste the NEW key here, not shared anywhere else
AZURE_OPENAI_DEPLOYMENT_NAME=cosmetic-vision
AZURE_OPENAI_API_VERSION=2025-04-01-preview
DATABASE_URL=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_BUCKET_NAME=scan-images
```

Note: never paste the actual API key value into a Claude Code prompt or commit it to git — only reference the env variable name. Add `.env.local` to `.gitignore` if it isn't already.

---

## Build Order (hand to Claude Code module by module)

1. Project scaffold — Next.js + TS + Tailwind, design tokens/colors set up, fonts loaded.
2. Static sections — Hero, How It Works, Services, About, Testimonials, Contact, Footer (no logic yet, just polished UI with placeholder content).
3. Prisma schema + MySQL setup + seed script with sample concerns/treatments for a cosmetic center.
4. Supabase Storage upload integration (client → API route → Supabase).
5. Consent flow + upload widget UI (camera + gallery, compression, preview, retake).
6. `/api/analyze` route — Azure OpenAI call, JSON schema validation with zod, error handling for invalid/unclear images.
7. Concern → treatment mapping logic + results UI.
8. Polish pass — animations, responsive check, disclaimer placement audit, loading states for the analysis step (this can take a few seconds, needs a nice pastel loading animation).

Hand these to Claude Code one section at a time, same as your Navaloka workflow — don't dump the whole spec in one prompt.
