from rest_framework import serializers
from .models import Produit, Categorie, VarianteProduit
from .models import Panier, LignePanier, Commande, LigneCommande

TAILLE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"]

class CategorieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categorie
        fields = ["id", "nom"]

class VarianteProduitSerializer(serializers.ModelSerializer):
    class Meta:
        model  = VarianteProduit
        fields = ["id", "taille"]

class ProduitSerializer(serializers.ModelSerializer):
    categorie    = CategorieSerializer(read_only=True)
    categorie_id = serializers.IntegerField(write_only=True, required=False)
    variantes    = serializers.SerializerMethodField()

    class Meta:
        model  = Produit
        fields = "__all__"

    def get_variantes(self, obj):
        # Trie les variantes XS → S → M → L → XL → XXL
        variantes = obj.variantes.all()
        sorted_variantes = sorted(
            variantes,
            key=lambda v: TAILLE_ORDER.index(v.taille) if v.taille in TAILLE_ORDER else 99
        )
        return VarianteProduitSerializer(sorted_variantes, many=True).data

# ─── Panier ───────────────────────────────────────────────
class LignePanierSerializer(serializers.ModelSerializer):
    produit_nom   = serializers.SerializerMethodField()
    taille        = serializers.SerializerMethodField()
    prix_unitaire = serializers.SerializerMethodField()
    total_ligne   = serializers.SerializerMethodField()
    produit_image = serializers.SerializerMethodField()
    variante      = VarianteProduitSerializer(read_only=True)

    class Meta:
        model  = LignePanier
        fields = [
            "id", "quantite",
            "produit_nom", "produit_image",
            "taille",
            "prix_unitaire", "total_ligne",
            "variante",
        ]

    def get_produit_nom(self, obj):
        try:
            return obj.variante.produit.nom
        except Exception:
            return "Produit supprimé"

    def get_taille(self, obj):
        try:
            return obj.variante.taille
        except Exception:
            return "-"

    def get_prix_unitaire(self, obj):
        try:
            return float(obj.variante.produit.prix)
        except Exception:
            return 0.0

    def get_total_ligne(self, obj):
        return float(self.get_prix_unitaire(obj)) * obj.quantite

    def get_produit_image(self, obj):
        try:
            image = obj.variante.produit.image
            if not image:
                return None
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(image.url)
            return image.url
        except Exception:
            return None


class PanierSerializer(serializers.ModelSerializer):
    items    = LignePanierSerializer(source="lignes", many=True, read_only=True)
    subtotal = serializers.SerializerMethodField()
    shipping = serializers.SerializerMethodField()
    total    = serializers.SerializerMethodField()

    class Meta:
        model  = Panier
        fields = ["id", "items", "subtotal", "shipping", "total"]

    def get_subtotal(self, obj):
        total = 0
        try:
            for line in obj.lignes.all():
                try:
                    total += float(line.variante.produit.prix) * line.quantite
                except Exception:
                    continue
        except Exception:
            pass
        return round(total, 2)

    def get_shipping(self, obj):
        return 0.00

    def get_total(self, obj):
        return round(self.get_subtotal(obj) + self.get_shipping(obj), 2)


# ─── Commande ─────────────────────────────────────────────
class LigneCommandeSerializer(serializers.ModelSerializer):
    class Meta:
        model  = LigneCommande
        fields = ["id", "variante", "quantite", "prix_unitaire"]

class CommandeSerializer(serializers.ModelSerializer):
    lignes = LigneCommandeSerializer(many=True, read_only=True)

    class Meta:
        model  = Commande
        fields = ["id", "created_at", "total", "statut", "lignes"]