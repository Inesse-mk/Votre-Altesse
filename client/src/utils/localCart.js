// Utilitaire panier localStorage pour visiteurs non connectés

const KEY = "votre_altesse_cart";

export function getLocalCart() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch { return []; }
}

export function addToLocalCart(produit, variante) {
  const items = getLocalCart();
  const existing = items.find(i => i.variante_id === variante.id);
  if (existing) {
    existing.quantite += 1;
  } else {
    items.push({
      id: Date.now(), // id temporaire
      variante_id: variante.id,
      taille: variante.taille,
      produit_nom: produit.nom,
      produit_image: produit.image ? `http://127.0.0.1:8000${produit.image.startsWith('/') ? '' : '/'}${produit.image}` : null,
      prix_unitaire: parseFloat(produit.prix),
      quantite: 1,
      total_ligne: parseFloat(produit.prix),
    });
  }
  // Recalcule total_ligne
  items.forEach(i => { i.total_ligne = i.prix_unitaire * i.quantite; });
  localStorage.setItem(KEY, JSON.stringify(items));
  return buildCartData(items);
}

export function updateLocalCartQty(itemId, quantite) {
  let items = getLocalCart();
  if (quantite <= 0) {
    items = items.filter(i => i.id !== itemId);
  } else {
    const item = items.find(i => i.id === itemId);
    if (item) { item.quantite = quantite; item.total_ligne = item.prix_unitaire * quantite; }
  }
  localStorage.setItem(KEY, JSON.stringify(items));
  return buildCartData(items);
}

export function removeFromLocalCart(itemId) {
  const items = getLocalCart().filter(i => i.id !== itemId);
  localStorage.setItem(KEY, JSON.stringify(items));
  return buildCartData(items);
}

export function clearLocalCart() {
  localStorage.removeItem(KEY);
}

export function buildCartData(items) {
  const subtotal = items.reduce((s, i) => s + i.total_ligne, 0);
  return { items, subtotal: round(subtotal), shipping: 0, total: round(subtotal) };
}

function round(n) { return Math.round(n * 100) / 100; }