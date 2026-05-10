import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from users.models import User

for u in User.objects.all():
    u.set_password('password123')
    u.save()

print("All passwords set to password123")
