import { Utensils, Clock, Award, Heart } from "lucide-react"

const features = [
  {
    icon: Utensils,
    title: "Authentic Recipes",
    description: "Traditional Ethiopian recipes passed down through generations, prepared with love and care.",
  },
  {
    icon: Clock,
    title: "Fast Delivery",
    description: "Quick and reliable delivery service to bring hot, fresh food right to your doorstep.",
  },
  {
    icon: Award,
    title: "Quality Ingredients",
    description: "We use only the freshest, highest-quality ingredients sourced from local suppliers.",
  },
  {
    icon: Heart,
    title: "Made with Love",
    description: "Every dish is prepared with passion and dedication to give you the best dining experience.",
  },
]

export function WhyChooseUs() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-primary tracking-[4px] text-sm mb-2 uppercase">Why Us</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-white">Why Choose Us</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="text-center p-6 rounded-xl bg-background border border-border hover:border-primary/50 transition-colors"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <feature.icon className="text-primary" size={32} />
              </div>
              <h3 className="text-white text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
