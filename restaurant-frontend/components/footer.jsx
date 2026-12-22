import Link from "next/link"
import { Facebook, Twitter, Instagram, Linkedin } from "lucide-react"

export function Footer() {
  return (
    <footer className="w-full bg-card py-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          <div className="text-center">
            <h2 className="text-primary text-xl font-semibold mb-4">Location</h2>
            <p className="text-muted-foreground">Addis Ababa,</p>
            <p className="text-muted-foreground">Bole Atlas</p>
          </div>

          <div className="text-center">
            <h2 className="text-primary text-xl font-semibold mb-4">Quick Link</h2>
            <div className="flex flex-col gap-2">
              <Link href="/" className="text-muted-foreground hover:text-primary transition-colors">
                Home
              </Link>
              <Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">
                About
              </Link>
              <Link href="/menu" className="text-muted-foreground hover:text-primary transition-colors">
                Menu
              </Link>
              <Link href="/about#gallery" className="text-muted-foreground hover:text-primary transition-colors">
                Gallery
              </Link>
              <Link href="/order" className="text-muted-foreground hover:text-primary transition-colors">
                Order
              </Link>
            </div>
          </div>

          <div className="text-center">
            <h2 className="text-primary text-xl font-semibold mb-4">Contact</h2>
            <p className="text-muted-foreground">+251 953055438</p>
            <p className="text-muted-foreground">+251 956627609</p>
            <p className="text-muted-foreground">toliana39@gmail.com</p>
          </div>

          <div className="text-center">
            <h2 className="text-primary text-xl font-semibold mb-4">Our Service</h2>
            <p className="text-muted-foreground">Fast Delivery</p>
            <p className="text-muted-foreground">Easy Payments</p>
            <p className="text-muted-foreground">24 x 7 Service</p>
          </div>

          <div className="text-center">
            <h2 className="text-primary text-xl font-semibold mb-4">Follow Us</h2>
            <div className="flex justify-center gap-4">
              <a href="https://facebook.com" className="text-muted-foreground hover:text-primary transition-colors">
                <Facebook size={20} />
              </a>
              <a href="https://twitter.com" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitter size={20} />
              </a>
              <a href="https://instagram.com" className="text-muted-foreground hover:text-primary transition-colors">
                <Instagram size={20} />
              </a>
              <a href="https://linkedin.com" className="text-muted-foreground hover:text-primary transition-colors">
                <Linkedin size={20} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6 text-center">
          <p className="text-muted-foreground">
            © 2025 <span className="text-primary ml-1">The Cozy Spoon.</span> All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
