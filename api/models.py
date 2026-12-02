from django.core.validators import MinValueValidator
from django.db import models


class Product(models.Model):
    class Categoria(models.TextChoices):
        FILAMENTO = "filamento", "Filamentos especiales"
        RESINA = "resina", "Resinas"
        BOQUILLA = "boquilla", "Boquillas"
        MICROCONTROLADOR = "microcontrolador", "Microcontroladores"
        SENSOR = "sensor", "Sensores"
        KIT_ROBOTICO = "kit_robotico", "Kits y piezas robóticas"

    nombre = models.CharField(max_length=140)
    descripcion = models.TextField(blank=True)
    precio = models.DecimalField(
        max_digits=9, decimal_places=2, validators=[MinValueValidator(0)]
    )
    stock = models.PositiveIntegerField(default=0)
    categoria = models.CharField(
        max_length=20, choices=Categoria.choices, db_index=True
    )
    imagen_url = models.URLField(max_length=500, blank=True)
    destacado = models.BooleanField(default=False)
    creado = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["categoria", "nombre"]

    def __str__(self):
        return self.nombre

    @property
    def en_stock(self):
        return self.stock > 0

    @property
    def stock_bajo(self):
        return 0 < self.stock <= 5

    @property
    def nivel(self):
        return min(100, round(self.stock * 100 / 60))