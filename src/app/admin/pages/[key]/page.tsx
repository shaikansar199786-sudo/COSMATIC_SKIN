import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";
import { ensureCmsSeeded } from "@/lib/cms/queries";
import { CMS_PAGE_SEEDS } from "@/features/admin/pages/defaults";
import { PageSectionsView } from "@/features/admin/pages/PageSectionsView";

export const dynamic = "force-dynamic";

export default async function AdminPageDetailRoute({
  params,
}: {
  params: { key: string };
}) {
  const guard = await requireAdmin(undefined, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) {
    redirect("/admin/login");
  }

  if (guard.user.role === "STAFF") {
    const perm = await db.pagePermission.findUnique({
      where: { userId_pageKey: { userId: guard.user.id, pageKey: params.key } },
    });
    if (!perm) {
      redirect("/admin/pages");
    }
  }

  await ensureCmsSeeded();

  const [page, products] = await Promise.all([
    db.page.findUnique({
      where: { key: params.key },
      include: {
        sections: {
          orderBy: { sortOrder: "asc" },
          include: {
            versions: {
              orderBy: { createdAt: "desc" },
              take: 20,
            },
          },
        },
      },
    }),
    db.product.findMany({
      where: { isActive: true, isSoftDeleted: false },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        images: {
          orderBy: [{ isPrimary: "desc" }, { order: "asc" }],
          take: 1,
          select: { url: true },
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!page) {
    notFound();
  }

  const seed = CMS_PAGE_SEEDS.find((s) => s.key === page.key);

  const serializedPage = {
    id: page.id,
    key: page.key,
    title: page.title,
    livePath: seed?.livePath || "/",
    sections: page.sections.map((s) => ({
      ...s,
      startsAt: s.startsAt ? s.startsAt.toISOString() : null,
      endsAt: s.endsAt ? s.endsAt.toISOString() : null,
      updatedAt: s.updatedAt.toISOString(),
      versions: s.versions.map((v) => ({
        ...v,
        createdAt: v.createdAt.toISOString(),
      })),
    })),
  };

  const serializedProducts = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    image: p.images?.[0]?.url || "",
  }));

  return <PageSectionsView initialPage={serializedPage} products={serializedProducts} />;
}

