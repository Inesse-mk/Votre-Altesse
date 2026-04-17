import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/clients.js";
import { useCartUI } from "../context/CartUIContext.jsx";
import { getImageUrl } from "../utils/imageUtils.js";
import { addToLocalCart } from "../utils/localCart.js";

function DetailSkeleton() {
  return (
    <div className="animate-pulse grid grid-cols-1 md:grid-cols-2 gap-10 mt-8">
      <div className="rounded-3xl bg-[#edddd4] aspect-[3/4]" />
      <div className="space-y-4 pt-4">
        <div className="h-4 bg-[#edddd4] rounded-full w-1/3" />
        <div className="h-8 bg-[#edddd4] rounded-full w-2/3" />
        <div className="h-6 bg-[#edddd4] rounded-full w-1/4" />
        <div className="h-20 bg-[#edddd4] rounded-2xl w-full mt-4" />
        <div className="h-12 bg-[#edddd4] rounded-full w-full mt-6" />
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { openDrawer, updateCart } = useCartUI();

  const [product, setProduct]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [variantId, setVariantId] = useState(null);
  const [imgError, setImgError]   = useState(false);
  const [msg, setMsg]             = useState({ text: "", type: "" });
  const [adding, setAdding]       = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.get(`catalog/products/${id}/`);
        setProduct(res.data);
        if (res.data?.variantes?.length) setVariantId(res.data.variantes[0].id);
      } catch {
        try {
          const res = await api.get("catalog/products/");
          const data = res.data?.results ?? res.data;
          const found = Array.isArray(data) ? data.find(p => String(p.id) === String(id)) : null;
          setProduct(found ?? null);
          if (found?.variantes?.length) setVariantId(found.variantes[0].id);
        } catch {
          setMsg({ text: "Erreur lors du chargement du produit.", type: "error" });
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const addToCart = async () => {
    setMsg({ text: "", type: "" });
    if (!variantId) { setMsg({ text: "Choisis une taille.", type: "error" }); return; }

    const token = localStorage.getItem("token");
    const selectedVariant = product.variantes.find(v => v.id === variantId);

    try {
      setAdding(true);

      if (!token) {
        // ── Panier localStorage pour visiteurs ──
        const cartData = addToLocalCart(product, selectedVariant);
        updateCart(cartData);
        setMsg({ text: "Ajouté au panier ✓", type: "success" });
        openDrawer();
        setTimeout(() => setMsg({ text: "", type: "" }), 3000);
      } else {
        // ── Panier Django pour connectés ──
        await api.post("catalog/cart/items/", { variante_id: variantId, quantite: 1 });
        const cartRes = await api.get("catalog/cart/");
        updateCart(cartRes.data);
        setMsg({ text: "Ajouté au panier ✓", type: "success" });
        openDrawer();
        setTimeout(() => setMsg({ text: "", type: "" }), 3000);
      }
    } catch (err) {
      setMsg({ text: "Impossible d'ajouter au panier.", type: "error" });
    } finally {
      setAdding(false);
    }
  };

  const imgUrl = getImageUrl(product?.image);

  if (loading) {
    return (
      <div className="bg-[#fdf8f4] min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          <div className="h-4 bg-[#edddd4] rounded-full w-32 animate-pulse mb-8" />
          <DetailSkeleton />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-[#fdf8f4] min-h-screen flex flex-col items-center justify-center gap-4 text-center px-6">
        <span className="text-5xl">🔍</span>
        <p className="text-xl text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>
          Produit introuvable
        </p>
        <Link to="/products" className="px-6 py-3 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300">
          ← Retour à la collection
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#fdf8f4] min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

        <nav className="flex items-center gap-2 text-xs text-[#b09080] mb-8">
          <Link to="/" className="hover:text-[#3d2c2c] transition-colors">Accueil</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-[#3d2c2c] transition-colors">Collection</Link>
          <span>/</span>
          <span className="text-[#3d2c2c] font-medium">{product.nom}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">

          <div className="relative rounded-3xl overflow-hidden bg-[#f5ece5] aspect-[3/4] shadow-sm">
            {imgUrl && !imgError ? (
              <img src={imgUrl} alt={product.nom} onError={() => setImgError(true)} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                <span className="text-6xl">👗</span>
                <p className="text-sm text-[#c8a882]">{product.nom}</p>
              </div>
            )}
            {product.categorie?.nom && (
              <span className="absolute top-4 left-4 bg-white/90 text-[#3d2c2c] text-[10px] font-semibold tracking-wide uppercase px-3 py-1.5 rounded-full shadow-sm">
                {product.categorie.nom}
              </span>
            )}
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-2">
              {product.categorie?.nom ?? "Robe"}
            </p>
            <h1 className="text-3xl sm:text-4xl text-[#3d2c2c] mb-3 leading-tight" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>
              {product.nom}
            </h1>
            <p className="text-2xl font-bold text-[#3d2c2c] mb-6" style={{ fontFamily: "'Cormorant', serif" }}>
              {product.prix} €
            </p>

            {product.description && (
              <p className="text-sm text-[#a08070] leading-relaxed mb-8 border-t border-[#edddd4] pt-6">
                {product.description}
              </p>
            )}

            {product.variantes?.length > 0 ? (
              <div className="mb-6">
                <p className="text-xs font-medium tracking-widest uppercase text-[#b09080] mb-3">Choisir une taille</p>
                <div className="flex flex-wrap gap-2">
                  {product.variantes.map(v => (
                    <button key={v.id} onClick={() => setVariantId(v.id)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
                        variantId === v.id
                          ? "bg-[#3d2c2c] text-[#fdf8f4] border-[#3d2c2c]"
                          : "bg-white text-[#b09080] border-[#edddd4] hover:border-[#c8a882] hover:text-[#3d2c2c]"
                      }`}>
                      {v.taille}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#b09080] mb-6">Aucune taille disponible pour ce produit.</p>
            )}

            {msg.text && (
              <div className={`mb-4 px-4 py-3 rounded-full text-sm font-medium text-center ${
                msg.type === "success" ? "bg-[#e8c4b8]/50 text-[#3d2c2c]" : "bg-red-50 text-red-600"
              }`}>
                {msg.text}
              </div>
            )}

            <button onClick={addToCart} disabled={adding || !product.variantes?.length}
              className="w-full py-4 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed mb-3">
              {adding ? "Ajout en cours…" : "Ajouter au panier"}
            </button>

            <Link to="/cart"
              className="w-full py-4 border border-[#edddd4] text-[#3d2c2c] text-sm font-medium rounded-full text-center hover:border-[#c8a882] hover:bg-[#f5ece5] transition-all duration-300">
              Voir mon panier
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}