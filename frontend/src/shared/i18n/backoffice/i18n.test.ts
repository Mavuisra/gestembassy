import { describe, expect, it } from "vitest";
import fr from "./fr.json";
import en from "./en.json";
import ko from "./ko.json";

describe("backoffice status labels", () => {
  it("keeps French labels for case statuses", () => {
    expect(fr.bo.status.submitted).toBe("Soumis");
    expect(fr.bo.status.under_review).toBe("En examen");
    expect(fr.bo.status.needs_info).toBe("Complément");
  });

  it("translates the same statuses in English and Korean", () => {
    expect(en.bo.status.submitted).toBe("Submitted");
    expect(ko.bo.status.submitted).toBe("제출됨");
  });
});
