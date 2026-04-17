import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/clients.js";
import { getImageUrl } from "../utils/imageUtils.js";

/*
  COLLECTION — Votre Altesse
  Le choix de taille/couleur se fait sur la page détail du produit.
  Palette : crème #fdf8f4 | beige #c8a882 | blush #e8c4b8 | brun #3d2c2c
*/

function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="rounded-2xl bg-[#edddd4] aspect-[3/4] mb-3" />
      <div className="h-3 bg-[#edddd4] rounded-full w-2/3 mb-2" />
      <div className="h-3 bg-[#edddd4] rounded-full w-1/3" />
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

        {/* Image */}
        {imgUrl && !imgError ? (
          <img
            src={imgUrl}
            alt={p.nom}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <span className="text-4xl">👗</span>
            <p className="text-xs text-[#c8a882]">{p.nom}</p>
          </div>
        )}

        {/* Badge nouveau */}
        {isNew && (
          <span className="absolute top-3 left-3 bg-white/90 text-[#3d2c2c] text-[10px] font-semibold tracking-wide uppercase px-3 py-1 rounded-full shadow-sm">
            Nouveau
          </span>
        )}

        {/* Tailles disponibles au hover */}
        {p.variantes?.length > 0 && (
          <div className="absolute top-3 right-3 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {[...new Set(p.variantes.map(v => v.taille))].slice(0, 4).map(t => (
              <span key={t} className="bg-white/90 text-[#3d2c2c] text-[10px] font-medium px-2 py-0.5 rounded-full text-center shadow-sm">
                {t}
              </span>
            ))}
          </div>
        )}

        {/* CTA au hover */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <div className="w-full bg-[#3d2c2c]/90 backdrop-blur-sm text-[#fdf8f4] text-xs font-medium py-2.5 rounded-full text-center">
            Choisir ma taille →
          </div>
        </div>
      </div>

      {/* Infos */}
      <p className="text-sm font-semibold text-[#3d2c2c] mb-0.5">{p.nom}</p>
      <p className="text-xs text-[#b09080] mb-1">{p.categorie?.nom ?? "—"}</p>
      <p className="text-sm font-bold text-[#3d2c2c]">{p.prix} €</p>
    </Link>
  );
}

export default function Products() {
  const [searchParams] = useSearchParams();
  const [products, setProducts]                 = useState([]);
  const [categories, setCategories]             = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("categorie") ? Number(searchParams.get("categorie")) : null
  );
  const [loading, setLoading]                   = useState(true);
  const [error, setError]                       = useState(null);

 useEffect(() => {
    const params = new URLSearchParams(location.search);
    const catParam = params.get("categorie");
    if (catParam) setSelectedCategory(Number(catParam));
    else setSelectedCategory(null);
  }, [location.search]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [prodRes, catRes] = await Promise.all([
          api.get("catalog/products/"),
          api.get("catalog/categories/"),
        ]);
        setProducts(prodRes.data?.results ?? prodRes.data);
        setCategories(catRes.data?.results ?? catRes.data);
        // Lit le paramètre ?categorie=ID depuis l'URL
        const params = new URLSearchParams(location.search);
        const catParam = params.get("categorie");
        if (catParam) setSelectedCategory(Number(catParam));
      } catch {
        setError("Erreur lors du chargement.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    if (!selectedCategory) return products;
    return products.filter(p =>
      typeof p.categorie === "number"
        ? p.categorie === selectedCategory
        : p.categorie?.id === selectedCategory
    );
  }, [products, selectedCategory]);

  return (
    <div className="bg-[#fdf8f4] min-h-screen">

      {/* En-tête */}
      <div className="bg-white border-b border-[#edddd4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-1.5">Découvrir</p>
          <h1
            className="text-3xl sm:text-4xl text-[#3d2c2c]"
            style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}
          >
            Notre Collection
          </h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

        {error && (
          <p className="mb-6 text-sm text-red-500 text-center">{error}</p>
        )}

        {/* Filtres catégories */}
        {categories.length > 0 && (
          <div className="flex gap-2 mb-8 flex-wrap">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                selectedCategory === null
                  ? "bg-[#3d2c2c] text-[#fdf8f4]"
                  : "bg-white border border-[#edddd4] text-[#b09080] hover:border-[#c8a882] hover:text-[#3d2c2c]"
              }`}
            >
              Toutes
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  selectedCategory === cat.id
                    ? "bg-[#3d2c2c] text-[#fdf8f4]"
                    : "bg-white border border-[#edddd4] text-[#b09080] hover:border-[#c8a882] hover:text-[#3d2c2c]"
                }`}
              >
                {cat.nom}
              </button>
            ))}
          </div>
        )}

        {/* Compteur */}
        {!loading && (
          <p className="text-xs text-[#b09080] mb-6">
            {filteredProducts.length} produit{filteredProducts.length !== 1 ? "s" : ""}
            {selectedCategory ? " dans cette catégorie" : " au total"}
          </p>
        )}

        {/* Grille */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)
            : filteredProducts.length > 0
              ? filteredProducts.map(p => <ProductCard key={p.id} p={p} />)
              : !error && (
                <div className="col-span-4 text-center py-20">
                  <span className="text-4xl block mb-3">🔍</span>
                  <p className="text-[#b09080] text-sm">Aucun produit dans cette catégorie.</p>
                </div>
              )
          }
        </div>
      </div>
    </div>
  );
}