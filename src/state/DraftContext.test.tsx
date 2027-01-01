import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { encodeDraft } from "../lib/share.ts";
import { DraftProvider, useDraft } from "./DraftContext.tsx";
import { createDraft, draftToRecipe } from "./recipeDraft.ts";

const shareHash = (name: string) => `#r=${encodeDraft({ ...createDraft("teglia"), name })}`;

afterEach(() => history.replaceState(null, "", "/"));

describe("DraftProvider", () => {
  it("imports a shared link that is opened while the app is already running", () => {
    const { result } = renderHook(() => useDraft(), { wrapper: DraftProvider });
    act(() => result.current.loadRecipe(draftToRecipe({ ...createDraft(), name: "Alt" })));

    // Same document, only the hash differs: the browser does not reload the page.
    history.replaceState(null, "", shareHash("Geteilt"));
    act(() => void window.dispatchEvent(new HashChangeEvent("hashchange")));

    expect(result.current.draft.name).toBe("Geteilt");
    expect(result.current.draft.style).toBe("teglia");
    expect(result.current.imported).toBe(true);
    // Saving must not overwrite the recipe that was open before.
    expect(result.current.currentRecipeId).toBeNull();
  });

  it("keeps the draft when the new hash is no recipe", () => {
    const { result } = renderHook(() => useDraft(), { wrapper: DraftProvider });
    act(() => result.current.update({ ballCount: 7 }));
    history.replaceState(null, "", "#kaputt");
    act(() => void window.dispatchEvent(new HashChangeEvent("hashchange")));
    expect(result.current.draft.ballCount).toBe(7);
    expect(result.current.imported).toBe(false);
  });
});
