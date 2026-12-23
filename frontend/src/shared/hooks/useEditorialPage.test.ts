import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadEditorialPage, payloadList, payloadLocaleBlock, payloadLocaleItems } from "./useEditorialPage";

vi.mock("../api/client", () => ({
  apiGet: vi.fn(),
}));

import { apiGet } from "../api/client";

describe("payloadList", () => {
  it("returns fallback when payload is empty", () => {
    expect(payloadList({}, "places", [{ key: "a" }])).toEqual([{ key: "a" }]);
  });

  it("returns payload items when present", () => {
    expect(payloadList({ places: [{ key: "b" }] }, "places", [{ key: "a" }])).toEqual([{ key: "b" }]);
  });

  it("returns fallback when payload list is empty", () => {
    expect(payloadList({ places: [] }, "places", [{ key: "a" }])).toEqual([{ key: "a" }]);
  });
});

describe("payloadLocaleBlock", () => {
  const fallback = { fr: { title: "FR" }, en: { title: "EN" } };

  it("returns fallback when payload is missing", () => {
    expect(payloadLocaleBlock(undefined, "korea", "en", fallback)).toEqual({ title: "EN" });
  });

  it("returns localized block when present", () => {
    expect(payloadLocaleBlock({ korea: { en: { title: "Edited" } } }, "korea", "en", fallback)).toEqual({
      title: "Edited",
    });
  });
});

describe("payloadLocaleItems", () => {
  const fallback = { title: "Steps", items: ["a"] };

  it("returns fallback when items are missing", () => {
    expect(payloadLocaleItems({ steps: { fr: { title: "X" } } }, "steps", "fr", fallback)).toEqual(fallback);
  });

  it("returns payload items when present", () => {
    expect(
      payloadLocaleItems({ steps: { fr: { title: "Go", items: ["one"] } } }, "steps", "fr", fallback),
    ).toEqual({ title: "Go", items: ["one"] });
  });
});

describe("loadEditorialPage", () => {
  beforeEach(() => {
    vi.mocked(apiGet).mockReset();
  });

  it("loads the published page for the requested locale", async () => {
    vi.mocked(apiGet).mockResolvedValue({
      slug: "tourism",
      title: "Visit the DRC",
      intro: "Edited intro",
      payload: { places: [{ key: "virunga" }] },
      is_provisional: false,
    });
    await expect(loadEditorialPage("tourism", "en")).resolves.toMatchObject({
      title: "Visit the DRC",
    });
    expect(apiGet).toHaveBeenCalledWith("/pages/tourism/", "en");
  });
});
