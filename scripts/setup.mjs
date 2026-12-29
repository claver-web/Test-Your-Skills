/** Shared by the scripts in this folder: lets Node run the app's TypeScript modules, and waits for the internet. */
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { lookup } from "node:dns/promises";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import ts from "typescript";

// Lets Node run the app's own TypeScript modules: find files imported without their .ts ending, and compile them.
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith(".") && ctx.parentURL?.startsWith("file:")) {
      const url = new URL(spec + ".ts", ctx.parentURL);
      if (existsSync(fileURLToPath(url))) return next(url.href, ctx);
    }
    return next(spec, ctx);
  },
  load(url, ctx, next) {
    if (!url.startsWith("file:") || !url.endsWith(".ts")) return next(url, ctx);
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});

// After waking up, the computer may need a moment to get online.
for (let i = 0; ; i++) {
  try {
    await lookup("generativelanguage.googleapis.com");
    break;
  } catch {
    if (i >= 20) {
      console.error("No internet connection. Will try again next time.");
      process.exit(1);
    }
    await wait(15_000);
  }
}
