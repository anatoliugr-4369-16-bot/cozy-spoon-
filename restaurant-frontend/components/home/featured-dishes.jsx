import Image from "next/image";
import Link from "next/link";
import { getMenu } from "@/lib/api";

async function getFeaturedDishes() {
  try {
    const data = await getMenu();
    return Array.isArray(data) ? data.slice(0, 6) : [];
  } catch (error) {
    console.error("Failed to fetch featured dishes:", error);
    return [];
  }
}



export default async function FeaturedDishes() {

  const featured = await getFeaturedDishes();

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-primary tracking-[4px] text-sm mb-2 uppercase">
            Discover
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-white">
            Our Popular Dishes
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {featured.map((dish) => (
            <div
              key={dish._id}
              className="bg-card rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all duration-300 group"
            >
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={dish.image || "/placeholder.svg?height=300&width=400"}
                  alt={dish.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <h3 className="text-white text-xl font-semibold mb-2">
                  {dish.name}
                </h3>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                  {dish.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold text-lg">
                    {dish.price} ETB
                  </span>
                  <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
                    {dish.category}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            href="/menu"
            className="inline-block border border-primary text-primary px-8 py-3 rounded font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            View Full Menu
          </Link>
        </div>
      </div>
    </section>
  );
}
