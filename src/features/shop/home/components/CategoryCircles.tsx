import React from "react";
import Link from "next/link";
import Image from "next/image";

interface CategoryCirclesProps {
  categories: { id: string; name: string; slug: string; image?: string | null }[];
}

export function CategoryCircles({ categories }: CategoryCirclesProps) {
  const defaultImages: Record<string, string> = {
    men: "https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=300",
    women: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=300",
    accessories: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300",
  };

  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2">
      <div className="flex gap-4 sm:gap-6 min-w-max px-1">
        {categories.map((category) => {
          const imgSrc =
            category.image ||
            defaultImages[category.slug.toLowerCase()] ||
            "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300";

          return (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group flex flex-col items-center gap-2"
            >
              <div className="relative h-18 w-18 sm:h-20 sm:w-20 overflow-hidden rounded-full border-2 border-line group-hover:border-brand transition-all duration-300 p-0.5">
                <div className="relative h-full w-full overflow-hidden rounded-full">
                  <Image
                    src={imgSrc}
                    alt={category.name}
                    fill
                    sizes="80px"
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
              </div>
              <span className="text-xs font-medium text-ink group-hover:text-brand transition-colors text-center line-clamp-1">
                {category.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

