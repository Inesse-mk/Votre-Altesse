import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/clients.js";
import HeroSection from "../components/HeroSection";
import { getImageUrl } from "../utils/imageUtils.js";

function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="rounded-2xl bg-[#edddd4] aspect-[3/4] mb-3" />
      <div className="h-3 bg-[#edddd4] rounded-full w-3/4 mb-2" />
      <div className="h-3 bg-[#edddd4] rounded-full w-1/2 mb-2" />
      <div className="h-3 bg-[#edddd4] rounded-full w-1/4" />
    </div>
  );
}

function ProductCard({ p }) {
  const imgUrl = getImageUrl(p.image);
  const [imgError, setImgError] = useState(false);
  const isNew = p.created_at
    ? (Date.now() - new Date(p.created_at).getTime()) < 30 * 24 * 60 * 60 * 1000
    : false;

  return (
    <Link to={`/products/${p.id}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl bg-[#f5ece5] aspect-[3/4] mb-3">
        {imgUrl && !imgError ? (
          <img src={imgUrl} alt={p.nom} loading="lazy" onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#f5ece5]">
            <span className="text-4xl">👗</span>
            <p className="text-xs text-[#c8a882] text-center px-3">{p.nom}</p>
          </div>
        )}
        {isNew && (
          <span className="absolute top-3 left-3 bg-white/90 text-[#3d2c2c] text-[10px] font-semibold tracking-wide uppercase px-3 py-1 rounded-full shadow-sm">
            Nouveau
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-[#3d2c2c]/90 text-[#fdf8f4] text-xs font-medium text-center py-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 rounded-b-2xl">
          Voir le produit →
        </div>
      </div>
      <p className="text-sm font-semibold text-[#3d2c2c] mb-0.5">{p.nom}</p>
      <p className="text-xs text-[#b09080] mb-1">{p.categorie?.nom ?? "—"}</p>
      <p className="text-sm font-bold text-[#3d2c2c]">{p.prix}€</p>
    </Link>
  );
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [email, setEmail]       = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res  = await api.get("catalog/products/");
        const data = res.data?.results ?? res.data;
        setProducts(Array.isArray(data) ? data.slice(0, 4) : []);
      } catch {
        setError("Impossible de charger les produits.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleSubscribe = () => {
    if (email.trim()) setSubscribed(true);
  };

  return (
    <div className="bg-[#fdf8f4] min-h-screen">

      <HeroSection />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8 gap-4 flex-wrap">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-1.5">Sélection</p>
              <h2 className="text-2xl sm:text-3xl text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>
                Dernières nouveautés
              </h2>
            </div>
            <Link to="/products" className="text-sm text-[#c8a882] font-medium hover:text-[#3d2c2c] transition-colors duration-300">
              Voir tout →
            </Link>
          </div>
          {error && <p className="text-sm text-[#c8a882] text-center py-10">{error}</p>}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)
              : products.length > 0
                ? products.map(p => <ProductCard key={p.id} p={p} />)
                : !error && <p className="col-span-4 text-center text-sm text-[#b09080] py-10">Aucun produit disponible.</p>
            }
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#e8c4b8]/30">
        <div className="max-w-md mx-auto px-4 sm:px-6 text-center">
          <span className="inline-block text-lg mb-3">🌸</span>
          <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-2">Newsletter</p>
          <h2 className="text-2xl text-[#3d2c2c] mb-3" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>
            Restez informée
          </h2>
          <p className="text-[#a08070] text-sm mb-7">
            Nouvelles collections et offres exclusives dans votre boîte mail.
          </p>

          {subscribed ? (
            <div className="py-4 flex flex-col items-center gap-2">
              <p className="text-sm font-semibold text-[#3d2c2c]">Merci ! Vous êtes inscrite.</p>
              <p className="text-xs text-[#b09080]">Vous recevrez nos prochaines nouveautés en avant-première.</p>
            </div>
          ) : (
            <>
              <div className="flex rounded-full overflow-hidden border border-[#e8c4b8] bg-white focus-within:border-[#c8a882] transition-colors duration-300 shadow-sm">
                <input
                  type="email"
                  placeholder="Votre adresse e-mail"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSubscribe()}
                  className="flex-1 px-5 py-3 text-sm text-[#3d2c2c] outline-none bg-transparent placeholder-[#d4b8aa]"
                />
                <button
                  onClick={handleSubscribe}
                  className="px-5 py-3 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300 flex-shrink-0 m-1"
                >
                  S'inscrire
                </button>
              </div>
              <p className="text-[#c8a882]/60 text-xs mt-3">Aucun spam. Désabonnement en un clic.</p>
            </>
          )}
        </div>
      </section>

    </div>
  );
}