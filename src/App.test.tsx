import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { App } from "./App.tsx";

describe("App shell", () => {
  it("renders the app title and navigation", async () => {
    const router = createMemoryRouter(
      [{ path: "/", element: <App />, children: [{ index: true, element: <p>Inhalt</p> }] }],
      { initialEntries: ["/"] },
    );
    render(<RouterProvider router={router} />);

    // The header title is branding, not a heading: each page brings its own <h1>.
    expect(within(screen.getByRole("banner")).getByText("Pizzateig")).toBeInTheDocument();
    expect(screen.getAllByRole("navigation", { name: "Hauptnavigation" }).length).toBeGreaterThan(
      0,
    );
  });
});
