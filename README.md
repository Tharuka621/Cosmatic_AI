# Cosmetic AI

An AI-powered, single-page website for a cosmetic and skin/hair care center. Visitors upload a facial or scalp photo, the app sends it to **Azure OpenAI (GPT‑4o vision)** for a cosmetic-only analysis, and the results are mapped to the center's real treatments, products, and packages.

> **Not a medical tool.** All prompts, copy, and UI intentionally avoid diagnostic language. Results are framed strictly as cosmetic observations and suggestions — never a diagnosis.

## Features

- 🎨 Warm, boutique pastel design system (pink / yellow / orange / green) built with Tailwind CSS
- 📸 Camera capture or gallery upload, with client-side image compression before upload
- ☁️ Image storage via **Supabase Storage**
- 🤖 Server-side `/api/analyze` route that calls Azure OpenAI's Responses API and validates the JSON response with **Zod**
- 🗂️ Concern → treatment mapping is data-driven (own database), not left up to the AI
- 🧴 Results grouped by category (Skin / Hair) with matched treatments and a clear disclaimer
- 🐬 MySQL + **Prisma ORM** for scans, concerns, treatments, and their mappings

## Tech Stack

| Layer          | Technology                              |
| -------------- | ---------------------------------------- |
| Framework      | Next.js 14 (App Router) + TypeScript     |
| Styling        | Tailwind CSS                             |
| Database       | MySQL + Prisma ORM                       |
| Image storage  | Supabase Storage                         |
| AI             | Azure OpenAI Service (GPT‑4o, Responses API) |
| Validation     | Zod                                      |

## Project Structure

```
app/
  api/
    analyze/     # POST route: fetch image → Azure OpenAI → mapped results
    upload/       # POST route: image upload to Supabase Storage
  page.tsx        # Single-page layout (Hero, How It Works, Analysis widget, ...)
components/
  layout/         # Header, Footer
  sections/       # Hero, HowItWorksCard, AnalysisExperience, UploadWidget, Results
  ui/             # Button, Container, SectionHeading, Tag, icons, pastel tokens
lib/
  azureVision.ts       # Azure OpenAI Responses API integration + response schema
  concernMapping.ts    # Concern → treatment lookup logic
  analyzeScan.ts        # Orchestrates a scan analysis end-to-end
  supabase.ts / uploadScan.ts  # Supabase Storage client + upload helper
  prisma.ts             # Prisma client singleton
  session.ts             # Anonymous session/cookie handling
prisma/
  schema.prisma   # Scan, Concern, Treatment, ConcernTreatmentMap models
  seed.ts          # Sample concerns/treatments seed data
scripts/
  ensure-bucket.ts # Ensures the Supabase storage bucket exists
```

## Getting Started

### Prerequisites

- Node.js 18+
- A MySQL database
- A Supabase project (for image storage)
- An Azure OpenAI resource with a vision-capable deployment (Responses API)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your own values:

```bash
cp .env.local.example .env.local
```

```env
AZURE_OPENAI_ENDPOINT=
AZURE_OPENAI_API_KEY=
AZURE_OPENAI_DEPLOYMENT_NAME=cosmetic-vision
AZURE_OPENAI_API_VERSION=2025-04-01-preview

DATABASE_URL=

SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_BUCKET_NAME=scan-images
```

`.env.local` is git-ignored and must never be committed.

### 3. Set up the database

```bash
npm run db:generate   # generate the Prisma client
npm run db:push       # push the schema to your MySQL database
npm run db:seed       # seed sample concerns/treatments
```

### 4. Ensure the Supabase storage bucket exists

```bash
npm run storage:ensure-bucket
```

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Available Scripts

| Script                       | Description                                   |
| ----------------------------- | ---------------------------------------------- |
| `npm run dev`                 | Start the Next.js dev server                   |
| `npm run build`               | Build for production                           |
| `npm run start`               | Start the production server                    |
| `npm run lint`                | Run ESLint                                     |
| `npm run db:generate`         | Generate the Prisma client                     |
| `npm run db:migrate`          | Run Prisma migrations (dev)                    |
| `npm run db:push`             | Push the Prisma schema to the database         |
| `npm run db:seed`             | Seed the database with sample data             |
| `npm run db:studio`           | Open Prisma Studio                             |
| `npm run storage:ensure-bucket` | Create the Supabase storage bucket if missing |

## How the Analysis Flow Works

1. **Consent** — the visitor confirms they understand the tool provides cosmetic observations only, not a medical diagnosis.
2. **Capture** — a photo is taken or picked from the gallery, then compressed client-side before upload.
3. **Upload** — the image is stored in Supabase Storage (`scans/{sessionId}/{timestamp}.jpg`).
4. **Analysis** — `/api/analyze` sends the image to Azure OpenAI, which returns strictly-typed JSON (validated with Zod) describing visible, non-diagnostic cosmetic concerns.
5. **Mapping** — detected concerns are matched against the app's own `concern_treatment_map` table to select relevant treatments.
6. **Results** — concerns and matching treatments are displayed grouped by category, alongside a repeated disclaimer and a "Book a Consultation" call to action.

## Deployment

The app is a standard Next.js 14 application and can be deployed anywhere Next.js is supported (Vercel, Docker + nginx on a VM, etc.). Make sure all environment variables above are configured in your hosting environment before deploying.

## Disclaimer

This application does not provide medical advice, diagnosis, or treatment. It offers AI-generated cosmetic observations for informational purposes only. Always consult a qualified professional for any skin or hair concerns.
