// Prints each distinct listing domain once (see logoDomain in src/lib/logos.ts).
import { opportunities } from "../src/lib/opportunities";
import { logoDomain } from "../src/lib/logoDomain";

console.log([...new Set(opportunities.map(logoDomain).filter(Boolean))].join("\n"));
