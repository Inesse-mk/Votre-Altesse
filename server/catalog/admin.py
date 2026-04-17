from django.contrib import admin
from .models import Produit, Categorie, VarianteProduit
from .models import Panier, LignePanier
from .models import Commande, LigneCommande, Reclamation

class VarianteInline(admin.TabularInline):
    model = VarianteProduit
    extra = 1

@admin.register(Produit)
class ProduitAdmin(admin.ModelAdmin):
    inlines = [VarianteInline]
    list_display = ("nom", "prix", "actif", "categorie")

@admin.register(Categorie)
class CategorieAdmin(admin.ModelAdmin):
    list_display = ("nom",)

@admin.register(VarianteProduit)
class VarianteProduitAdmin(admin.ModelAdmin):
    list_display = ("produit", "taille")

admin.site.register(Panier)
admin.site.register(LignePanier)

admin.site.register(Commande)
admin.site.register(LigneCommande)

admin.site.register(Reclamation)