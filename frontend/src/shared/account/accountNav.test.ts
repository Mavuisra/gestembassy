import { describe, expect, it } from "vitest";
import { ACCOUNT_NAV, accountNavLabel, readCaseCount, readUnreadCount } from "./accountNavItems";

describe("ACCOUNT_NAV", () => {
  it("exposes every citizen account destination as a visible link", () => {
    expect(ACCOUNT_NAV.map((item) => item.to)).toEqual([
      "/compte",
      "/compte/dossiers",
      "/compte/visas",
      "/compte/passeport",
      "/compte/rendez-vous",
      "/compte/notifications",
      "/compte/historique",
      "/compte/profil",
    ]);
  });

  it("keeps dashboard as an exact match", () => {
    const dashboard = ACCOUNT_NAV.find((item) => item.to === "/compte");
    expect(dashboard?.end).toBe(true);
  });

  it("gives every destination a label, hint and icon", () => {
    for (const item of ACCOUNT_NAV) {
      expect(item.labelKey.length).toBeGreaterThan(0);
      expect(item.hintKey.startsWith("account.nav.")).toBe(true);
      expect(item.icon.length).toBeGreaterThan(0);
    }
  });
});

describe("accountNavLabel", () => {
  it("appends the unread count on notifications", () => {
    expect(accountNavLabel("notifications.title", 3, (key) => key)).toBe("notifications.title (3)");
  });

  it("keeps the plain label when nothing is unread", () => {
    expect(accountNavLabel("notifications.title", 0, (key) => key)).toBe("notifications.title");
  });
});

describe("account counters", () => {
  it("reads a numeric unread count", () => {
    expect(readUnreadCount({ unread_count: 4 })).toBe(4);
    expect(readUnreadCount({ unread_count: "2" })).toBe(0);
  });

  it("counts cases only from an array payload", () => {
    expect(readCaseCount([{ id: 1 }, { id: 2 }])).toBe(2);
    expect(readCaseCount({ results: [] })).toBe(0);
  });
});
