import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": dirname(fileURLToPath(import.meta.url)) },
  },
  // Component tests (tests/components) are TSX under the React automatic
  // runtime; the project tsconfig keeps `jsx: preserve` for Next.js.
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "node",
    // Component files opt into jsdom with a `@vitest-environment jsdom` pragma,
    // so pure unit and integration tests keep the fast node environment.
    include: [
      "tests/unit/**/*.test.ts",
      "tests/integration/**/*.test.ts",
      "tests/components/**/*.test.tsx",
    ],
    // Integration files share one ownership-guarded dedicated database.
    fileParallelism: false,
  },
});
