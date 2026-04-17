import { useState } from "react";
import { Link } from "react-router-dom";

/*
  CART DRAWER — Votre Altesse
  Utilise produit_image (URL absolue) renvoyée par le backend
  Palette : crème #fdf8f4 | beige #c8a882 | blush #e8c4b8 | brun #3d2c2c
*/

export default function CartDrawer({ open, onClose, cart, loading }) {
  const items    = cart?.items || [];
  const total    = cart?.total ?? 0;
  const shipping = cart?.shipping ?? 0;

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-[#3d2c2c]/40 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-[400px] max-w-[92vw] bg-[#fdf8f4] z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* ── Header ── */}
        <div className="px-6 py-5 border-b border-[#edddd4] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-lg">🛍</span>
            <h2
              className="text-lg text-[#3d2c2c]"
              style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}
            >
              Mon panier
            </h2>
            {items.length > 0 && (
              <span className="bg-[#e8c4b8] text-[#3d2c2c] text-xs font-semibold px-2 py-0.5 rounded-full">
                {items.length}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-[#b09080] hover:text-[#3d2c2c] hover:bg-[#f5ece5] transition-all duration-200 text-xl leading-none"
          >
            ×
          </button>
        </div>

        {/* ── Contenu scrollable ── */}
        <div className="flex-1 overflow-y-auto px-6 py-4">

          {/* Chargement */}
          {loading && (
            <div className="flex flex-col gap-4 mt-2">
              {[1, 2].map(i => (
                <div key={i} className="animate-pulse flex gap-3">
                  <div className="w-16 h-20 rounded-xl bg-[#edddd4]" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-3 bg-[#edddd4] rounded-full w-3/4" />
                    <div className="h-3 bg-[#edddd4] rounded-full w-1/2" />
                    <div className="h-3 bg-[#edddd4] rounded-full w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Panier vide */}
          {!loading && items.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center py-16 gap-4">
              <span className="text-5xl">🛒</span>
              <p
                className="text-xl text-[#3d2c2c]"
                style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}
              >
                Votre panier est vide
              </p>
              <p className="text-sm text-[#b09080]">
                Remplissez-le avec la nouvelle collection
              </p>
              <Link
                to="/products"
                onClick={onClose}
                className="mt-2 px-6 py-3 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300"
              >
                Voir la collection
              </Link>
            </div>
          )}

          {/* Articles */}
          {!loading && items.length > 0 && (
            <div className="space-y-4">
              {items.map((it) => (
                <CartItem key={it.id} it={it} />
              ))}
            </div>
          )}
        </div>

        {/* ── Footer total + CTA ── */}
        {!loading && items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#edddd4] bg-white flex-shrink-0">
            <div className="flex justify-between text-xs text-[#b09080] mb-2">
              <span>Livraison</span>
              <span className="text-[#3d2c2c] font-medium">
                {shipping === 0 ? "Offerte" : `${Number(shipping).toFixed(2)} €`}
              </span>
            </div>
            <div className="flex justify-between items-baseline mb-5">
              <span className="text-sm text-[#3d2c2c] font-medium">Total (TVA incluse)</span>
              <span
                className="text-xl font-bold text-[#3d2c2c]"
                style={{ fontFamily: "'Cormorant', serif" }}
              >
                {Number(total).toFixed(2)} €
              </span>
            </div>
            <Link
              to="/cart"
              onClick={onClose}
              className="block w-full bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium text-center py-3.5 rounded-full hover:bg-[#c8a882] transition-all duration-300"
            >
              Voir mon panier →
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

/* ── Carte article avec image ── */
function CartItem({ it }) {
  const [imgError, setImgError] = useState(false);
  // ✅ produit_image est maintenant une URL absolue renvoyée par Django
  const imgUrl = it.produit_image ?? null;

  return (
    <div className="flex gap-3 pb-4 border-b border-[#edddd4] last:border-0">

      {/* Image produit */}
      <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#f5ece5] flex-shrink-0 flex items-center justify-center">
        {imgUrl && !imgError ? (
          <img
            src={imgUrl}
            alt={it.produit_nom}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-2xl">👗</span>
        )}
      </div>

      {/* Infos */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#3d2c2c] truncate">{it.produit_nom}</p>
        <div className="text-xs text-[#b09080] mt-1 space-y-0.5">
          {it.taille  && <p>Taille : {it.taille}</p>}
          <p>Quantité : {it.quantite}</p>
        </div>
        <p className="text-xs text-[#c8a882] mt-1.5">
          {Number(it.prix_unitaire).toFixed(2)} € / pièce
        </p>
      </div>

      {/* Total ligne */}
      <div className="text-sm font-bold text-[#3d2c2c] flex-shrink-0 pt-0.5">
        {Number(it.total_ligne).toFixed(2)} €
      </div>
    </div>
  );
}