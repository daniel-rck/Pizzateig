import { act, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { saveRecipe } from "../../lib/db/index.ts";
import { DraftProvider, useDraft } from "../../state/DraftContext.tsx";
import { createDraft, draftToRecipe } from "../../state/recipeDraft.ts";
import { ToastProvider } from "../../state/ToastContext.tsx";
import { RecipesPage } from "./RecipesPage.tsx";

/** Renders the page and hands out the calculator's draft next to it. */
function renderPage() {
  return renderHook(() => useDraft(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter>
        <ToastProvider>
          <DraftProvider>
            {children}
            <RecipesPage />
          </DraftProvider>
        </ToastProvider>
      </MemoryRouter>
    ),
  });
}

it("detaches the calculator from a recipe that is deleted", async () => {
  const recipe = draftToRecipe({ ...createDraft(), name: "Testpizza" });
  await saveRecipe(recipe);
  const user = userEvent.setup();
  const { result } = renderPage();
  act(() => result.current.loadRecipe(recipe));

  await user.click(await screen.findByRole("button", { name: "Testpizza löschen" }));
  await user.click(screen.getByRole("button", { name: "Löschen" }));
  await screen.findByText("Gelöscht");

  // Otherwise the calculator offers "Aktualisieren" and claims it stays stored.
  expect(result.current.currentRecipeId).toBeNull();
  expect(result.current.draft.name).toBe("Testpizza");
});
