import { describe, expect, it } from "vitest";
import { canAccessPath, navForRole } from "./nav";

describe("navForRole", () => {
  it("hides team and operations from communication staff", () => {
    const labels = navForRole("comms").flatMap((item) =>
      item.kind === "link" ? [item.to] : item.children.map((child) => child.to),
    );
    expect(labels).toContain("/backoffice/actualites");
    expect(labels).toContain("/backoffice/pages");
    expect(labels).not.toContain("/backoffice/equipe");
    expect(labels).not.toContain("/backoffice/rendez-vous");
  });

  it("lets assistance open users and incidents", () => {
    expect(canAccessPath("assistance", "/backoffice/usagers/3")).toBe(true);
    expect(canAccessPath("assistance", "/backoffice/incidents")).toBe(true);
    expect(canAccessPath("assistance", "/backoffice/actualites")).toBe(false);
  });

  it("lets admin open every main section", () => {
    expect(canAccessPath("admin", "/backoffice/equipe")).toBe(true);
    expect(canAccessPath("admin", "/backoffice/documents")).toBe(true);
  });

  it("does not treat the dashboard path as a prefix of every page", () => {
    expect(canAccessPath("assistance", "/backoffice")).toBe(true);
    expect(canAccessPath("assistance", "/backoffice/actualites")).toBe(false);
    expect(canAccessPath("assistance", "/backoffice/equipe")).toBe(false);
    expect(canAccessPath("comms", "/backoffice/rendez-vous")).toBe(false);
  });
});
