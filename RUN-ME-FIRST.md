# Trust Center Staging V1

This folder is a portable copy of the **Trust Center designer prototype** (React + Vite + TypeScript + Tailwind).

## Run it

1. Unzip this archive if you have not already.

2. In Terminal, go to the **`trust-center`** folder inside the unzipped folder:

   ```bash
   cd trust-center
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

5. Open the URL Vite prints in your browser (often `http://localhost:5173/`) and go to:

   **`/designerstaging`**

## Claude Code

Open the **unzipped folder** (the directory that contains `trust-center/` and this file) as your project root in Claude Code.

Then read **`MEMORY.md`**, **`docs/claude-code-handoff/README.md`**, and **`docs/claude-code-handoff/SESSION-CONTEXT.md`**.

## Build for production

```bash
cd trust-center
npm run build
```

---

Packaged without `node_modules` or `dist` so the zip stays small. You must run `npm install` after unzipping.
