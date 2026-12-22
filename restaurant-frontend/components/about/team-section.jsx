"use client"

import { useState } from "react"
import Image from "next/image"

const team = [
  {
    name: "Chef Alemitu",
    role: "Head Chef",
    image: "/images/chef1.jpg",
    bio: "With over 20 years of experience, Chef Alemitu brings authentic Ethiopian flavors to every dish.",
  },
  {
    name: "Chef Daniel",
    role: "Sous Chef",
    image: "/images/chef2.jpg",
    bio: "Specializing in international cuisine, Chef Daniel creates fusion masterpieces.",
  },
  {
    name: "Chef Sara",
    role: "Pastry Chef",
    image: "/images/chef3.jpg",
    bio: "Our dessert queen who crafts sweet endings to perfect meals.",
  },
  {
    name: "Chef Yonas",
    role: "Grill Master",
    image: "/images/chef4.jpg",
    bio: "Master of the grill, creating perfectly seared meats and vegetables.",
  },
]

export function TeamSection() {
  const [hoveredIndex, setHoveredIndex] = useState(null)

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-primary tracking-[4px] text-sm mb-2 uppercase">Meet</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-white">Our Team</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {team.map((member, index) => (
            <div
              key={index}
              className="relative group cursor-pointer"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="relative h-80 rounded-xl overflow-hidden">
                <Image
                  src={member.image || "/placeholder.svg"}
                  alt={member.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div
                  className={`absolute inset-0 bg-black/70 transition-opacity duration-300 flex items-end p-6 ${
                    hoveredIndex === index ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <p className="text-white text-sm">{member.bio}</p>
                </div>
              </div>
              <div className="mt-4 text-center">
                <h3 className="text-white font-semibold text-lg">{member.name}</h3>
                <p className="text-primary text-sm">{member.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
