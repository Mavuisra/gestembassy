import { describe, expect, it } from "vitest";
import { defaultEditorialPayload } from "./editorialDefaults";

describe("defaultEditorialPayload", () => {
  it("prefills tourism, invest and scholarships sections", () => {
    expect(Object.keys(defaultEditorialPayload("tourism"))).toEqual(
      expect.arrayContaining(["hero", "unesco", "places", "highlights", "practical"]),
    );
    expect(Object.keys(defaultEditorialPayload("invest"))).toEqual(
      expect.arrayContaining(["hero", "places", "sectors", "korea", "incentives"]),
    );
    expect(Object.keys(defaultEditorialPayload("scholarships"))).toEqual(
      expect.arrayContaining(["programs", "steps"]),
    );
  });

  it("returns an empty payload for an unknown slug", () => {
    expect(defaultEditorialPayload("unknown")).toEqual({});
  });
});
