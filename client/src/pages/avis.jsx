import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/clients.js";

const TYPES = [
  { value: "taille",    label: "Problème de taille" },
  { value: "qualite",   label: "Problème de qualité" },
  { value: "livraison", label: "Problème de livraison" },
  { value: "autre",     label: "Autre" },
];

export default function Avis() {
  const token = localStorage.getItem("token");

  const [produits, setProduits] = useState([]);
  const [form, setForm] = useState({
    nom_produit:     "",
    numero_commande: "",
    type_probleme:   "qualite",
    description:     "",
    note:            5,
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState("");

  useEffect(() => {
    // Charge la liste des produits pour le menu déroulant
    api.get("catalog/products/").then(res => {
      const data = res.data?.results ?? res.data;
      setProduits(Array.isArray(data) ? data : []);
    }).catch(() => {});
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.nom_produit || !form.description) {
      setError("Merci de remplir tous les champs obligatoires.");
      return;
    }
    try {
      setLoading(true);
      await api.post("catalog/avis/", form);
      setSuccess(true);
    } catch {
      setError("Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="bg-[#fdf8f4] min-h-screen flex flex-col items-center justify-center gap-4 text-center px-6">
        <span className="text-5xl">🔒</span>
        <h1 className="text-2xl text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>
          Connectez-vous pour soumettre un avis
        </h1>
        <Link to="/auth" className="px-6 py-3 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300">
          Se connecter
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="bg-[#fdf8f4] min-h-screen flex flex-col items-center justify-center gap-4 text-center px-6">
        <span className="text-2xl">🌸</span>
        <h1 className="text-3xl text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>
          Avis envoyé !
        </h1>
        <p className="text-sm text-[#b09080] max-w-sm">
          Merci pour votre retour. Nous en tiendrons compte pour améliorer la qualité de nos produits.
        </p>
        <Link to="/products" className="mt-2 px-6 py-3 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300">
          Retour à la boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#fdf8f4] min-h-screen">

      {/* En-tête */}
      <div className="bg-white border-b border-[#edddd4]">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
          <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-2">Votre avis compte</p>
          <h1 className="text-3xl text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>
            Avis & Retours
          </h1>
          <p className="text-sm text-[#b09080] mt-2">
            Aidez-nous à améliorer la qualité de nos produits en partageant votre expérience.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-[#edddd4] p-8 space-y-6">

          {error && (
            <div className="px-4 py-3 rounded-full bg-red-50 text-red-500 text-sm text-center">{error}</div>
          )}

          {/* Nom du produit — menu déroulant */}
          <div>
            <label className="block text-xs font-medium text-[#b09080] uppercase tracking-widest mb-2">
              Produit concerné <span className="text-red-400">*</span>
            </label>
            <select value={form.nom_produit} onChange={e => set("nom_produit", e.target.value)}
              className="w-full px-5 py-3.5 rounded-full border border-[#edddd4] bg-[#fdf8f4] text-sm text-[#3d2c2c] outline-none focus:border-[#c8a882] transition-colors duration-200 appearance-none cursor-pointer">
              <option value="">— Choisir un produit —</option>
              {produits.map(p => (
                <option key={p.id} value={p.nom}>{p.nom}</option>
              ))}
            </select>
          </div>

          {/* Numéro de commande */}
          <div>
            <label className="block text-xs font-medium text-[#b09080] uppercase tracking-widest mb-2">
              Numéro de commande <span className="text-[#c8a882]/50 text-[10px] normal-case">(optionnel)</span>
            </label>
            <input type="text" value={form.numero_commande} onChange={e => set("numero_commande", e.target.value)}
              placeholder="ex : 1042"
              className="w-full px-5 py-3.5 rounded-full border border-[#edddd4] bg-[#fdf8f4] text-sm text-[#3d2c2c] placeholder-[#d4b8aa] outline-none focus:border-[#c8a882] transition-colors duration-200" />
          </div>

          {/* Type de problème */}
          <div>
            <label className="block text-xs font-medium text-[#b09080] uppercase tracking-widest mb-2">
              Type de problème <span className="text-red-400">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {TYPES.map(t => (
                <button key={t.value} type="button" onClick={() => set("type_probleme", t.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                    form.type_probleme === t.value
                      ? "bg-[#3d2c2c] text-[#fdf8f4] border-[#3d2c2c]"
                      : "border-[#edddd4] text-[#b09080] hover:border-[#c8a882] hover:text-[#3d2c2c]"
                  }`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Note sur 5 */}
          <div>
            <label className="block text-xs font-medium text-[#b09080] uppercase tracking-widest mb-2">
              Note sur 5 <span className="text-red-400">*</span>
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} type="button" onClick={() => set("note", n)}
                  className={`w-11 h-11 rounded-full border text-sm font-semibold transition-all duration-200 ${
                    form.note === n
                      ? "bg-[#c8a882] text-white border-[#c8a882]"
                      : "border-[#edddd4] text-[#b09080] hover:border-[#c8a882]"
                  }`}>
                  {n}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#c8a882]/60 mt-2">1 = Très insatisfait · 5 = Très satisfait</p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-[#b09080] uppercase tracking-widest mb-2">
              Description <span className="text-red-400">*</span>
            </label>
            <textarea value={form.description} onChange={e => set("description", e.target.value)}
              placeholder="Décrivez votre problème en détail..."
              rows={5}
              className="w-full px-5 py-4 rounded-2xl border border-[#edddd4] bg-[#fdf8f4] text-sm text-[#3d2c2c] placeholder-[#d4b8aa] outline-none focus:border-[#c8a882] transition-colors duration-200 resize-none" />
          </div>

          <button type="submit" disabled={loading}
            className="w-full py-4 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300 disabled:opacity-60">
            {loading ? "Envoi en cours…" : "Envoyer mon avis"}
          </button>

        </form>

        <p className="text-center text-sm text-[#b09080] mt-6">
          <Link to="/products"
            className="inline-flex items-center gap-2 text-sm text-[#c8a882] hover:text-[#3d2c2c] transition-colors font-medium">
            <span className="w-7 h-7 rounded-full border border-[#c8a882] flex items-center justify-center text-xs">←</span>
            Retour à la boutique
          </Link>
        </p>
      </div>
    </div>
  );
}