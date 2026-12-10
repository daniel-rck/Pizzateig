/// <reference lib="webworker" />
import { registerAppShell } from "./base.ts";

// Precache, offline navigation (deep links such as /rezepte) and prompt-based
// updates (owned: base.ts). The app has no handlers of its own.
registerAppShell();
