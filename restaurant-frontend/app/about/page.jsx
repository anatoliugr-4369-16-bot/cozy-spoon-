import Image from "next/image"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { TeamSection } from "@/components/about/team-section"
import { GallerySection } from "@/components/about/gallery-section"
import { ReviewSection } from "@/components/about/review-section"

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <section className="px-4 sm:px-6 lg:px-8 mb-20">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <p className="text-primary tracking-[4px] text-sm mb-2 uppercase">Our Story</p>
              <h1 className="font-serif text-3xl sm:text-4xl text-white">About Us</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="relative h-80 lg:h-[500px] rounded-xl overflow-hidden">
                <Image src="/images/about_image2.jpg" alt="Restaurant interior" fill className="object-cover" />
              </div>
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-white mb-6">
                  A Taste of <span className="text-primary">Ethiopia</span>
                </h2>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  Welcome to The Cozy Spoon, where authentic Ethiopian flavors meet international cuisine in the heart
                  of Addis Ababa. Our restaurant was founded with a simple mission: to share the rich culinary heritage
                  of Ethiopia with the world while providing a warm, welcoming atmosphere for all our guests.
                </p>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  Every dish we serve is prepared with traditional recipes passed down through generations, using only
                  the freshest ingredients sourced from local farmers and suppliers. From our signature Doro Wot to our
                  international favorites, each plate tells a story of passion, culture, and love for great food.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Whether you're joining us for a casual lunch, a special celebration, or simply to experience the magic
                  of Ethiopian coffee ceremony, we promise an unforgettable dining experience that will keep you coming
                  back for more.
                </p>
              </div>
            </div>
          </div>
        </section>

        <TeamSection />
        <GallerySection />
        <ReviewSection />
      </main>
      <Footer />
    </>
  )
}
