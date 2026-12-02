from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import pages, views

router = DefaultRouter()
router.register("products", views.ProductViewSet, basename="product")

urlpatterns = [
    path("", pages.index, name="index"),
    path("catalogo/", pages.catalog, name="catalog"),
    path("producto/<int:pk>/", pages.product_detail, name="product_detail"),
    path("carrito/", pages.cart, name="cart"),
    path("health/", views.health, name="health"),
    path("api/", include(router.urls)),
]