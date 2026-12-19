# NoteHub

NoteHub is a React + TypeScript app for storing, creating, deleting, searching, and paging through personal notes.

The UI talks to the public NoteHub API at `https://notehub-public.goit.study/api`. Server state is handled with TanStack Query, forms with Formik and Yup, and HTTP requests with Axios.

## Features

- Load a paginated notes collection (`page` + `perPage`)
- Search notes with a debounced query
- Create a note in a modal form with validation
- Delete a note and refresh the cached list
- Show loading, error, and empty states

## Run locally

```bash
npm install
cp .env.example .env
```

Get a personal token from the [NoteHub API docs](https://notehub-public.goit.study/api/docs) and put it in `.env`:

```bash
VITE_NOTEHUB_TOKEN=your_personal_notehub_token
```

Then start the dev server:

```bash
npm run dev
```

If the token is missing, the app uses a local sample collection so the interface still works.

## Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — typecheck and build for production
- `npm run preview` — preview the production build
- `npm run lint` — run Oxlint
- `npm run format` — format the project with Prettier

## Deploy

The production build is a static Vite app. Set `VITE_NOTEHUB_TOKEN` in the hosting environment before building, then deploy the `dist` folder. `vercel.json` rewrites unknown paths to `index.html`.
