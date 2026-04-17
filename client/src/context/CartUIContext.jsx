import { createContext, useContext, useState } from "react";

const CartUIContext = createContext(null);

export function CartUIProvider({ children }) {
  const [openCart, setOpenCart] = useState(false);
  const [cartData, setCartData] = useState({ items: [] });

  const openDrawer = () => setOpenCart(true);
  const closeDrawer = () => setOpenCart(false);
  const updateCart = (data) => setCartData(data);

  return (
    <CartUIContext.Provider value={{ openCart, openDrawer, closeDrawer, cartData, updateCart }}>
      {children}
    </CartUIContext.Provider>
  );
}

export function useCartUI() {
  const ctx = useContext(CartUIContext);
  if (!ctx) throw new Error("useCartUI must be used inside CartUIProvider");
  return ctx;
}