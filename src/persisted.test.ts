import { describe, expect, it } from "bun:test";
import { DEFAULT_SETTINGS, parsePersistedData } from "./persisted";

describe("parsePersistedData", () => {
  it("restores every saved setting after a restart", () => {
    const settings = {
      baseUrl: "https://example.com",
      token: "t",
      folder: "Clips/RSS",
      intervalMinutes: 15,
      fileNameTemplate: "{{title}}",
      frontmatterTemplate: "",
      bodyTemplate: "{{body}}",
    };
    expect(parsePersistedData({ settings }).settings).toEqual(settings);
  });

  it("keeps a blank folder, which means the vault root", () => {
    expect(parsePersistedData({ settings: { folder: "" } }).settings.folder).toBe("");
  });

  it("falls back to the default folder when none was saved", () => {
    expect(parsePersistedData({ settings: {} }).settings.folder).toBe(DEFAULT_SETTINGS.folder);
  });
});
