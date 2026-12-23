import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { act } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useEditorialPage } from "./useEditorialPage";

vi.mock("../api/client", () => ({
  apiGet: vi.fn(),
}));

import { apiGet } from "../api/client";

function Probe({ slug, locale }: { slug: string; locale: string }) {
  const page = useEditorialPage(slug, locale);
  return createElement("div", { "data-title": page?.title ?? "" });
}

describe("useEditorialPage", () => {
  beforeEach(() => {
    vi.mocked(apiGet).mockReset();
    document.body.innerHTML = "";
  });

  it("exposes the loaded title", async () => {
    vi.mocked(apiGet).mockResolvedValue({
      slug: "invest",
      title: "Investir",
      intro: "",
      payload: {},
      is_provisional: true,
    });
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => {
      root.render(createElement(Probe, { slug: "invest", locale: "fr" }));
    });
    expect(host.querySelector("div")?.getAttribute("data-title")).toBe("Investir");
    root.unmount();
  });

  it("clears the page when the API fails", async () => {
    vi.mocked(apiGet).mockRejectedValue(new Error("offline"));
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => {
      root.render(createElement(Probe, { slug: "invest", locale: "fr" }));
    });
    expect(host.querySelector("div")?.getAttribute("data-title")).toBe("");
    root.unmount();
  });
});
