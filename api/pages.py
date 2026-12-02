from django.db.models import Count, Sum
from django.shortcuts import get_object_or_404, render

from .models import Product

CATEGORY_META = {
    "filamento": {
        "icon": "disc-3",
        "blurb": "PETG con fibra de carbono, TPU flexible, PLA seda y ABS técnico en bobinas selladas.",
    },
    "resina": {
        "icon": "droplets",
        "blurb": "Resinas estándar, tipo ABS y flexibles para impresoras LCD y DLP de escritorio.",
    },
    "boquilla": {
        "icon": "circle-dot",
        "blurb": "Latón, acero endurecido y rubí en diámetros desde 0.2 hasta 0.8 mm.",
    },
    "microcontrolador": {
        "icon": "cpu",
        "blurb": "ESP32, Arduino y Raspberry Pi Pico listos para tu primer nodo IoT.",
    },
    "sensor": {
        "icon": "radar",
        "blurb": "Temperatura, distancia, movimiento y calidad de aire con calibración básica.",
    },
    "kit_robotico": {
        "icon": "bot",
        "blurb": "Brazos, chasis y pinzas ya impresos y ensamblados, listos para programar.",
    },
}


def build_categories():
    counts = dict(Product.objects.values_list("categoria").annotate(total=Count("id")))
    return [
        {
            "value": value,
            "label": label,
            "icon": CATEGORY_META[value]["icon"],
            "blurb": CATEGORY_META[value]["blurb"],
            "count": counts.get(value, 0),
        }
        for value, label in Product.Categoria.choices
    ]


def index(request):
    featured = list(Product.objects.filter(destacado=True)[:4])
    spotlight = (
        Product.objects.filter(
            destacado=True, categoria=Product.Categoria.FILAMENTO, stock__gt=0
        ).first()
        or (featured[0] if featured else None)
    )
    context = {
        "categories": build_categories(),
        "featured": featured,
        "spotlight": spotlight,
        "total_products": Product.objects.count(),
        "total_stock": Product.objects.aggregate(total=Sum("stock"))["total"] or 0,
    }
    return render(request, "index.html", context)


def catalog(request):
    valid = {value for value, _ in Product.Categoria.choices}
    initial = request.GET.get("categoria", "")
    if initial not in valid:
        initial = ""
    context = {"categories": build_categories(), "initial_category": initial}
    return render(request, "catalog.html", context)


def product_detail(request, pk):
    product = get_object_or_404(Product, pk=pk)
    related = (
        Product.objects.filter(categoria=product.categoria)
        .exclude(pk=product.pk)
        .order_by("-stock")[:4]
    )
    icon = CATEGORY_META[product.categoria]["icon"]
    return render(
        request,
        "product_detail.html",
        {"product": product, "related": related, "icon": icon},
    )


def cart(request):
    return render(request, "cart.html")