import Link from "next/link";
import { Camera, Film, Mic, Headphones, Palette, ArrowRight } from "lucide-react";
import { studioCategories } from "@/data/mockData";

export default function CategorySection() {
  const getCategoryIcon = (iconName) => {
    switch (iconName) {
      case "Camera":
        return <Camera className="h-6 w-6 text-amber-500" />;
      case "Film":
        return <Film className="h-6 w-6 text-amber-500" />;
      case "Mic":
        return <Mic className="h-6 w-6 text-amber-500" />;
      case "Headphones":
        return <Headphones className="h-6 w-6 text-amber-500" />;
      case "Palette":
        return <Palette className="h-6 w-6 text-amber-500" />;
      default:
        return <Camera className="h-6 w-6 text-amber-500" />;
    }
  };

  return (
    <section className="bg-white py-20 lg:py-28 border-y border-neutral-200/80 dark:bg-neutral-950 dark:border-neutral-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-block rounded-md bg-amber-100 px-3 py-1 text-xs font-semibold tracking-wider text-amber-800 uppercase dark:bg-amber-500/20 dark:text-amber-300">
            Curated Spaces
          </div>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white sm:text-4xl">
            Browse by Studio Discipline
          </h2>
          <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400">
            Select specialized spaces tailored for photography, cinematography, audio tracking, or artisan craftsmanship.
          </p>
        </div>

        {/* 5 Categories Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {studioCategories.map((category) => (
            <Link
              key={category.id}
              href={`/studios?category=${category.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-amber-400 hover:bg-white hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800/80"
            >
              {/* Category Icon */}
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm border border-neutral-200/80 transition-transform group-hover:scale-110 group-hover:bg-amber-50 dark:border-neutral-700 dark:bg-neutral-800">
                {getCategoryIcon(category.icon)}
              </div>

              {/* Title & Count */}
              <h3 className="text-base font-bold text-neutral-900 group-hover:text-amber-600 dark:text-white">
                {category.name}
              </h3>
              <span className="mt-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                {category.count}
              </span>

              {/* Description */}
              <p className="mt-3 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                {category.description}
              </p>

              {/* Explore Arrow */}
              <div className="mt-6 flex items-center gap-1 text-xs font-semibold text-neutral-900 group-hover:text-amber-600 dark:text-neutral-200">
                <span>Explore</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
