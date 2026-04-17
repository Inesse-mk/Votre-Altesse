import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import api from "../api/clients.js";
import CartDrawer from "./CartDrawer.jsx";
import { useCartUI } from "../context/CartUIContext.jsx";
import { FiShoppingBag, FiUser, FiLogOut, FiMenu, FiX } from "react-icons/fi";

export default function navbar() {
  const navigate = useNavigate();
  const { openCart, openDrawer, closeDrawer, cartData, updateCart } = useCartUI();
  const [loadingCart, setLoad] = useState(false);
  const [mobileOpen, setMobile] = useState(false);
  const token = localStorage.getItem("token");
  const isStaff = localStorage.getItem("is_staff") === "true";

  const loadCart = async () => {
    if (!token) return;
    setLoad(true);
    try {
      const r = await api.get("catalog/cart/");
      updateCart(r.data);
    } catch {
      updateCart({ items: [] });
    } finally {
      setLoad(false);
    }
  };

  const openCartDrawer = async () => {
    await loadCart();
    openDrawer();
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("is_staff");
    updateCart({ items: [] });
    navigate("/auth");
  };

  const items = cartData?.items || [];
  const qty = items.reduce((s, it) => s + Number(it.quantite ?? 0), 0);

  const linkCls = ({ isActive }) =>
    `text-sm font-medium tracking-wide transition-colors duration-300 ${
      isActive ? "text-[#3d2c2c]" : "text-[#b09080] hover:text-[#3d2c2c]"
    }`;

  return (
    <>
      <div className="bg-[#e8c4b8] text-[#3d2c2c] text-center py-2 text-xs tracking-widest font-medium">
        ✦&nbsp; Offre de lancement — Livraison offerte pour nos premiers clients
      </div>

      <header className="sticky top-0 z-50 bg-[#fdf8f4] border-b border-[#edddd4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <span className="w-8 h-8 rounded-full border-2 border-[#c8a882] flex items-center justify-center text-sm text-[#c8a882] font-semibold group-hover:bg-[#c8a882] group-hover:text-white transition-all duration-300">
              ♕
            </span>
            <span className="font-semibold text-[#3d2c2c] text-base tracking-tight" style={{ fontFamily: "'Cormorant', serif" }}>
              Votre <span className="font-light text-[#c8a882] italic">Altesse</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <NavLink to="/" end className={linkCls}>Accueil</NavLink>
            <NavLink to="/products" className={linkCls}>Collection</NavLink>
            <NavLink to="/about" className={linkCls}>Notre Histoire</NavLink>
            <NavLink to="/avis" className={linkCls}>Avis & Retours</NavLink>
          </nav>

          <div className="flex items-center gap-1">
            <button
              onClick={openCartDrawer}
              className="relative w-10 h-10 flex items-center justify-center text-[#b09080] hover:text-[#3d2c2c] hover:bg-[#f5ece5] rounded-full transition-all duration-300"
            >
              <FiShoppingBag size={18} />
              {qty > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-[#e8c4b8] text-[#3d2c2c] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
                  {qty}
                </span>
              )}
            </button>

            <div className="hidden md:block ml-1">
              {!token ? (
                <button
                  onClick={() => navigate("/auth")}
                  className="flex items-center gap-1.5 text-sm font-medium px-5 py-2 rounded-full bg-[#3d2c2c] text-[#fdf8f4] hover:bg-[#c8a882] transition-all duration-300"
                >
                  <FiUser size={13} /> Connexion
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  {isStaff && (
                    <button onClick={() => navigate("/admin-panel")}
                      className="flex items-center gap-1.5 text-xs font-medium px-4 py-2 rounded-full bg-[#f5ece5] text-[#c8a882] hover:bg-[#c8a882] hover:text-white transition-all duration-300">
                      ⚙️ Admin
                    </button>
                  )}
                  <button onClick={logout} className="flex items-center gap-1.5 text-sm text-[#b09080] hover:text-[#3d2c2c] transition-colors duration-300">
                    <FiLogOut size={13} /> Déconnexion
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setMobile(v => !v)}
              className="md:hidden w-10 h-10 flex items-center justify-center text-[#b09080] hover:text-[#3d2c2c] transition-colors duration-300"
            >
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>

{mobileOpen && (
  <div className="md:hidden border-t border-[#edddd4] bg-[#fdf8f4] px-6 py-6 flex flex-col gap-5">
    <NavLink to="/" end className={linkCls} onClick={() => setMobile(false)}>Accueil</NavLink>
    <NavLink to="/products" className={linkCls} onClick={() => setMobile(false)}>Collection</NavLink>
    <NavLink to="/about" className={linkCls} onClick={() => setMobile(false)}>Notre Histoire</NavLink>
    <NavLink to="/avis" className={linkCls} onClick={() => setMobile(false)}>Avis & Retours</NavLink>
    <hr className="border-[#edddd4]" />
    {!token ? (
      <button onClick={() => { navigate("/auth"); setMobile(false); }} className="flex items-center gap-2 text-sm font-medium text-[#3d2c2c] w-fit">
        <FiUser size={14} /> Connexion
      </button>
    ) : (
      <div className="flex flex-col gap-4">
        {isStaff && (
          <button onClick={() => { navigate("/admin-panel"); setMobile(false); }}
            className="flex items-center gap-2 text-sm font-medium text-[#c8a882] w-fit">
            ⚙️ Admin
          </button>
        )}
        <button onClick={logout} className="flex items-center gap-2 text-sm text-[#b09080] w-fit">
          <FiLogOut size={14} /> Déconnexion
        </button>
      </div>
    )}
  </div>
)}
      </header>

      <CartDrawer open={openCart} onClose={closeDrawer} cart={cartData} loading={loadingCart} />
    </>
  );
}