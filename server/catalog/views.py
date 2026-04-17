import stripe
import os
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .models import Produit, Commande, LigneCommande
from .models import Panier, LignePanier, VarianteProduit
from .serializers import PanierSerializer, ProduitSerializer
from .models import Categorie
from .serializers import CategorieSerializer

# ✅ Clé secrète Stripe
stripe.api_key = os.environ.get("STRIPE_SECRET_KEY", "")

@api_view(["GET"])
def product_list(request):
    produits = Produit.objects.filter(actif=True).order_by("-created_at")
    return Response(ProduitSerializer(produits, many=True).data)



@api_view(["GET"])
def product_detail(request, pk):
    try:
        produit = Produit.objects.get(id=pk, actif=True)
        return Response(ProduitSerializer(produit).data)
    except Produit.DoesNotExist:
        return Response({"error": "Produit introuvable"}, status=404)

def get_or_create_cart(user):
    panier, _ = Panier.objects.get_or_create(user=user)
    return panier


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def cart_detail(request):
    panier = get_or_create_cart(request.user)
    return Response(PanierSerializer(panier, context={"request": request}).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cart_add_item(request):
    panier = get_or_create_cart(request.user)
    variante_id = request.data.get("variante_id")
    quantite = int(request.data.get("quantite", 1))

    if not variante_id:
        return Response({"error": "variante_id est obligatoire"}, status=status.HTTP_400_BAD_REQUEST)
    if quantite <= 0:
        return Response({"error": "quantite doit être > 0"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        variante = VarianteProduit.objects.get(id=variante_id)
    except VarianteProduit.DoesNotExist:
        return Response({"error": "Variante introuvable"}, status=status.HTTP_404_NOT_FOUND)

    ligne, created = LignePanier.objects.get_or_create(
        panier=panier, variante=variante, defaults={"quantite": quantite}
    )
    if not created:
        ligne.quantite += quantite
        ligne.save()

    return Response(PanierSerializer(panier, context={"request": request}).data)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def cart_item_detail(request, item_id):
    panier = get_or_create_cart(request.user)

    try:
        ligne = LignePanier.objects.get(id=item_id, panier=panier)
    except LignePanier.DoesNotExist:
        return Response({"error": "Ligne panier introuvable"}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        ligne.delete()
        return Response(PanierSerializer(panier, context={"request": request}).data)

    quantite = request.data.get("quantite")
    if quantite is None:
        return Response({"error": "quantite est obligatoire"}, status=status.HTTP_400_BAD_REQUEST)

    quantite = int(quantite)
    if quantite <= 0:
        ligne.delete()
        return Response(PanierSerializer(panier, context={"request": request}).data)

    ligne.quantite = quantite
    ligne.save()
    return Response(PanierSerializer(panier, context={"request": request}).data)


# ✅ Endpoint Stripe — crée un PaymentIntent
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_payment_intent(request):
    panier = get_or_create_cart(request.user)

    total = 0
    for ligne in panier.lignes.all():
        try:
            total += float(ligne.variante.produit.prix) * ligne.quantite
        except Exception:
            continue

    if total <= 0:
        return Response({"error": "Panier vide"}, status=status.HTTP_400_BAD_REQUEST)

    montant_centimes = int(round(total * 100))

    try:
        intent = stripe.PaymentIntent.create(
            amount=montant_centimes,
            currency="eur",
            metadata={"user_id": request.user.id, "panier_id": panier.id},
        )
        return Response({"client_secret": intent.client_secret})
    except stripe.error.StripeError as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
def category_list(request):
    categories = Categorie.objects.all().order_by("nom")
    return Response(CategorieSerializer(categories, many=True).data)


# ✅ Crée la commande après paiement Stripe confirmé
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def confirm_order(request):
    panier = get_or_create_cart(request.user)
    lignes = panier.lignes.all()

    if not lignes.exists():
        return Response({"error": "Panier vide"}, status=400)

    total = sum(float(l.variante.produit.prix) * l.quantite for l in lignes)

    commande = Commande.objects.create(
        user=request.user,
        total=total,
        statut="CONFIRMEE",
    )

    for l in lignes:
        LigneCommande.objects.create(
            commande=commande,
            variante=l.variante,
            quantite=l.quantite,
            prix_unitaire=l.variante.produit.prix,
        )

    # Vide le panier
    lignes.delete()

    return Response({"commande_id": commande.id, "total": total, "statut": commande.statut})


# Ajoute dans server/catalog/views.py

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def submit_reclamation(request):
    from .models import Reclamation
    data = request.data

    nom_produit     = data.get("nom_produit", "").strip()
    description     = data.get("description", "").strip()
    type_probleme   = data.get("type_probleme", "autre")
    note            = int(data.get("note", 3))
    numero_commande = data.get("numero_commande", "").strip()

    if not nom_produit or not description:
        return Response({"error": "Champs obligatoires manquants."}, status=400)
    if note < 1 or note > 5:
        return Response({"error": "La note doit être entre 1 et 5."}, status=400)

    # ✅ Vérifie que le numéro de commande existe et appartient à l'utilisateur
    if numero_commande:
        try:
            Commande.objects.get(id=numero_commande, user=request.user)
        except Commande.DoesNotExist:
            return Response({"error": "Ce numéro de commande est invalide ou ne vous appartient pas."}, status=400)

    Reclamation.objects.create(
        user=request.user,
        nom_produit=nom_produit,
        numero_commande=numero_commande,
        type_probleme=type_probleme,
        description=description,
        note=note,
    )
    return Response({"success": True}, status=201)