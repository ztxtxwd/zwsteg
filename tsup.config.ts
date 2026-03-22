import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  formats: ["cjs", "esm"],
  dts: true,
  clean: true,
  sourcemap: true,
  splitting: false,
  platform: "neutral",
  target: "es2020",
  outDir: "dist",
  outExtension({ format }) {
    return {
      js: format === "esm" ? ".mjs" : ".js"
    };
  }
});
