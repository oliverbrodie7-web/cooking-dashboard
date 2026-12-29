import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { savePhoto } from "@/lib/recipe-book.functions";
import { renderApp } from "@/test/render-app";

vi.mock("@/lib/recipe-book.functions", () => ({
  getRecipeBook: vi.fn(),
  saveCookedBefore: vi.fn(),
  savePhoto: vi.fn(),
}));
vi.mock("@/lib/shrink-photo", () => ({ shrinkPhoto: async () => "/9j/AAAA" }));
const save = vi.mocked(savePhoto);

const BRISKET = "/recipes/smoked-brisket";
const choose = (label: string) =>
  fireEvent.change(screen.getByLabelText(label), {
    target: { files: [new File(["x"], "ribs.jpg", { type: "image/jpeg" })] },
  });

beforeEach(() => {
  save.mockReset();
});

describe("adding a photo", () => {
  it("saves it, then shows it", async () => {
    save.mockResolvedValue("drive-photo-1");
    await renderApp(BRISKET);
    choose("Add photo");
    expect(await screen.findByText("Saving photo")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("img", { name: "Smoked brisket" })).toHaveAttribute(
        "src",
        "/photos/drive-photo-1",
      ),
    );
    expect(save).toHaveBeenCalledWith({ data: { slug: "smoked-brisket", jpeg: "/9j/AAAA" } });
    expect(screen.getByLabelText("Change photo")).toBeEnabled();
  });

  it("says so when it did not save", async () => {
    save.mockResolvedValue("");
    await renderApp(BRISKET);
    choose("Add photo");
    expect(await screen.findByText("That photo didn't save. Try again.")).toBeInTheDocument();
    expect(screen.getByLabelText("Add photo")).toBeEnabled();
  });

  it("has no button on the saved copy", async () => {
    await renderApp(BRISKET, { from: "saved" });
    expect(screen.queryByLabelText("Add photo")).not.toBeInTheDocument();
  });
});
