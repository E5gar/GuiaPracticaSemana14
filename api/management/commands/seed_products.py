from decimal import Decimal

from django.core.management.base import BaseCommand

from api.models import Product

IMAGE = "https://images.unsplash.com/{}?auto=format&fit=crop&w=800&q=70"

PRINT_POOL = [
    "photo-1631281956016-3cdc1b2fe5fb",
    "photo-1615286922420-c6b348ffd1d4",
    "photo-1581092160562-40aa08e78837",
]
ELECTRONICS_POOL = [
    "photo-1518770660439-4636190af475",
    "photo-1558346490-a72e53ae2d4f",
    "photo-1517077304055-6e89abbf09b0",
]
ROBOT_POOL = [
    "photo-1485827404703-89b55fcc595e",
    "photo-1535378917042-10a22c95931a",
    "photo-1561557944-6e7860d1a7eb",
]

POOLS = {
    "filamento": PRINT_POOL,
    "resina": PRINT_POOL,
    "boquilla": PRINT_POOL,
    "microcontrolador": ELECTRONICS_POOL,
    "sensor": ELECTRONICS_POOL,
    "kit_robotico": ROBOT_POOL,
}

DATA = [
    ("filamento", "PETG Carbono 1.75 mm 1 kg", "Filamento reforzado con fibra de carbono corta. Rigidez alta, mínima deformación y acabado mate para piezas funcionales.", "119.90", 42, True),
    ("filamento", "PLA Silk Lila Perla 1.75 mm 1 kg", "Acabado satinado con brillo perlado. Fácil de imprimir a 200 grados, ideal para maquetas y piezas decorativas.", "79.90", 60, False),
    ("filamento", "TPU 95A Flexible 1.75 mm 500 g", "Elastómero flexible para juntas, amortiguadores y fundas. Recomendado con extrusor directo.", "99.00", 18, False),
    ("filamento", "ABS Ignifugo Negro 1.75 mm 1 kg", "ABS autoextinguible para carcasas de electrónica. Requiere cámara cerrada para evitar warping.", "89.90", 5, False),
    ("filamento", "PLA Madera Nogal 500 g", "PLA con partículas de madera. Permite lijado y teñido, con textura cálida al tacto.", "74.50", 0, False),
    ("resina", "Resina ABS-Like Gris 1 kg", "Resina de alta resistencia al impacto para prototipos mecánicos con detalle fino.", "139.00", 15, True),
    ("resina", "Resina Estándar Transparente 500 ml", "Curado rápido y superficie lisa. Pensada para lentes, difusores de luz y piezas translúcidas.", "85.00", 24, False),
    ("resina", "Resina Flexible Shore 60A 500 ml", "Resina elástica para sellos, empaques y piezas blandas que necesitan recuperar su forma.", "159.00", 5, False),
    ("boquilla", "Boquilla Acero Endurecido 0.4 mm", "Rosca M6 compatible con hotends tipo V6. Soporta filamentos abrasivos con carbono o fibra de vidrio.", "24.90", 80, False),
    ("boquilla", "Set Boquillas Latón 0.2 a 0.8 mm 5 piezas", "Cinco diámetros para alternar entre detalle fino y relleno rápido. Incluye estuche organizador.", "39.90", 35, False),
    ("boquilla", "Boquilla Rubí 0.4 mm", "Punta de rubí sintético con conductividad térmica alta y desgaste casi nulo.", "54.00", 3, False),
    ("microcontrolador", "ESP32 DevKit V1 WiFi y Bluetooth", "Doble núcleo a 240 MHz con WiFi y Bluetooth integrados. Base perfecta para nodos IoT y domótica.", "34.90", 120, True),
    ("microcontrolador", "Arduino Uno R3 compatible", "Placa compatible con ATmega328P y cable USB. La opción clásica para aprender electrónica.", "42.00", 55, False),
    ("microcontrolador", "Raspberry Pi Pico W", "Microcontrolador RP2040 con WiFi. Programable en MicroPython o C desde el primer minuto.", "29.90", 40, False),
    ("microcontrolador", "ESP32-CAM con módulo OV2640", "Cámara de 2 MP con ranura microSD para vigilancia, streaming y visión básica.", "49.90", 22, False),
    ("sensor", "Sensor DHT22 temperatura y humedad", "Lectura digital con precisión de medio grado. Incluye resistencia pull-up y cables.", "18.50", 90, False),
    ("sensor", "Módulo ultrasónico HC-SR04 pack x3", "Medición de distancia de 2 cm a 4 m. Tres unidades para robots y sistemas de estacionamiento.", "15.00", 140, False),
    ("sensor", "Sensor IMU MPU6050 6 ejes", "Acelerómetro y giroscopio por I2C para estabilización, drones y control de movimiento.", "16.90", 64, False),
    ("sensor", "Sensor de gas MQ-135 calidad de aire", "Detecta amoníaco, benceno y CO2 aproximado. Salida analógica y digital con umbral ajustable.", "14.50", 4, False),
    ("kit_robotico", "Brazo robótico 4 GDL impreso y ensamblado", "Estructura impresa en PETG con cuatro servomotores montados. Solo falta tu controlador.", "289.00", 6, True),
    ("kit_robotico", "Chasis robot móvil 2WD en PETG", "Base impresa con soportes para motores, batería y placa. Admite ruedas de 65 mm.", "119.00", 14, False),
    ("kit_robotico", "Pinza para servo SG90 impresa", "Garra de dos dedos con engranaje integrado. Se acopla a brazos y chasis del catálogo.", "64.00", 19, False),
    ("kit_robotico", "Soporte pan-tilt para cámara impreso", "Dos ejes de giro para ESP32-CAM o webcam, con montaje para dos servos SG90.", "38.00", 11, False),
    ("kit_robotico", "Kit hexápodo educativo sin electrónica", "Estructura completa de seis patas impresa y numerada, con manual de ensamblaje.", "349.00", 2, False),
]


class Command(BaseCommand):
    help = "Carga el catalogo inicial de Impres3DTech"

    def handle(self, *args, **options):
        counters = {}
        created = 0
        for categoria, nombre, descripcion, precio, stock, destacado in DATA:
            pool = POOLS[categoria]
            index = counters.get(categoria, 0)
            counters[categoria] = index + 1
            image = IMAGE.format(pool[index % len(pool)])
            _, was_created = Product.objects.get_or_create(
                nombre=nombre,
                defaults={
                    "descripcion": descripcion,
                    "precio": Decimal(precio),
                    "stock": stock,
                    "categoria": categoria,
                    "imagen_url": image,
                    "destacado": destacado,
                },
            )
            if was_created:
                created += 1
        self.stdout.write(f"Productos nuevos: {created}. Total: {Product.objects.count()}")