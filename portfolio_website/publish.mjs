import { cpSync } from "node:fs";

// Keep the previous credential URLs available alongside the new site.
cpSync("site", "dist", { recursive: true });
cpSync("public/certificates", "dist/certificates", { recursive: true });
