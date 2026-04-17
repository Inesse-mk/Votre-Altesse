from django.db import models
from django.conf import settings
from django.contrib.auth.models import User

class Categorie(models.Model):
    nom = models.CharField(max_length=60, unique=True)

    def __str__(self):
        return self.nom

class Produit(models.Model):
    categorie = models.ForeignKey(
        Categorie,
        on_delete=models.PROTECT,
        related_name="produits",
        null=True,
        blank=True
    )
    nom = models.CharField(max_length=120)
    description = models.TextField(blank=True, null=True)
    prix = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.ImageField(upload_to='produits/', blank=True, null=True)
    actif = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nom

class VarianteProduit(models.Model):
    produit = models.ForeignKey(Produit, on_delete=models.CASCADE, related_name="variantes")
    taille = models.CharField(max_length=10)  # S, M, L, XL, 36, 38...

    class Meta:
        unique_together = ('produit', 'taille')  # pas deux fois la même taille pour un produit

    def __str__(self):
        return f"{self.produit.nom} - {self.taille}"

class Panier(models.Model):
    date_creation = models.DateTimeField(auto_now_add=True)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)

    def __str__(self):
        if self.user:
            return f"Panier de {self.user.username}"
        return f"Panier #{self.id}"

class LignePanier(models.Model):
    panier = models.ForeignKey(Panier, on_delete=models.CASCADE, related_name="lignes")
    variante = models.ForeignKey(VarianteProduit, on_delete=models.CASCADE)
    quantite = models.PositiveIntegerField(default=1)

    class Meta:
        unique_together = ('panier', 'variante')

    def __str__(self):
        return f"{self.variante} x {self.quantite}"

class Commande(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="commandes")
    created_at = models.DateTimeField(auto_now_add=True)
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    statut = models.CharField(max_length=20, default="EN_ATTENTE")

    def __str__(self):
        return f"Commande #{self.id} - {self.user.username}"

class LigneCommande(models.Model):
    commande = models.ForeignKey(Commande, on_delete=models.CASCADE, related_name="lignes")
    variante = models.ForeignKey(VarianteProduit, on_delete=models.PROTECT)
    quantite = models.PositiveIntegerField()
    prix_unitaire = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.variante} x {self.quantite}"
    

class Reclamation(models.Model):
    TYPE_CHOICES = [
        ("taille",   "Problème de taille"),
        ("qualite",  "Problème de qualité"),
        ("livraison","Problème de livraison"),
        ("autre",    "Autre"),
    ]

    user             = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    nom_produit      = models.CharField(max_length=255)
    numero_commande  = models.CharField(max_length=100, blank=True)
    type_probleme    = models.CharField(max_length=20, choices=TYPE_CHOICES, default="autre")
    description      = models.TextField()
    note             = models.PositiveSmallIntegerField(default=3)  # 1 à 5
    created_at       = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.nom_produit} — {self.type_probleme} ({self.note}/5)"

    class Meta:
        ordering = ["-created_at"]