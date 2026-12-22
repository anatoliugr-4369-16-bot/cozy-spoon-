"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { MapPin, Phone, Mail, Clock, Star } from "lucide-react"
import { submitContact, createReview } from "@/lib/api"

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setSubmitting(true)

    try {
      // If rating is provided, submit as review only
      if (rating > 0) {
        await createReview({
          customerName: formData.name,
          rating: rating,
          comment: formData.message || `Rating: ${rating} stars`,
        })
      } else {
        // Submit contact form
        await submitContact({
          name: formData.name,
          email: formData.email,
          message: formData.subject ? `${formData.subject}: ${formData.message}` : formData.message,
        })
      }

      setSubmitted(true)
      setTimeout(() => {
        setSubmitted(false)
        setFormData({ name: "", email: "", subject: "", message: "" })
        setRating(0)
      }, 3000)
    } catch (err) {
      console.error("Error submitting contact form:", err)
      setError(err.message || "Failed to send message. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Header />
      <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-primary tracking-[4px] text-sm mb-2 uppercase">Get in Touch</p>
            <h1 className="font-serif text-3xl sm:text-4xl text-white">Contact Us</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div>
              <div className="bg-card rounded-xl p-8 border border-border mb-8">
                <h2 className="text-white text-xl font-semibold mb-6">Contact Information</h2>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <MapPin className="text-primary" size={24} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium mb-1">Address</h3>
                      <p className="text-muted-foreground">Bole Atlas, Addis Ababa, Ethiopia</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Phone className="text-primary" size={24} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium mb-1">Phone</h3>
                      <p className="text-muted-foreground">+251 953055438</p>
                      <p className="text-muted-foreground">+251 956627609</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Mail className="text-primary" size={24} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium mb-1">Email</h3>
                      <p className="text-muted-foreground">toliana39@gmail.com</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Clock className="text-primary" size={24} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium mb-1">Opening Hours</h3>
                      <p className="text-muted-foreground">Mon - Fri: 8:00 AM - 10:00 PM</p>
                      <p className="text-muted-foreground">Sat - Sun: 9:00 AM - 11:00 PM</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Map */}
              <div className="bg-card rounded-xl overflow-hidden border border-border h-64">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.5694891647387!2d38.78567931478485!3d9.010784493534866!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b85cef5ab402d%3A0x8467b6b037a24d49!2sBole%2C%20Addis%20Ababa%2C%20Ethiopia!5e0!3m2!1sen!2sus!4v1635789012345!5m2!1sen!2sus"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  title="Restaurant Location"
                />
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-card rounded-xl p-8 border border-border">
              <h2 className="text-white text-xl font-semibold mb-6">Send us a Message</h2>

              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Mail className="text-green-500" size={32} />
                  </div>
                  <h3 className="text-white text-lg font-semibold mb-2">
                    {rating > 0 ? "Review Submitted!" : "Message Sent!"}
                  </h3>
                  <p className="text-muted-foreground">
                    {rating > 0 
                      ? "Thank you for your review. It helps us improve!" 
                      : "Thank you for contacting us. We'll get back to you soon."
                    }
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <div className="bg-red-900/20 border border-red-800 text-red-400 px-4 py-3 rounded-lg">
                      <p className="text-sm">{error}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-muted-foreground text-sm">Name</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your name"
                        className="w-full bg-background border border-border rounded-md py-3 px-4 text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-muted-foreground text-sm">Email</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="Your email"
                        className="w-full bg-background border border-border rounded-md py-3 px-4 text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-muted-foreground text-sm">Subject</label>
                    <input
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="Subject"
                      className="w-full bg-background border border-border rounded-md py-3 px-4 text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-muted-foreground text-sm">Message</label>
                    <textarea
                      rows={5}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Your message..."
                      className="w-full bg-background border border-border rounded-md py-3 px-4 text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none mt-1 resize-none"
                    />
                  </div>

                  <div>
                    <label className="text-muted-foreground text-sm mb-2 block">Rate Your Experience</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star
                            size={28}
                            className={`${
                              star <= (hoverRating || rating) ? "text-primary fill-primary" : "text-muted-foreground"
                            } transition-colors`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-primary text-primary-foreground py-4 rounded-md font-bold text-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? "Sending..." : "Send Message"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
