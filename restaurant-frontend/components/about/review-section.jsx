import Image from "next/image";
import { Star } from "lucide-react";

const reviews = [
  {
    name: "Betelhem Melesse",
    image: "/images/review.jpg",
    rating: 5,
    text: "Amazing food and excellent service! The Doro Wot reminded me of my grandmother's cooking. Will definitely be back!",
  },
  {
    name: "Asanti Oluma",
    image: "/images/review2.jpg",
    rating: 5,
    text: "Best Ethiopian restaurant in Addis! The coffee ceremony was a highlight. Highly recommend the Beyaynetu platter.",
  },
  {
    name: "Yeron Girma",
    image: "/images/review3.jpg",
    rating: 5,
    text: "A wonderful dining experience from start to finish. The staff made us feel like family. Can't wait to return!",
  },
];

export function ReviewSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-primary tracking-[4px] text-sm mb-2 uppercase">
            Feedback
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-white">
            Customer Reviews
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((review, index) => (
            <div
              key={index}
              className="bg-background rounded-xl p-6 border border-border"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-primary">
                  <Image
                    src={review.image || "/placeholder.svg"}
                    alt={review.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-white font-semibold">{review.name}</h4>
                  <div className="flex gap-0.5">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="text-primary fill-primary"
                        size={14}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-muted-foreground text-sm italic">
                "{review.text}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
