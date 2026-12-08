import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import {
  CMS_PAGE_SEEDS,
  DEFAULT_SITE_SETTINGS,
  type CmsPageSeed,
} from "@/features/admin/pages/defaults";

let seedPromise: Promise<void> | null = null;

/**
 * Idempotently seeds SiteSettings, all CMS Pages, and PageSections if missing.
 */
export async function ensureCmsSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      await db.siteSettings.upsert({
        where: { id: "default" },
        update: {},
        create: DEFAULT_SITE_SETTINGS,
      });

      for (const pageSeed of CMS_PAGE_SEEDS) {
        const page = await db.page.upsert({
          where: { key: pageSeed.key },
          update: {},
          create: {
            key: pageSeed.key,
            slug: pageSeed.key,
            title: pageSeed.title,
            seoTitle: pageSeed.seoTitle,
            seoDescription: pageSeed.seoDescription,
            contentHtml: "",
            published: true,
          },
        });

        for (const sec of pageSeed.sections) {
          await db.pageSection.upsert({
            where: { key: sec.key },
            update: {},
            create: {
              pageId: page.id,
              key: sec.key,
              type: sec.type,
              title: sec.title,
              description: sec.description,
              isVisible: sec.isVisible,
              sortOrder: sec.sortOrder,
              draftData: sec.data,
              publishedData: sec.data,
              updatedBy: "SYSTEM_SEED",
            },
          });

          // Keep unedited SYSTEM_SEED sections aligned with current defaults
          await db.pageSection.updateMany({
            where: { key: sec.key, updatedBy: "SYSTEM_SEED" },
            data: {
              draftData: sec.data,
              publishedData: sec.data,
            },
          });
        }
      }
    } catch (err) {
      console.error("ensureCmsSeeded error:", err);
    } finally {
      seedPromise = null;
    }
  })();

  return seedPromise;
}

export const getPublishedSiteSettings = unstable_cache(
  async () => {
    try {
      const row = await db.siteSettings.findUnique({ where: { id: "default" } });
      if (!row) return DEFAULT_SITE_SETTINGS;
      return {
        ...DEFAULT_SITE_SETTINGS,
        ...row,
        socialLinks: (row.socialLinks as Record<string, string>) || DEFAULT_SITE_SETTINGS.socialLinks,
        announcementMessages: Array.isArray(row.announcementMessages)
          ? (row.announcementMessages as string[])
          : DEFAULT_SITE_SETTINGS.announcementMessages,
      };
    } catch {
      return DEFAULT_SITE_SETTINGS;
    }
  },
  ["cms-site-settings"],
  { revalidate: 300, tags: ["cms-settings", "settings"] }
);

export const getPublishedPage = unstable_cache(
  async (pageKey: string) => {
    const seed: CmsPageSeed | undefined = CMS_PAGE_SEEDS.find((p) => p.key === pageKey);
    try {
      const page = await db.page.findUnique({
        where: { key: pageKey },
        include: {
          sections: {
            where: { isVisible: true },
            orderBy: { sortOrder: "asc" },
          },
        },
      });

      if (!page) {
        if (!seed) return null;
        return {
          key: seed.key,
          title: seed.title,
          seoTitle: seed.seoTitle,
          seoDescription: seed.seoDescription,
          sections: seed.sections.map((s) => ({
            key: s.key,
            type: s.type,
            title: s.title,
            sortOrder: s.sortOrder,
            data: s.data,
          })),
        };
      }

      const now = new Date();
      const activeSections = page.sections
        .filter((s) => {
          const afterStart = !s.startsAt || now >= s.startsAt;
          const beforeEnd = !s.endsAt || now <= s.endsAt;
          return afterStart && beforeEnd;
        })
        .map((s) => ({
          key: s.key,
          type: s.type,
          title: s.title,
          sortOrder: s.sortOrder,
          data: (s.publishedData as Record<string, any>) || {},
        }));

      return {
        key: page.key,
        title: page.title,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        sections: activeSections,
      };
    } catch {
      if (!seed) return null;
      return {
        key: seed.key,
        title: seed.title,
        seoTitle: seed.seoTitle,
        seoDescription: seed.seoDescription,
        sections: seed.sections.map((s) => ({
          key: s.key,
          type: s.type,
          title: s.title,
          sortOrder: s.sortOrder,
          data: s.data,
        })),
      };
    }
  },
  ["cms-page"],
  { revalidate: 60, tags: ["cms-pages"] }
);

export async function getPublishedSectionData<T = Record<string, any>>(
  pageKey: string,
  sectionKey: string,
  fallback: T
): Promise<T> {
  const page = await getPublishedPage(pageKey);
  const found = page?.sections.find((s) => s.key === sectionKey);
  if (!found?.data) return fallback;
  return found.data as T;
}

