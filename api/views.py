import socket

from django.db import connection
from django.db.models import Count
from django.http import JsonResponse
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.response import Response

from .models import Product
from .serializers import ProductSerializer


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["nombre", "descripcion"]
    ordering_fields = ["precio", "nombre", "stock", "creado"]
    ordering = ["categoria", "nombre"]

    def get_queryset(self):
        queryset = Product.objects.all()
        categoria = self.request.query_params.get("categoria")
        if categoria:
            queryset = queryset.filter(categoria=categoria)
        if self.request.query_params.get("en_stock") in ("1", "true", "True"):
            queryset = queryset.filter(stock__gt=0)
        return queryset

    @action(detail=False, methods=["get"])
    def categorias(self, request):
        counts = dict(
            Product.objects.values_list("categoria").annotate(total=Count("id"))
        )
        data = [
            {"value": value, "label": label, "count": counts.get(value, 0)}
            for value, label in Product.Categoria.choices
        ]
        return Response(data)


def health(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
    except Exception:
        return JsonResponse(
            {
                "status": "unhealthy",
                "database": "down",
                "service": "product_service",
                "instance": socket.gethostname(),
            },
            status=503,
        )
    return JsonResponse(
        {
            "status": "healthy",
            "database": "up",
            "service": "product_service",
            "instance": socket.gethostname(),
        }
    )