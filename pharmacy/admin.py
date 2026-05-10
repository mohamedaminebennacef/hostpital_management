from django.contrib import admin
from .models import Medication, Dispense

admin.site.register(Medication)
admin.site.register(Dispense)
