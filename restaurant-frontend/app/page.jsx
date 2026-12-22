import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { HeroSection } from "@/components/home/hero-section";
import FeaturedDishes from "@/components/home/featured-dishes";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { Testimonials } from "@/components/home/testimonials";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <FeaturedDishes />
        <WhyChooseUs />
        <Testimonials />
      </main>
      <Footer />
    </>
  );
}
