# Next.js template

This is a Next.js template with shadcn/ui.

## Environment setup

Use `.env` and set your Supabase values:

```bash
cp .env.example .env
```

Required variables:

- `API_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (for simple no-verification signup flow)

If you are using local Supabase, start it before running the app:

```bash
supabase start
```

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```
