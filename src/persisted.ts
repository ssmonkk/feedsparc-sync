import { isRecord, readString } from "./json";
import type { SourceMap } from "./notes";
import { DEFAULT_BODY_TEMPLATE, DEFAULT_FILENAME_TEMPLATE, DEFAULT_FRONTMATTER_TEMPLATE } from "./template";

export interface FeedSparcSettings {
  baseUrl: string;
  token: string;
  folder: string;
  intervalMinutes: number;
  fileNameTemplate: string;
  frontmatterTemplate: string;
  bodyTemplate: string;
}

export const DEFAULT_SETTINGS: FeedSparcSettings = {
  baseUrl: "",
  token: "",
  folder: "FeedSparc",
  intervalMinutes: 60,
  fileNameTemplate: DEFAULT_FILENAME_TEMPLATE,
  frontmatterTemplate: DEFAULT_FRONTMATTER_TEMPLATE,
  bodyTemplate: DEFAULT_BODY_TEMPLATE,
};

export interface PersistedData {
  settings: FeedSparcSettings;
  sourceMap: SourceMap;
}

function readTemplateString(source: Record<string, unknown>, key: string): string | null {
  const value = source[key];
  return typeof value === "string" ? value : null;
}

export function parsePersistedData(payload: unknown): PersistedData {
  const data: PersistedData = {
    settings: { ...DEFAULT_SETTINGS },
    sourceMap: {},
  };
  if (!isRecord(payload)) return data;

  const rawSettings = payload["settings"];
  if (isRecord(rawSettings)) {
    data.settings.baseUrl = readString(rawSettings, "baseUrl") ?? data.settings.baseUrl;
    data.settings.token = readString(rawSettings, "token") ?? data.settings.token;
    // Blank is a real choice here: it means the vault root.
    data.settings.folder = readTemplateString(rawSettings, "folder") ?? data.settings.folder;
    const rawInterval = rawSettings["intervalMinutes"];
    if (typeof rawInterval === "number" && Number.isFinite(rawInterval) && rawInterval >= 0) {
      data.settings.intervalMinutes = Math.floor(rawInterval);
    }
    
    // Blank templates are allowed (e.g. users might want no frontmatter).
    data.settings.fileNameTemplate = readTemplateString(rawSettings, "fileNameTemplate") ?? data.settings.fileNameTemplate;
    data.settings.frontmatterTemplate = readTemplateString(rawSettings, "frontmatterTemplate") ?? data.settings.frontmatterTemplate;
    data.settings.bodyTemplate = readTemplateString(rawSettings, "bodyTemplate") ?? data.settings.bodyTemplate;
  }

  const rawMap = payload["sourceMap"];
  if (isRecord(rawMap)) {
    for (const [key, value] of Object.entries(rawMap)) {
      if (typeof value === "string") data.sourceMap[key] = value;
    }
  }

  return data;
}
