import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import api from "../api/clients.js";
import { useCartUI } from "../context/CartUIContext.jsx";
import { getLocalCart, updateLocalCartQty, removeFromLocalCart, buildCartData } from "../utils/localCart.js";

const stripePromise = loadStripe("pk_test_51T8NquRoazBsBuDn6LQb7C9RHimQJfuQA4Z3tCGFcDTPx7Ec91mjqME7erxVKxi8P8Bjs5ByU0lE3FQfi4GSprLQ00YAkfsK4W");

function CheckoutForm({ total, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    setError(null);
    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.origin + "/confirmation" },
      redirect: "if_required",
    });
    if (stripeError) { setError(stripeError.message); setLoading(false); }
    else onSuccess();
  };

  return (
    <form onSubmit={handlePay}>
      <div className="mb-4"><PaymentElement options={{ layout: "tabs" }} /></div>
      {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
      <button type="submit" disabled={!stripe || loading}
        className="w-full py-4 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300 disabled:opacity-60">
        {loading ? "Paiement en cours…" : `Payer ${Number(total).toFixed(2)} €`}
      </button>
      <p className="text-center text-xs text-[#b09080] mt-3">
        🧪 Test : carte <span className="font-mono font-semibold">4242 4242 4242 4242</span> · 12/26 · 123
      </p>
    </form>
  );
}

function CartRow({ it, onUpdateQty, onRemove, isLocal }) {
  const [imgError, setImgError] = useState(false);
  const imgUrl = it.produit_image ?? null;

  return (
    <div className="bg-white rounded-2xl p-4 flex gap-4 border border-[#edddd4]">
      <div className="w-20 h-24 rounded-xl overflow-hidden bg-[#f5ece5] flex-shrink-0 flex items-center justify-center">
        {imgUrl && !imgError ? (
          <img src={imgUrl} alt={it.produit_nom} onError={() => setImgError(true)} className="w-full h-full object-cover" />
        ) : <span className="text-2xl">👗</span>}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#3d2c2c] mb-1">{it.produit_nom}</p>
        {it.taille && <p className="text-xs text-[#b09080] mb-3">Taille : {it.taille}</p>}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#b09080]">Qté</span>
          <div className="flex items-center border border-[#edddd4] rounded-full overflow-hidden">
            <button onClick={() => onUpdateQty(it.id, Math.max(0, it.quantite - 1))} className="px-3 py-1 text-[#b09080] hover:text-[#3d2c2c] hover:bg-[#f5ece5] transition-colors text-sm">−</button>
            <span className="px-3 text-sm font-medium text-[#3d2c2c]">{it.quantite}</span>
            <button onClick={() => onUpdateQty(it.id, it.quantite + 1)} className="px-3 py-1 text-[#b09080] hover:text-[#3d2c2c] hover:bg-[#f5ece5] transition-colors text-sm">+</button>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-end justify-between">
        <button onClick={() => onRemove(it.id)} className="w-7 h-7 flex items-center justify-center rounded-full text-[#c8a882] hover:text-[#3d2c2c] hover:bg-[#f5ece5] transition-all text-lg">×</button>
        <div className="text-right">
          <p className="text-sm font-bold text-[#3d2c2c]">{Number(it.total_ligne).toFixed(2)} €</p>
          <p className="text-xs text-[#b09080]">{Number(it.prix_unitaire).toFixed(2)} € / pièce</p>
        </div>
      </div>
    </div>
  );
}

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [clientSecret, setClientSecret] = useState(null);
  const [paid, setPaid] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });
  const token = localStorage.getItem("token");
  const { cartData, updateCart } = useCartUI();
  const isLocal = !token;

  const loadCart = async () => {
    try {
      setLoading(true);
      if (!token) {
        // Panier localStorage
        const items = getLocalCart();
        const data = buildCartData(items);
        setCart(data);
        updateCart(data);
      } else {
        const res = await api.get("catalog/cart/");
        setCart(res.data);
        updateCart(res.data);
      }
    } catch {
      setMsg({ text: "Impossible de charger le panier.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (cartData?.items?.length > 0) {
      setCart(cartData);
      setLoading(false);
    } else {
      loadCart();
    }
  }, [token]);

  const updateQty = async (itemId, quantite) => {
    if (isLocal) {
      const data = updateLocalCartQty(itemId, quantite);
      setCart(data);
      updateCart(data);
      setClientSecret(null);
    } else {
      try {
        const res = await api.patch(`catalog/cart/items/${itemId}/`, { quantite });
        setCart(res.data); updateCart(res.data); setClientSecret(null);
      } catch { setMsg({ text: "Erreur mise à jour quantité.", type: "error" }); }
    }
  };

  const removeItem = async (itemId) => {
    if (isLocal) {
      const data = removeFromLocalCart(itemId);
      setCart(data); updateCart(data); setClientSecret(null);
    } else {
      try {
        const res = await api.delete(`catalog/cart/items/${itemId}/`);
        setCart(res.data); updateCart(res.data); setClientSecret(null);
      } catch { setMsg({ text: "Erreur suppression.", type: "error" }); }
    }
  };

  const handlePaymentSuccess = async () => {
    try {
      await api.post("catalog/confirm-order/");
      updateCart({ items: [] });
    } catch (e) { console.error("Erreur confirmation commande:", e); }
    setPaid(true);
  };

  const startCheckout = async () => {
    setCheckingOut(true);
    setMsg({ text: "", type: "" });
    try {
      const res = await api.post("catalog/checkout/");
      setClientSecret(res.data.client_secret);
    } catch { setMsg({ text: "Erreur initialisation paiement.", type: "error" }); }
    finally { setCheckingOut(false); }
  };

  const items    = cart?.items || [];
  const total    = cart?.total ?? 0;
  const subtotal = cart?.subtotal ?? 0;
  const shipping = cart?.shipping ?? 0;

  if (loading) {
    return (
      <div className="bg-[#fdf8f4] min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          <div className="h-8 bg-[#edddd4] rounded-full w-48 animate-pulse mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {[1,2].map(i => (
                <div key={i} className="animate-pulse flex gap-4 bg-white rounded-2xl p-4">
                  <div className="w-20 h-24 rounded-xl bg-[#edddd4]" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-3 bg-[#edddd4] rounded-full w-2/3" />
                    <div className="h-3 bg-[#edddd4] rounded-full w-1/3" />
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-2xl p-5 h-48 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (paid) {
    return (
      <div className="bg-[#fdf8f4] min-h-screen flex flex-col items-center justify-center gap-4 text-center px-6">
        <span className="text-6xl">🎉</span>
        <h1 className="text-3xl text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>Commande confirmée !</h1>
        <p className="text-sm text-[#b09080]">Merci pour votre achat. Votre commande a bien été enregistrée.</p>
        <Link to="/products" className="mt-2 px-6 py-3 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300">
          Continuer mes achats
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#fdf8f4] min-h-screen">
      <div className="bg-white border-b border-[#edddd4]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-1.5">Récapitulatif</p>
          <h1 className="text-3xl text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>
            Mon panier{items.length > 0 && <span className="text-lg font-light text-[#b09080]"> ({items.length} article{items.length > 1 ? "s" : ""})</span>}
          </h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

        {msg.text && (
          <div className={`mb-6 px-4 py-3 rounded-full text-sm font-medium text-center ${msg.type === "success" ? "bg-[#e8c4b8]/50 text-[#3d2c2c]" : "bg-red-50 text-red-500"}`}>
            {msg.text}
          </div>
        )}

        {/* Bandeau connexion pour visiteurs */}
        {isLocal && items.length > 0 && (
          <div className="mb-6 px-5 py-4 rounded-2xl bg-[#f5ece5] border border-[#edddd4] flex items-center justify-between gap-4 flex-wrap">
            <p className="text-sm text-[#3d2c2c]">Connectez-vous pour finaliser votre commande et payer.</p>
            <Link to="/auth" className="px-5 py-2 bg-[#3d2c2c] text-[#fdf8f4] text-xs font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300 flex-shrink-0">
              Se connecter →
            </Link>
          </div>
        )}

        {items.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <span className="text-5xl">🛒</span>
            <p className="text-xl text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>Votre panier est vide</p>
            <p className="text-sm text-[#b09080]">Remplissez-le avec la nouvelle collection</p>
            <Link to="/products" className="mt-2 px-6 py-3 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300">
              Voir la collection
            </Link>
          </div>
        )}

        {items.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              {items.map(it => (
                <CartRow key={it.id} it={it} onUpdateQty={updateQty} onRemove={removeItem} isLocal={isLocal} />
              ))}
              <Link to="/products" className="inline-flex items-center gap-2 text-sm text-[#c8a882] hover:text-[#3d2c2c] transition-colors mt-2">
                ← Continuer mes achats
              </Link>
            </div>

            <div className="space-y-4">
              <div className="bg-white rounded-2xl p-6 border border-[#edddd4]">
                <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-4">Résumé</p>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between text-[#b09080]"><span>Sous-total</span><span>{Number(subtotal).toFixed(2)} €</span></div>
                  <div className="flex justify-between text-[#b09080]"><span>Livraison</span><span className="text-[#3d2c2c] font-medium">{shipping === 0 ? "Offerte" : `${shipping} €`}</span></div>
                </div>
                <div className="flex justify-between items-baseline border-t border-[#edddd4] pt-4">
                  <span className="text-sm font-medium text-[#3d2c2c]">Total</span>
                  <span className="text-2xl font-bold text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif" }}>{Number(total).toFixed(2)} €</span>
                </div>
              </div>

              {!isLocal && (
                <div className="bg-white rounded-2xl p-6 border border-[#edddd4]">
                  <p className="text-xs font-medium tracking-widests uppercase text-[#c8a882] mb-4">Paiement sécurisé</p>
                  {!clientSecret ? (
                    <button onClick={startCheckout} disabled={checkingOut}
                      className="w-full py-4 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300 disabled:opacity-60">
                      {checkingOut ? "Préparation…" : "Commander →"}
                    </button>
                  ) : (
                    <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: "stripe", variables: { colorPrimary: "#3d2c2c", colorBackground: "#ffffff", colorText: "#3d2c2c", borderRadius: "24px", fontFamily: "DM Sans, sans-serif" } } }}>
                      <CheckoutForm total={total} onSuccess={handlePaymentSuccess} />
                    </Elements>
                  )}
                  <p className="text-center text-xs text-[#c8a882]/70 mt-3 flex items-center justify-center gap-1">🔒 Paiement sécurisé par Stripe</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}