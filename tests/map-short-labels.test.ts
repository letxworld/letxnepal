import { describe, expect, it } from "vitest";
import { shortLabel } from "@/lib/map";

describe("short map labels", () => {
  it("uses the place name before a comma", () => {
    expect(shortLabel("Chankheli, Dolakha")).toBe("Chankheli");
    expect(shortLabel("Makalu Base Camp, Sankhuwasabha")).toBe("Makalu BC");
  });

  it("shortens well-known long names without losing identity", () => {
    expect(shortLabel("Solukhumbu and Namche")).toBe("Namche");
    expect(shortLabel("Nar and Phu valleys")).toBe("Nar & Phu");
    expect(shortLabel("Jumla and the Karnali corridor")).toBe("Jumla");
  });

  it("leaves short names untouched", () => {
    expect(shortLabel("Lumbini")).toBe("Lumbini");
    expect(shortLabel("Pokhara")).toBe("Pokhara");
  });

  it("handles empty input without throwing", () => {
    expect(shortLabel("")).toBe("");
    expect(shortLabel(", ")).toBe("");
  });
});
