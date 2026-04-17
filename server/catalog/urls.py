from django.urls import path
from .views import (
    product_list, product_detail,
    cart_detail, cart_add_item, cart_item_detail,
    category_list, create_payment_intent, confirm_order,
    submit_reclamation,
)
from .views_admin import (
    admin_dashboard,
    admin_products, admin_product_detail,
    admin_categories, admin_category_detail,
    admin_orders, admin_order_detail,
    admin_users, admin_user_detail,
    admin_reclamations, admin_reclamation_detail,
)

urlpatterns = [
    # ── Public ──
    path('products/', product_list),
    path('products/<int:pk>/', product_detail),
    path('cart/', cart_detail),
    path('cart/items/', cart_add_item),
    path('cart/items/<int:item_id>/', cart_item_detail),
    path('categories/', category_list),
    path('checkout/', create_payment_intent),
    path('confirm-order/', confirm_order),
    path('avis/', submit_reclamation),

    # ── Admin ──
    path('admin/dashboard/', admin_dashboard),
    path('admin/products/', admin_products),
    path('admin/products/<int:pk>/', admin_product_detail),
    path('admin/categories/', admin_categories),
    path('admin/categories/<int:pk>/', admin_category_detail),
    path('admin/orders/', admin_orders),
    path('admin/orders/<int:pk>/', admin_order_detail),
    path('admin/users/', admin_users),
    path('admin/users/<int:pk>/', admin_user_detail),
    path('admin/avis/', admin_reclamations),
    path('admin/avis/<int:pk>/', admin_reclamation_detail),
]
