import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/navbar.jsx";
import Footer from "./components/Footer.jsx";

import Home from "./pages/Home.jsx";
import Products from "./pages/Products.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Cart from "./pages/Cart.jsx";
import Auth from "./pages/Auth.jsx";

import AdminPanel from "./pages/AdminPanel.jsx";
import About from "./pages/About.jsx";

import Avis from "./pages/avis.jsx";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fdf8f4]">
      <Navbar />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/admin-panel" element={<AdminPanel />} />
          <Route path="/about" element={<About />} />
          <Route path="/avis" element={<Avis />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}