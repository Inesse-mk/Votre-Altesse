import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../api/clients.js";
import { getImageUrl } from "../utils/imageUtils.js";

/*
  HERO SECTION — Votre Altesse
  Palette : crème #fdf8f4 | beige #c8a882 | blush #e8c4b8 | brun #3d2c2c
*/

const FALLBACK_SLIDES = [
  { url: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=1200&q=85", alt: "Robe élégante", loading:"eager"},
  { url: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=1200&q=85", alt: "Robe de cérémonie" },
  { url: "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=1200&q=85", alt: "Robe de soirée" },
  { url: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=1200&q=85", alt: "Robe chic" },
];

export default function HeroSection() {
  const [slides, setSlides]   = useState([]);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused]   = useState(false);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const res   = await api.get("catalog/products/");
        const data  = res.data?.results ?? res.data;
        const items = Array.isArray(data) ? data : [];

        const withImages = items
          .filter(p => p.image)
          .slice(0, 5)
          .map(p => ({
            url: getImageUrl(p.image),
            alt: p.nom ?? "Robe",
          }));

        setSlides(withImages.length >= 1 ? withImages : FALLBACK_SLIDES);
      } catch {
        setSlides(FALLBACK_SLIDES);
      }
    };
    fetchSlides();
  }, []);

  const next = useCallback(() => setCurrent(p => (p + 1) % slides.length), [slides.length]);
  const prev = () => setCurrent(p => (p - 1 + slides.length) % slides.length);

  useEffect(() => {
    if (paused || slides.length === 0) return;
    const id = setInterval(next, 5000);
    return () => clearInterval(id);
  }, [paused, next, slides.length]);

  return (
    <section className="bg-[#fdf8f4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-20">
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">

          {/* ── Texte ── */}
          <div className="order-2 md:order-1">
            <span className="inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase text-[#c8a882] bg-[#f5ece5] px-4 py-1.5 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e8c4b8] animate-pulse" />
              Nouvelle collection — Printemps 2025
            </span>

            <h1
              className="text-4xl sm:text-5xl leading-tight mb-5 text-[#3d2c2c]"
              style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}
            >
              L'élégance,<br />
              <span className="italic font-light text-[#c8a882]">à votre portée</span>
            </h1>

            <p className="text-[#a08070] text-base leading-relaxed mb-8 max-w-sm">
              Des robes conçues pour sublimer chaque silhouette. Matières soignées,
              coupes intemporelles — pour toutes les occasions.
            </p>

            <div className="flex flex-wrap gap-3 mb-10">
              <Link to="/products" className="px-6 py-3 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300">
                Explorer la collection
              </Link>
              <Link to="/about" className="px-6 py-3 border border-[#edddd4] text-[#3d2c2c] text-sm font-medium rounded-full hover:border-[#c8a882] hover:bg-[#f5ece5] transition-all duration-300">
                Notre histoire
              </Link>
            </div>

            <div className="flex gap-8 pt-6 border-t border-[#edddd4]">
              <div>
                <p className="text-2xl font-bold text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif" }}>250+</p>
                <p className="text-xs text-[#b09080] font-medium mt-0.5">Modèles exclusifs</p>
              </div>
              <div className="w-px bg-[#edddd4]" />
              <div>
                <p className="text-2xl font-bold text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif" }}>1 an</p>
                <p className="text-xs text-[#b09080] font-medium mt-0.5">de savoir-faire</p>
              </div>
              <div className="w-px bg-[#edddd4]" />
              <div>
                <p className="text-2xl font-bold text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif" }}>4.9 ★</p>
                <p className="text-xs text-[#b09080] font-medium mt-0.5">Note clients</p>
              </div>
            </div>
          </div>

          {/* ── Carousel ── */}
          <div
            className="order-1 md:order-2 relative rounded-3xl overflow-hidden shadow-lg bg-[#f5ece5]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="relative h-72 sm:h-96 md:h-[500px]">
              {slides.length === 0 && (
                <div className="absolute inset-0 bg-[#edddd4] animate-pulse flex items-center justify-center">
                  <span className="text-5xl opacity-20">👗</span>
                </div>
              )}

              {slides.map((s, i) => (
                <img
                  key={i}
                  src={s.url}
                  alt={s.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                    i === current ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}

              <div className="absolute inset-0 bg-gradient-to-t from-[#3d2c2c]/25 to-transparent" />

              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-2 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#e8c4b8]" />
                <span className="text-xs font-medium text-[#3d2c2c]">Nouveauté</span>
              </div>

              {slides.length > 1 && (
                <>
                  <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/85 backdrop-blur-sm rounded-full flex items-center justify-center text-[#3d2c2c] hover:bg-white hover:scale-105 transition-all duration-300 shadow-sm">←</button>
                  <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/85 backdrop-blur-sm rounded-full flex items-center justify-center text-[#3d2c2c] hover:bg-white hover:scale-105 transition-all duration-300 shadow-sm">→</button>
                </>
              )}
            </div>

            {slides.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrent(i)}
                    className={`rounded-full transition-all duration-300 ${
                      i === current ? "w-6 h-2 bg-white" : "w-2 h-2 bg-white/50 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}