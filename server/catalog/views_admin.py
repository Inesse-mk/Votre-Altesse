# ─── Vues Admin — à ajouter dans views.py ─────────────────
# Ces fonctions sont protégées par is_staff

import stripe
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import get_user_model
from .models import Produit, Categorie, VarianteProduit, Commande, LigneCommande
from .serializers import ProduitSerializer, CategorieSerializer, CommandeSerializer

User = get_user_model()

# ── Permission personnalisée is_staff ──
def is_staff_user(request):
    return request.user and request.user.is_authenticated and request.user.is_staff

# ────────────────────────────────────────
# DASHBOARD — stats générales
# ────────────────────────────────────────
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_dashboard(request):
    if not is_staff_user(request):
        return Response({"error": "Accès refusé"}, status=403)
    return Response({
        "produits":    Produit.objects.count(),
        "categories":  Categorie.objects.count(),
        "commandes":   Commande.objects.count(),
        "utilisateurs": User.objects.count(),
        "revenus":     sum(float(c.total) for c in Commande.objects.all()),
    })

# ────────────────────────────────────────
# PRODUITS ADMIN
# ────────────────────────────────────────
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_products(request):
    if not is_staff_user(request):
        return Response({"error": "Accès refusé"}, status=403)

    if request.method == "GET":
        produits = Produit.objects.all().order_by("-created_at")
        return Response(ProduitSerializer(produits, many=True, context={"request": request}).data)

    # POST — créer un produit
    data = request.data.copy()
    serializer = ProduitSerializer(data=data, context={"request": request})
    if serializer.is_valid():
        produit = serializer.save()
        # Ajouter les variantes si fournies
        tailles = request.data.getlist("tailles") or []
        for t in tailles:
            if t.strip():
                VarianteProduit.objects.get_or_create(produit=produit, taille=t.strip())
        return Response(ProduitSerializer(produit, context={"request": request}).data, status=201)
    return Response(serializer.errors, status=400)


@api_view(["GET", "PUT", "DELETE"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_product_detail(request, pk):
    if not is_staff_user(request):
        return Response({"error": "Accès refusé"}, status=403)
    try:
        produit = Produit.objects.get(pk=pk)
    except Produit.DoesNotExist:
        return Response({"error": "Introuvable"}, status=404)

    if request.method == "GET":
        return Response(ProduitSerializer(produit, context={"request": request}).data)

    if request.method == "DELETE":
        produit.delete()
        return Response(status=204)

    # PUT — modifier
    serializer = ProduitSerializer(produit, data=request.data, partial=True, context={"request": request})
    if serializer.is_valid():
        produit = serializer.save()
        # Mettre à jour les variantes
        tailles = request.data.getlist("tailles") or []
        if tailles:
            produit.variantes.all().delete()
            for t in tailles:
                if t.strip():
                    VarianteProduit.objects.get_or_create(produit=produit, taille=t.strip())
        return Response(ProduitSerializer(produit, context={"request": request}).data)
    return Response(serializer.errors, status=400)


# ────────────────────────────────────────
# CATÉGORIES ADMIN
# ────────────────────────────────────────
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def admin_categories(request):
    if not is_staff_user(request):
        return Response({"error": "Accès refusé"}, status=403)

    if request.method == "GET":
        return Response(CategorieSerializer(Categorie.objects.all(), many=True).data)

    serializer = CategorieSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)
    return Response(serializer.errors, status=400)


@api_view(["PUT", "DELETE"])
@permission_classes([IsAuthenticated])
def admin_category_detail(request, pk):
    if not is_staff_user(request):
        return Response({"error": "Accès refusé"}, status=403)
    try:
        cat = Categorie.objects.get(pk=pk)
    except Categorie.DoesNotExist:
        return Response({"error": "Introuvable"}, status=404)

    if request.method == "DELETE":
        cat.delete()
        return Response(status=204)

    serializer = CategorieSerializer(cat, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


# ────────────────────────────────────────
# COMMANDES ADMIN
# ────────────────────────────────────────
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_orders(request):
    if not is_staff_user(request):
        return Response({"error": "Accès refusé"}, status=403)
    commandes = Commande.objects.all().order_by("-created_at").select_related("user")
    data = []
    for c in commandes:
        data.append({
            "id": c.id,
            "user": c.user.username,
            "email": c.user.email,
            "total": float(c.total),
            "statut": c.statut,
            "created_at": c.created_at,
        })
    return Response(data)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def admin_order_detail(request, pk):
    if not is_staff_user(request):
        return Response({"error": "Accès refusé"}, status=403)
    try:
        commande = Commande.objects.get(pk=pk)
    except Commande.DoesNotExist:
        return Response({"error": "Introuvable"}, status=404)
    commande.statut = request.data.get("statut", commande.statut)
    commande.save()
    return Response({"id": commande.id, "statut": commande.statut})


# ────────────────────────────────────────
# UTILISATEURS ADMIN
# ────────────────────────────────────────
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_users(request):
    if not is_staff_user(request):
        return Response({"error": "Accès refusé"}, status=403)
    users = User.objects.filter(is_staff=True).order_by("-date_joined")
    data = [{
        "id": u.id,
        "username": u.username,
        "email": u.email,
        "is_staff": u.is_staff,
        "is_active": u.is_active,
        "date_joined": u.date_joined,
    } for u in users]
    return Response(data)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def admin_user_detail(request, pk):
    if not is_staff_user(request):
        return Response({"error": "Accès refusé"}, status=403)
    try:
        user = User.objects.get(pk=pk)
    except User.DoesNotExist:
        return Response({"error": "Introuvable"}, status=404)

    if request.method == "DELETE":
        user.delete()
        return Response(status=204)

    if "is_active" in request.data:
        user.is_active = request.data["is_active"]
    if "is_staff" in request.data:
        user.is_staff = request.data["is_staff"]
    user.save()
    return Response({"id": user.id, "username": user.username, "is_active": user.is_active, "is_staff": user.is_staff})

# Ajoute dans server/catalog/views_admin.py

@api_view(["GET"])
def admin_reclamations(request):
    if not is_staff_user(request):
        return Response({"error": "Accès refusé."}, status=403)
    from .models import Reclamation
    recs = Reclamation.objects.all()
    data = [{
        "id":              r.id,
        "user":            r.user.username if r.user else "Anonyme",
        "nom_produit":     r.nom_produit,
        "numero_commande": r.numero_commande,
        "type_probleme":   r.get_type_probleme_display(),
        "description":     r.description,
        "note":            r.note,
        "created_at":      r.created_at,
    } for r in recs]
    return Response(data)

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def admin_reclamation_detail(request, pk):
    if not is_staff_user(request):
        return Response({"error": "Accès refusé."}, status=403)
    from .models import Reclamation
    try:
        rec = Reclamation.objects.get(pk=pk)
    except Reclamation.DoesNotExist:
        return Response({"error": "Introuvable"}, status=404)
    rec.delete()
    return Response(status=204)