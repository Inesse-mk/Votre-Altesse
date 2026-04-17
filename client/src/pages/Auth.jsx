import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/clients.js";
import { getLocalCart, clearLocalCart } from "../utils/localCart.js";

export default function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [regUsername, setRegUsername]     = useState("");
  const [regEmail, setRegEmail]           = useState("");
  const [regPassword, setRegPassword]     = useState("");
  const [regPassword2, setRegPassword2]   = useState("");
  const [regTelephone, setRegTelephone]   = useState("");
  const [regAdresse, setRegAdresse]       = useState("");
  const [regVille, setRegVille]           = useState("");
  const [regCodePostal, setRegCodePostal] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [msg, setMsg]         = useState({ text: "", type: "" });

  const login = async (e) => {
    e.preventDefault();
    setMsg({ text: "", type: "" });
    if (!username || !password) { setMsg({ text: "Merci de remplir tous les champs.", type: "error" }); return; }
    try {
      setLoading(true);
      const res = await api.post("auth/login/", { username, password });
      const token = res.data?.token || res.data?.key || res.data?.auth_token;
      if (!token) { setMsg({ text: "Connexion OK mais token introuvable.", type: "error" }); return; }
      localStorage.setItem("token", token);
      try {
        const meRes = await api.get("auth/me/");
        localStorage.setItem("is_staff", meRes.data.is_staff ? "true" : "false");
      } catch { localStorage.setItem("is_staff", "false"); }
      // Fusionne le panier localStorage avec le panier Django
      try {
        const localItems = getLocalCart();
        for (const item of localItems) {
          await api.post("catalog/cart/items/", { variante_id: item.variante_id, quantite: item.quantite });
        }
        if (localItems.length > 0) clearLocalCart();
      } catch {}
      navigate("/products");
    } catch { setMsg({ text: "Identifiants invalides. Réessayez.", type: "error" }); }
    finally { setLoading(false); }
  };

  const register = async (e) => {
    e.preventDefault();
    setMsg({ text: "", type: "" });
    if (!regUsername || !regEmail || !regPassword || !regPassword2) {
      setMsg({ text: "Merci de remplir tous les champs obligatoires.", type: "error" }); return;
    }
    if (regPassword !== regPassword2) {
      setMsg({ text: "Les mots de passe ne correspondent pas.", type: "error" }); return;
    }
    try {
      setLoading(true);
      await api.post("auth/register/", { username: regUsername, email: regEmail, password: regPassword });
      const res = await api.post("auth/login/", { username: regUsername, password: regPassword });
      const token = res.data?.token || res.data?.key || res.data?.auth_token;
      localStorage.setItem("token", token);
      localStorage.setItem("is_staff", "false");
      // Sauvegarde du profil
      try {
        await api.patch("auth/me/", {
          telephone:   regTelephone,
          adresse:     regAdresse,
          ville:       regVille,
          code_postal: regCodePostal,
        });
      } catch {}
      navigate("/products");
    } catch (err) {
      const data = err.response?.data;
      if (data?.username) setMsg({ text: "Ce nom d'utilisateur est déjà pris.", type: "error" });
      else if (data?.email) setMsg({ text: "Cet email est déjà utilisé.", type: "error" });
      else setMsg({ text: "Erreur lors de l'inscription. Réessayez.", type: "error" });
    } finally { setLoading(false); }
  };

  const switchMode = (m) => { setMode(m); setMsg({ text: "", type: "" }); };

  const inputCls = "w-full px-5 py-3.5 rounded-full border border-[#edddd4] bg-white text-sm text-[#3d2c2c] placeholder-[#d4b8aa] outline-none focus:border-[#c8a882] transition-colors duration-200";
  const labelCls = "block text-xs font-medium text-[#b09080] uppercase tracking-widest mb-2";

  return (
    <div className="min-h-screen bg-[#fdf8f4] flex">

      {/* ── Panneau gauche — crème foncé ── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-12 relative overflow-hidden"
           style={{ backgroundColor: "#f5ece5" }}>
        <svg className="absolute right-0 top-0 h-full" style={{ width: "80px" }}
          viewBox="0 0 80 800" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M80,0 C40,100 0,150 20,250 C40,350 80,400 60,500 C40,600 0,650 20,750 C35,820 80,800 80,800 Z" fill="#fdf8f4" />
        </svg>
        <div className="absolute top-[-40px] left-[-40px] w-56 h-56 rounded-full bg-white/30" />
        <div className="absolute bottom-[-30px] right-[60px] w-40 h-40 rounded-full bg-[#c8a882]/20" />

        <Link to="/" className="flex items-center gap-3 mb-16 relative z-10">
          <span className="w-10 h-10 rounded-full border-2 border-[#3d2c2c]/40 flex items-center justify-center text-[#3d2c2c] font-semibold hover:bg-[#3d2c2c] hover:text-white hover:border-[#3d2c2c] transition-all duration-300">♕</span>
          <span className="text-xl font-semibold text-[#3d2c2c] tracking-tight" style={{ fontFamily: "'Cormorant', serif" }}>
            Votre <span className="font-light italic text-[#3d2c2c]/70">Altesse</span>
          </span>
        </Link>

        <div className="text-center max-w-xs relative z-10">
          <p className="text-4xl text-[#3d2c2c] leading-snug mb-4" style={{ fontFamily: "'Cormorant', serif", fontWeight: 400 }}>
            Des robes pensées<br /><span className="italic">pour vous</span>
          </p>
          <p className="text-sm text-[#3d2c2c]/60 leading-relaxed">
            Découvrez notre collection exclusive de robes pour toutes les occasions.
          </p>
        </div>

        <div className="flex gap-2 mt-14 relative z-10">
          <span className="w-1.5 h-1.5 rounded-full bg-[#3d2c2c]/50" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#3d2c2c]/25" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#3d2c2c]/25" />
        </div>
      </div>

      {/* ── Panneau droit ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 overflow-y-auto">

        {/* Logo mobile */}
        <Link to="/" className="flex items-center gap-2 mb-10 lg:hidden">
          <span className="w-8 h-8 rounded-full border-2 border-[#c8a882] flex items-center justify-center text-sm text-[#c8a882]">♕</span>
          <span className="font-semibold text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif" }}>
            Votre <span className="font-light italic text-[#c8a882]">Altesse</span>
          </span>
        </Link>

        <div className="w-full max-w-sm">

          {/* Tabs */}
          <div className="flex rounded-full border border-[#edddd4] bg-white p-1 mb-8">
            <button onClick={() => switchMode("login")}
              className={`flex-1 py-2.5 text-sm font-medium rounded-full transition-all duration-300 ${mode === "login" ? "bg-[#3d2c2c] text-[#fdf8f4]" : "text-[#b09080] hover:text-[#3d2c2c]"}`}>
              Connexion
            </button>
            <button onClick={() => switchMode("register")}
              className={`flex-1 py-2.5 text-sm font-medium rounded-full transition-all duration-300 ${mode === "register" ? "bg-[#3d2c2c] text-[#fdf8f4]" : "text-[#b09080] hover:text-[#3d2c2c]"}`}>
              Créer un compte
            </button>
          </div>

          {/* Titre */}
          <div className="mb-6">
            <p className="text-xs font-medium tracking-widest uppercase text-[#c8a882] mb-2">
              {mode === "login" ? "Bienvenue" : "Rejoignez-nous"}
            </p>
            <h1 className="text-3xl text-[#3d2c2c]" style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}>
              {mode === "login" ? "Connexion" : "Inscription"}
            </h1>
            <p className="text-sm text-[#b09080] mt-1">
              {mode === "login" ? "Accédez à votre espace personnel" : "Créez votre compte Votre Altesse"}
            </p>
          </div>

          {/* Message */}
          {msg.text && (
            <div className={`mb-5 px-4 py-3 rounded-full text-sm font-medium text-center ${
              msg.type === "success" ? "bg-[#e8c4b8]/50 text-[#3d2c2c]" : "bg-red-50 text-red-500"
            }`}>{msg.text}</div>
          )}

          {/* ── FORMULAIRE LOGIN ── */}
          {mode === "login" && (
            <form onSubmit={login} className="space-y-4">
              <div>
                <label className={labelCls}>Nom d'utilisateur</label>
                <input type="text" value={username} onChange={e => setUsername(e.target.value)}
                  placeholder="ex : aymen" autoComplete="username" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Mot de passe</label>
                <div className="relative">
                  <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••" autoComplete="current-password"
                    className={inputCls + " pr-12"} />
                  <button type="button" onClick={() => setShowPassword(v => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#c8a882] hover:text-[#3d2c2c] transition-colors text-xs font-medium">
                    {showPassword ? "Cacher" : "Voir"}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-4 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300 disabled:opacity-60 mt-2">
                {loading ? "Connexion en cours…" : "Se connecter"}
              </button>
            </form>
          )}

          {/* ── FORMULAIRE INSCRIPTION ── */}
          {mode === "register" && (
            <form onSubmit={register} className="space-y-4">

              {/* Infos compte */}
              <p className="text-xs font-semibold text-[#c8a882] uppercase tracking-widest">Informations du compte</p>
              <div>
                <label className={labelCls}>Nom d'utilisateur <span className="text-red-400">*</span></label>
                <input type="text" value={regUsername} onChange={e => setRegUsername(e.target.value)}
                  placeholder="ex : aymen" autoComplete="username" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Adresse e-mail <span className="text-red-400">*</span></label>
                <input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)}
                  placeholder="ex : aymen@email.com" autoComplete="email" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Mot de passe <span className="text-red-400">*</span></label>
                <div className="relative">
                  <input type={showRegPassword ? "text" : "password"} value={regPassword} onChange={e => setRegPassword(e.target.value)}
                    placeholder="••••••••" autoComplete="new-password"
                    className={inputCls + " pr-12"} />
                  <button type="button" onClick={() => setShowRegPassword(v => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#c8a882] hover:text-[#3d2c2c] transition-colors text-xs font-medium">
                    {showRegPassword ? "Cacher" : "Voir"}
                  </button>
                </div>
              </div>
              <div>
                <label className={labelCls}>Confirmer le mot de passe <span className="text-red-400">*</span></label>
                <input type="password" value={regPassword2} onChange={e => setRegPassword2(e.target.value)}
                  placeholder="••••••••" autoComplete="new-password" className={inputCls} />
              </div>

              {/* Séparateur */}
              <div className="flex items-center gap-3 py-1">
                <div className="flex-1 h-px bg-[#edddd4]" />
                <span className="text-xs font-semibold text-[#c8a882] uppercase tracking-widest">Livraison</span>
                <div className="flex-1 h-px bg-[#edddd4]" />
              </div>

              {/* Infos livraison */}
              <div>
                <label className={labelCls}>Téléphone <span className="text-[#c8a882]/50 text-[10px] normal-case">(optionnel)</span></label>
                <input type="tel" value={regTelephone} onChange={e => setRegTelephone(e.target.value)}
                  placeholder="ex : 06 12 34 56 78" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Adresse <span className="text-[#c8a882]/50 text-[10px] normal-case">(optionnel)</span></label>
                <input type="text" value={regAdresse} onChange={e => setRegAdresse(e.target.value)}
                  placeholder="ex : 12 rue de la Paix" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Ville</label>
                  <input type="text" value={regVille} onChange={e => setRegVille(e.target.value)}
                    placeholder="ex : Paris" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Code postal</label>
                  <input type="text" value={regCodePostal} onChange={e => setRegCodePostal(e.target.value)}
                    placeholder="ex : 75001" className={inputCls} />
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full py-4 bg-[#3d2c2c] text-[#fdf8f4] text-sm font-medium rounded-full hover:bg-[#c8a882] transition-all duration-300 disabled:opacity-60 mt-2">
                {loading ? "Inscription en cours…" : "Créer mon compte"}
              </button>
            </form>
          )}

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-[#edddd4]" />
            <span className="text-xs text-[#c8a882]">✦</span>
            <div className="flex-1 h-px bg-[#edddd4]" />
          </div>

          <p className="text-center text-sm text-[#b09080]">
            <Link to="/" className="text-[#c8a882] font-medium hover:text-[#3d2c2c] transition-colors">
              ← Retour à la boutique
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}