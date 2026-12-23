import { describe, expect, it } from "vitest";
import { djangoAdminUrl } from "./djangoAdminUrl";

describe("djangoAdminUrl", () => {
  it("uses the explicit environment URL", () => {
    expect(
      djangoAdminUrl(
        { VITE_DJANGO_ADMIN_URL: "https://api.example/admin" },
        { origin: "https://front.example", port: "", hostname: "front.example" },
      ),
    ).toBe("https://api.example/admin/");
  });

  it("derives the admin URL from an absolute API base", () => {
    expect(
      djangoAdminUrl(
        { VITE_API_BASE: "https://gestembassy.onrender.com/api/v1" },
        { origin: "https://drcembassyseoul.netlify.app", port: "", hostname: "drcembassyseoul.netlify.app" },
      ),
    ).toBe("https://gestembassy.onrender.com/admin/");
  });

  it("points local Vite to the Django development server", () => {
    expect(djangoAdminUrl({}, { origin: "http://localhost:5173", port: "5173", hostname: "localhost" })).toBe(
      "http://127.0.0.1:8000/admin/",
    );
  });

  it("uses the Render admin on the Netlify test host", () => {
    expect(
      djangoAdminUrl({}, { origin: "https://drcembassyseoul.netlify.app", port: "", hostname: "drcembassyseoul.netlify.app" }),
    ).toBe("https://gestembassy.onrender.com/admin/");
  });

  it("falls back to the current origin on a custom host", () => {
    expect(
      djangoAdminUrl({}, { origin: "https://embassy.example", port: "", hostname: "embassy.example" }),
    ).toBe("https://embassy.example/admin/");
  });
});
