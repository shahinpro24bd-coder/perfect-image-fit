import { createServerFn } from "@tanstack/react-start";
import type { ContentKind, ContentMap } from "@/lib/content";

export const getPublicSiteContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<ContentMap> => {
    // If the database is unreachable, render the built-in content instead of
    // failing the whole site; saved edits reappear once it is back.
    let data: { key: string; value_en: string; value_bn: string; kind: string }[] | null;
    try {
      const { publicClient } = await import("./public-client.server");
      const res = await publicClient()
        .from("site_content")
        .select("key, value_en, value_bn, kind")
        .limit(5000);
      if (res.error) throw res.error;
      data = res.data as typeof data;
    } catch (e) {
      console.error("[content] Could not load saved website content, using built-in content.", e);
      return {};
    }
    return Object.fromEntries(
      (data ?? []).map((row) => [
        row.key,
        { en: row.value_en, bn: row.value_bn, kind: row.kind as ContentKind },
      ]),
    );
  },
);
