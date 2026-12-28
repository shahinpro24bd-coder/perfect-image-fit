import { useEffect, useState } from "react";
import { useContentMap } from "@/lib/content-context";
import { linkKey } from "@/lib/content";

export type Campaign = {
  id: string; title: string; description: string | null; location: string | null;
  campaign_date: string | null; end_date: string | null; status: string;
  image_url: string | null; sort_order: number; created_at: string;
};
export type PatientStory = {
  id: string; patient_name: string; title: string | null; story: string | null;
  video_url: string | null; image_url: string | null; surgery_type: string | null;
  hospital: string | null; story_date: string | null; published: boolean;
  sort_order: number; created_at: string;
};
export type DusDocument = {
  id: string; title: string; category: string; file_url: string | null;
  description: string | null; doc_date: string | null; sort_order: number; created_at: string;
};

/** Public portal rows; empty list while loading or if the database is unreachable. */
export function usePortalRows<T>(table: "campaigns" | "patient_stories" | "documents") {
  const [rows, setRows] = useState<T[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const { supabase } = await import("@/integrations/supabase/client");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase as any).from(table).select("*")
          .order("sort_order", { ascending: true }).order("created_at", { ascending: false }).limit(500);
        if (live && !error) setRows((data ?? []) as T[]);
      } catch { /* empty state shows */ }
      if (live) setLoaded(true);
    })();
    return () => { live = false; };
  }, [table]);
  return { rows, loaded };
}

/** Privacy-friendly YouTube embed address for a watch/share/shorts link, else null. */
export function youtubeEmbed(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

export const socialDefs = [
  { key: "social-facebook", label: "Facebook", icon: "fab fa-facebook-f" },
  { key: "social-youtube", label: "YouTube", icon: "fab fa-youtube" },
  { key: "social-instagram", label: "Instagram", icon: "fab fa-instagram" },
  { key: "social-linkedin", label: "LinkedIn", icon: "fab fa-linkedin-in" },
  { key: "social-x", label: "X (Twitter)", icon: "fab fa-twitter" },
  { key: "social-tiktok", label: "TikTok", icon: "fab fa-tiktok" },
  { key: "social-whatsapp", label: "WhatsApp", icon: "fab fa-whatsapp" },
] as const;

/** Social links the admin saved in Contact Info; empty ones stay hidden. */
export function useSocialLinks() {
  const content = useContentMap();
  return socialDefs
    .map((s) => ({ ...s, href: (content[linkKey(s.key)]?.en ?? "").trim() }))
    .filter((s) => /^https?:\/\//i.test(s.href));
}
