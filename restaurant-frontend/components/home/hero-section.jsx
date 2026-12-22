import Link from "next/link";

export function HeroSection() {
  return (
    <section
      className="relative min-h-screen flex items-center justify-center bg-cover bg-right bg-no-repeat"
      style={{ backgroundImage: "url('/images/bg1.jpg')" }}
    >
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6">
        <div className="pt-20" />

        <div className="text-center mt-12 px-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 items-end mb-8">
            <div />
            <div className="text-white">
              <div className="flex justify-center gap-12 items-center">
                <div className="flex flex-col items-center">
                  <Link
                    href="/menu"
                    className="font-serif text-5xl md:text-6xl lg:text-7xl tracking-wide text-white hover:text-amber-300 cursor-pointer"
                  >
                    EAT
                  </Link>
                  <hr className="w-24 border-t border-white/50 mt-4" />
                </div>

                <div className="flex flex-col items-center">
                  <Link
                    href="/menu"
                    className="font-serif text-5xl md:text-6xl lg:text-7xl tracking-wide text-white hover:text-amber-300 cursor-pointer"
                  >
                    DRINK
                  </Link>
                  <hr className="w-24 border-t border-white/50 mt-4" />
                </div>

                <div className="flex flex-col items-center">
                  <Link
                    href="/about"
                    className="font-serif text-5xl md:text-6xl lg:text-7xl tracking-wide text-white hover:text-amber-300 cursor-pointer"
                  >
                    VISIT
                  </Link>
                  <hr className="w-24 border-t border-white/50 mt-4" />
                </div>
              </div>
            </div>
            <div />
          </div>

          <h2 className="text-white font-serif text-2xl md:text-3xl lg:text-4xl mb-4">
            Welcome to THE COZY SPOON
          </h2>
          <p className="text-gray-300 max-w-2xl mx-auto mb-8">
            Seasonal food, hand-crafted drinks, and a warm atmosphere. Browse
            our menu or order online.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link
              href="/menu"
              className="bg-amber-400 text-black px-6 py-2 rounded font-semibold shadow-sm hover:brightness-95 transition"
            >
              See Menu
            </Link>
            <Link
              href="/order"
              className="border border-white text-white px-6 py-2 rounded font-semibold hover:bg-white hover:text-black transition"
            >
              Order Online
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
