import type { DBSchema } from "idb";
import type { Recipe } from "../../types/recipe.ts";
import { clearStores } from "./mutations.ts";
import { createDBOpener } from "./open.ts";

export interface AppSchema extends DBSchema {
  recipes: {
    key: string;
    value: Recipe;
    indexes: { byUpdatedAt: number };
  };
}

export const getDB = createDBOpener<AppSchema>({
  // Never rename: a new name starts every user with an empty database.
  name: "pizzateig",
  version: 1,
  upgrade(db, oldVersion) {
    // The migration ladder. Never edit a step that has shipped: bump `version`
    // and add a new `if (oldVersion < N)` below the last one.
    if (oldVersion < 1) {
      const store = db.createObjectStore("recipes", { keyPath: "id" });
      store.createIndex("byUpdatedAt", "updatedAt");
    }
  },
});

/** Wipe every store (tests' `beforeEach`, a "delete all data" action). */
export async function clearAll(): Promise<void> {
  await clearStores(await getDB());
}

export { notifyMutation } from "./mutations.ts";
