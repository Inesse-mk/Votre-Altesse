import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/clients.js";

/*
  ADMIN PANEL — Votre Altesse
  Palette : crème #fdf8f4 | beige #c8a882 | blush #e8c4b8 | brun #3d2c2c
  Sections : Dashboard · Produits · Catégories · Commandes · Utilisateurs
*/

const TABS = ["Dashboard", "Produits", "Catégories", "Commandes", "Utilisateurs", "Avis & Retours"];

// ── Helpers ──
function Badge({ label, color = "beige" }) {
  const colors = {
    beige:  "bg-[#f5ece5] text-[#c8a882]",
    blush:  "bg-[#e8c4b8]/40 text-[#3d2c2c]",
    green:  "bg-green-50 text-green-700",
    red:    "bg-red-50 text-red-500",
    dark:   "bg-[#3d2c2c] text-[#fdf8f4]",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${colors[color]}`}>
      {label}
    </span>
  );
}

function StatCard({ icon, label, value, sub }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-[#edddd4] flex items-start gap-4">
      <span className="text-2xl">{icon}</span>
      <div>
        <p className="text-xs text-[#b09080] mb-0.5">{label}</p>
        <p className="text-2xl font-bold text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif" }}>{value}</p>
        {sub && <p className="text-xs text-[#c8a882] mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ── Modal produit ──
function ProductModal({ product, categories, onClose, onSave }) {
  const isEdit = !!product?.id;
  const [form, setForm] = useState({
    nom: product?.nom || "",
    description: product?.description || "",
    prix: product?.prix || "",
    categorie_id: product?.categorie?.id || "",
    actif: product?.actif ?? true,
    tailles: product?.variantes?.map(v => v.taille).join(", ") || "",
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("nom", form.nom);
      fd.append("description", form.description);
      fd.append("prix", form.prix);
      if (form.categorie_id) fd.append("categorie_id", form.categorie_id);
      fd.append("actif", form.actif);
      if (image) fd.append("image", image);
      // tailles
      const tailles = form.tailles.split(",").map(t => t.trim()).filter(Boolean);
      tailles.forEach(t => fd.append("tailles", t));

      if (isEdit) {
        await api.put(`catalog/admin/products/${product.id}/`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        await api.post("catalog/admin/products/", fd, { headers: { "Content-Type": "multipart/form-data" } });
      }
      onSave();
    } catch (e) {
      setError("Erreur lors de la sauvegarde.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#3d2c2c]/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdf8f4] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#edddd4] flex items-center justify-between">
          <h3 className="text-lg text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>
            {isEdit ? "Modifier le produit" : "Nouveau produit"}
          </h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full text-[#b09080] hover:bg-[#f5ece5] text-xl">×</button>
        </div>
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          {[["Nom du produit", "nom", "text"], ["Prix (€)", "prix", "number"], ["Description", "description", "textarea"]].map(([label, key, type]) => (
            <div key={key}>
              <label className="text-xs font-medium text-[#b09080] uppercase tracking-wide block mb-1.5">{label}</label>
              {type === "textarea" ? (
                <textarea rows={3} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-[#edddd4] bg-white text-sm text-[#3d2c2c] focus:outline-none focus:border-[#c8a882] resize-none" />
              ) : (
                <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full px-4 py-3 rounded-full border border-[#edddd4] bg-white text-sm text-[#3d2c2c] focus:outline-none focus:border-[#c8a882]" />
              )}
            </div>
          ))}

          <div>
            <label className="text-xs font-medium text-[#b09080] uppercase tracking-wide block mb-1.5">Catégorie</label>
            <select value={form.categorie_id} onChange={e => setForm(f => ({ ...f, categorie_id: e.target.value }))}
              className="w-full px-4 py-3 rounded-full border border-[#edddd4] bg-white text-sm text-[#3d2c2c] focus:outline-none focus:border-[#c8a882]">
              <option value="">— Aucune —</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-[#b09080] uppercase tracking-wide block mb-1.5">Tailles disponibles (séparées par des virgules)</label>
            <input placeholder="S, M, L, XL" value={form.tailles} onChange={e => setForm(f => ({ ...f, tailles: e.target.value }))}
              className="w-full px-4 py-3 rounded-full border border-[#edddd4] bg-white text-sm text-[#3d2c2c] focus:outline-none focus:border-[#c8a882]" />
            <p className="text-xs text-[#b09080] mt-1">Ex : S, M, L, XL ou 36, 38, 40, 42</p>
          </div>

          <div>
            <label className="text-xs font-medium text-[#b09080] uppercase tracking-wide block mb-1.5">Image</label>
            <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])}
              className="w-full text-sm text-[#b09080] file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#f5ece5] file:text-[#3d2c2c] file:text-xs file:font-medium" />
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => setForm(f => ({ ...f, actif: !f.actif }))}
              className={`w-10 h-6 rounded-full transition-all duration-200 ${form.actif ? "bg-[#c8a882]" : "bg-[#edddd4]"} relative`}>
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${form.actif ? "left-5" : "left-1"}`} />
            </button>
            <span className="text-sm text-[#3d2c2c]">{form.actif ? "Produit actif" : "Produit inactif"}</span>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-[#edddd4] flex gap-3 justify-end">
          <button onClick={onClose} className="px-5 py-2.5 rounded-full border border-[#edddd4] text-sm text-[#b09080] hover:border-[#c8a882]">Annuler</button>
          <button onClick={handleSubmit} disabled={loading}
            className="px-5 py-2.5 rounded-full bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium hover:bg-[#c8a882] transition-all disabled:opacity-60">
            {loading ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════
// PAGE PRINCIPALE
// ══════════════════════════════════════
export default function AdminPanel() {
  const navigate = useNavigate();
  const [tab, setTab]           = useState("Dashboard");
  const [stats, setStats]       = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders]     = useState([]);
  const [users, setUsers]       = useState([]);
  const [avis, setAvis]         = useState([]);
  const [loading, setLoading]   = useState(false);
  const [modal, setModal]       = useState(null); // null | "new" | product
  const [catInput, setCatInput] = useState("");
  const token = localStorage.getItem("token");

  // Vérifie accès
  useEffect(() => {
    if (!token) { navigate("/auth"); return; }
    loadTab(tab);
  }, [tab]);

  const loadTab = async (t) => {
    setLoading(true);
    try {
      if (t === "Dashboard") {
        const r = await api.get("catalog/admin/dashboard/");
        setStats(r.data);
      } else if (t === "Produits") {
        const [rp, rc] = await Promise.all([api.get("catalog/admin/products/"), api.get("catalog/categories/")]);
        setProducts(rp.data);
        setCategories(rc.data);
      } else if (t === "Catégories") {
        const r = await api.get("catalog/admin/categories/");
        setCategories(r.data);
      } else if (t === "Commandes") {
        const r = await api.get("catalog/admin/orders/");
        setOrders(r.data);
      } else if (t === "Utilisateurs") {
        const r = await api.get("catalog/admin/users/");
        setUsers(r.data);
      } else if (t === "Avis & Retours") {
        const r = await api.get("catalog/admin/avis/");
        setAvis(r.data);
      }
    } catch (e) {
      if (e?.response?.status === 403) navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm("Supprimer ce produit ?")) return;
    await api.delete(`catalog/admin/products/${id}/`);
    setProducts(p => p.filter(x => x.id !== id));
  };

  const addCategory = async () => {
    if (!catInput.trim()) return;
    const r = await api.post("catalog/admin/categories/", { nom: catInput.trim() });
    setCategories(c => [...c, r.data]);
    setCatInput("");
  };

  const deleteCategory = async (id) => {
    if (!confirm("Supprimer cette catégorie ?")) return;
    await api.delete(`catalog/admin/categories/${id}/`);
    setCategories(c => c.filter(x => x.id !== id));
  };

  const updateOrderStatus = async (id, statut) => {
    await api.patch(`catalog/admin/orders/${id}/`, { statut });
    setOrders(o => o.map(x => x.id === id ? { ...x, statut } : x));
  };

  const toggleUserActive = async (id, is_active) => {
    await api.patch(`catalog/admin/users/${id}/`, { is_active: !is_active });
    setUsers(u => u.map(x => x.id === id ? { ...x, is_active: !is_active } : x));
  };

  const STATUTS = ["EN_ATTENTE", "CONFIRMEE", "EXPEDIEE", "LIVREE", "ANNULEE"];

  const deleteAvis = async (id) => {
    if (!confirm("Supprimer cet avis ?")) return;
    await api.delete(`catalog/admin/avis/${id}/`);
    setAvis(a => a.filter(x => x.id !== id));
  };

  return (
    <div className="bg-[#fdf8f4] min-h-screen">

      {/* Header */}
      <div className="bg-[#3d2c2c] text-[#fdf8f4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#c8a882] tracking-widest uppercase mb-0.5">Interface</p>
            <h1 className="text-xl font-semibold" style={{ fontFamily: "'Cormorant', serif" }}>
              Administration — Votre Altesse
            </h1>
          </div>
          <button onClick={() => navigate("/")} className="text-xs text-[#c8a882] hover:text-white transition-colors">
            ← Retour au site
          </button>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 border-t border-white/10">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-medium transition-all border-b-2 ${
                tab === t ? "border-[#c8a882] text-[#c8a882]" : "border-transparent text-white/50 hover:text-white"
              }`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-[#c8a882] border-t-transparent animate-spin" />
          </div>
        )}

        {/* ── DASHBOARD ── */}
        {!loading && tab === "Dashboard" && stats && (
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-6">Vue d'ensemble</p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard icon="👗" label="Produits" value={stats.produits} />
              <StatCard icon="🏷️" label="Catégories" value={stats.categories} />
              <StatCard icon="📦" label="Commandes" value={stats.commandes} />
              <StatCard icon="👤" label="Utilisateurs" value={stats.utilisateurs} />
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#edddd4]">
              <p className="text-xs text-[#b09080] mb-1">Revenus totaux</p>
              <p className="text-4xl font-bold text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif" }}>
                {Number(stats.revenus).toFixed(2)} €
              </p>
            </div>
          </div>
        )}

        {/* ── PRODUITS ── */}
        {!loading && tab === "Produits" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882]">
                {products.length} produit{products.length !== 1 ? "s" : ""}
              </p>
              <button onClick={() => setModal("new")}
                className="px-5 py-2.5 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all">
                + Nouveau produit
              </button>
            </div>

            <div className="space-y-3">
              {products.map(p => (
                <div key={p.id} className="bg-white rounded-2xl p-4 border border-[#edddd4] flex items-center gap-4">
                  <div className="w-14 h-16 rounded-xl overflow-hidden bg-[#f5ece5] flex-shrink-0 flex items-center justify-center">
                    {p.image ? <img src={p.image} alt={p.nom} className="w-full h-full object-cover" onError={e => e.target.style.display='none'} /> : <span className="text-xl">👗</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#3d2c2c] mb-0.5">{p.nom}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-[#b09080]">{p.categorie?.nom ?? "—"}</span>
                      <span className="text-xs font-bold text-[#3d2c2c]">{p.prix} €</span>
                      {p.variantes?.map(v => <Badge key={v.id} label={v.taille} />)}
                      <Badge label={p.actif ? "Actif" : "Inactif"} color={p.actif ? "green" : "red"} />
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => setModal(p)}
                      className="px-3 py-1.5 rounded-full border border-[#edddd4] text-xs text-[#b09080] hover:border-[#c8a882] hover:text-[#3d2c2c] transition-all">
                      Modifier
                    </button>
                    <button onClick={() => deleteProduct(p.id)}
                      className="px-3 py-1.5 rounded-full border border-red-100 text-xs text-red-400 hover:bg-red-50 transition-all">
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── CATÉGORIES ── */}
        {!loading && tab === "Catégories" && (
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-6">Catégories</p>
            <div className="bg-white rounded-2xl p-5 border border-[#edddd4] mb-6">
              <p className="text-sm font-medium text-[#3d2c2c] mb-3">Ajouter une catégorie</p>
              <div className="flex gap-3">
                <input value={catInput} onChange={e => setCatInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addCategory()}
                  placeholder="Nom de la catégorie"
                  className="flex-1 px-4 py-2.5 rounded-full border border-[#edddd4] text-sm text-[#3d2c2c] focus:outline-none focus:border-[#c8a882]" />
                <button onClick={addCategory}
                  className="px-5 py-2.5 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all">
                  Ajouter
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {categories.map(c => (
                <div key={c.id} className="bg-white rounded-xl px-5 py-3 border border-[#edddd4] flex items-center justify-between">
                  <span className="text-sm font-medium text-[#3d2c2c]">{c.nom}</span>
                  <button onClick={() => deleteCategory(c.id)}
                    className="text-xs text-red-400 hover:text-red-600 transition-colors">Supprimer</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── COMMANDES ── */}
        {!loading && tab === "Commandes" && (
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-6">
              {orders.length} commande{orders.length !== 1 ? "s" : ""}
            </p>
            {orders.length === 0 ? (
              <div className="text-center py-16 text-[#b09080]">Aucune commande pour le moment.</div>
            ) : (
              <div className="space-y-3">
                {orders.map(o => (
                  <div key={o.id} className="bg-white rounded-2xl p-4 border border-[#edddd4] flex items-center gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#3d2c2c]">Commande #{o.id}</p>
                      <p className="text-xs text-[#b09080]">{o.user} · {o.email}</p>
                      <p className="text-xs text-[#b09080]">{new Date(o.created_at).toLocaleDateString("fr-FR")}</p>
                    </div>
                    <p className="text-sm font-bold text-[#3d2c2c]">{Number(o.total).toFixed(2)} €</p>
                    <select value={o.statut} onChange={e => updateOrderStatus(o.id, e.target.value)}
                      className="px-3 py-1.5 rounded-full border border-[#edddd4] text-xs text-[#3d2c2c] focus:outline-none focus:border-[#c8a882] bg-white">
                      {STATUTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── UTILISATEURS ── */}
        {!loading && tab === "Utilisateurs" && (
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-6">
              {users.length} utilisateur{users.length !== 1 ? "s" : ""}
            </p>
            <div className="space-y-3">
              {users.map(u => (
                <div key={u.id} className="bg-white rounded-2xl p-4 border border-[#edddd4] flex items-center gap-4">
                  <div className="w-9 h-9 rounded-full bg-[#f5ece5] flex items-center justify-center text-[#c8a882] font-semibold text-sm flex-shrink-0">
                    {u.username[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#3d2c2c]">{u.username}</p>
                    <p className="text-xs text-[#b09080]">{u.email || "—"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {u.is_staff && <Badge label="Staff" color="dark" />}
                    <Badge label={u.is_active ? "Actif" : "Inactif"} color={u.is_active ? "green" : "red"} />
                    <button onClick={() => toggleUserActive(u.id, u.is_active)}
                      className="text-xs text-[#b09080] hover:text-[#3d2c2c] px-3 py-1.5 rounded-full border border-[#edddd4] hover:border-[#c8a882] transition-all">
                      {u.is_active ? "Désactiver" : "Activer"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── AVIS & RETOURS ── */}
        {!loading && tab === "Avis & Retours" && (
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-6">
              {avis.length} avis & retour{avis.length !== 1 ? "s" : ""}
            </p>
            {avis.length === 0 ? (
              <div className="text-center py-16 text-[#b09080]">Aucun avis pour le moment.</div>
            ) : (
              <div className="space-y-3">
                {avis.map(a => (
                  <div key={a.id} className="bg-white rounded-2xl p-5 border border-[#edddd4]">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <p className="text-sm font-semibold text-[#3d2c2c]">{a.nom_produit}</p>
                        <p className="text-xs text-[#b09080]">{a.user} · {new Date(a.created_at).toLocaleDateString("fr-FR")}</p>
                        {a.numero_commande && <p className="text-xs text-[#b09080]">Commande #{a.numero_commande}</p>}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge label={a.type_probleme} color="beige" />
                        <span className="text-sm font-bold text-[#c8a882]">{"★".repeat(a.note)}{"☆".repeat(5 - a.note)}</span>
                        <button onClick={() => deleteAvis(a.id)}
                          className="px-3 py-1.5 rounded-full border border-red-100 text-xs text-red-400 hover:bg-red-50 transition-all">
                          Supprimer
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[#a08070] leading-relaxed">{a.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal produit */}
      {modal && (
        <ProductModal
          product={modal === "new" ? null : modal}
          categories={categories}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); loadTab("Produits"); }}
        />
      )}
    </div>
  );
}