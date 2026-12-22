"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Star } from "lucide-react"
import { getAllReviews } from "@/lib/api"
import { User } from "lucide-react"

// Fallback testimonials if API fails or no reviews exist
const fallbackTestimonials = [
  {
    id: 1,
    name: "Sarah Johnson",
    image: "/images/review.jpg",
    rating: 5,
    text: "The best Ethiopian food I've ever had! The Doro Wot was absolutely divine. The atmosphere is cozy and the staff is incredibly friendly.",
  },
  {
    id: 2,
    name: "Michael Chen",
    image: "/images/review2.jpg",
    rating: 5,
    text: "A hidden gem in Addis Ababa! The coffee ceremony was an experience I'll never forget. Highly recommend the Beyaynetu platter.",
  },
  {
    id: 3,
    name: "Emily Brown",
    image: "/images/review3.jpg",
    rating: 5,
    text: "Perfect place for a family dinner. The kids loved the international options while we enjoyed authentic Ethiopian cuisine. Will definitely come back!",
  },
]

export function Testimonials() {
  const [current, setCurrent] = useState(0)
  const [testimonials, setTestimonials] = useState(fallbackTestimonials)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const reviews = await getAllReviews()
        if (reviews && reviews.length > 0) {
          // Transform API reviews to match component structure
          const transformedReviews = reviews.map((review, index) => ({
            id: review._id || index + 1,
            name: review.customerName || "Anonymous",
            image: `/images/review${(index % 3) + 1}.jpg`, // Cycle through available images
            rating: review.rating || 5,
            text: review.comment || "",
          }))
          setTestimonials(transformedReviews)
        }
      } catch (error) {
        console.error("Failed to fetch reviews:", error)
        // Keep fallback testimonials on error
      } finally {
        setLoading(false)
      }
    }

    fetchReviews()
  }, [])

  const next = () => setCurrent((prev) => (prev + 1) % testimonials.length)
  const prev = () => setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length)

  if (loading) {
    return (
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-background">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-primary tracking-[4px] text-sm mb-2 uppercase">Testimonials</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-white">What Our Guests Say</h2>
          </div>
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading testimonials...</p>
          </div>
        </div>
      </section>
    )
  }

  if (testimonials.length === 0) {
    return null
  }

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-primary tracking-[4px] text-sm mb-2 uppercase">Testimonials</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-white">What Our Guests Say</h2>
        </div>

        <div className="relative">
          <div className="bg-card rounded-xl p-8 sm:p-12 border border-border">
            <div className="flex flex-col items-center text-center">
              <div className="relative w-20 h-20 rounded-full overflow-hidden mb-4 border-2 border-primary">

            
                  <div className="w-20 h-20 rounded-full bg-zinc-900 flex items-center justify-center absolute top-0 left-0">
                    <User size={32} className="text-primary z-10" />
                  </div>
              </div>
              <div className="flex gap-1 mb-4">
                {[...Array(testimonials[current].rating)].map((_, i) => (
                  <Star key={i} className="text-primary fill-primary" size={20} />
                ))}
              </div>
              <p className="text-gray-300 text-lg italic mb-6 max-w-2xl">"{testimonials[current].text}"</p>
              <p className="text-white font-semibold">{testimonials[current].name}</p>
            </div>
          </div>

          {testimonials.length > 1 && (
            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={prev}
                className="w-12 h-12 rounded-full border border-border flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
                aria-label="Previous testimonial"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={next}
                className="w-12 h-12 rounded-full border border-border flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
                aria-label="Next testimonial"
              >
                <ChevronRight size={24} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
