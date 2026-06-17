# ProductStory AI

ProductStory AI is a Next.js product-video prototype that turns a raw product demo into a more structured marketing-video workflow. Users upload a demo, describe the product, and move through an AI-assisted flow for script and video-structure generation.

The project explores how AI can help founders and builders turn rough product recordings into clearer launch, demo, or sales assets.

## Features

- Multi-step product demo workflow
- Video upload flow
- Product-detail form for AI context
- Generated script and video-structure display
- AI/video processing service layer
- Supabase client setup
- OpenAI and Runway integration scaffolding
- Tailwind and Framer Motion UI

## Tech stack

- Next.js 14
- TypeScript
- React
- Tailwind CSS
- Framer Motion
- OpenAI SDK
- Google Generative AI SDK
- Supabase
- FFmpeg tooling
- Runway video-generation integration layer

## Project structure

```text
src/app/                 App router pages and global styles
src/components/forms/    Upload and product detail forms
src/components/video/    Video result/player components
src/lib/                 AI, video, OpenAI, Runway, Supabase utilities
src/types/               Shared TypeScript types
```

## Getting started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Environment variables

Create a local `.env.local` file and add the API keys required by the integrations you enable.

```text
OPENAI_API_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
RUNWAY_API_KEY=
GOOGLE_GENERATIVE_AI_API_KEY=
```

## Available scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Status

This is a public prototype and experimentation repo. It is useful for studying the product flow, AI integration points, and frontend structure for an AI video-generation tool.

## License

No license has been selected yet.
