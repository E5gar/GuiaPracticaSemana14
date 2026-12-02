from django.contrib import admin

from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("nombre", "categoria", "precio", "stock", "destacado")
    list_filter = ("categoria", "destacado")
    list_editable = ("precio", "stock", "destacado")
    search_fields = ("nombre", "descripcion")