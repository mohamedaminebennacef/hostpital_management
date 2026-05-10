import os
import django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()
from users.models import User
print("Users:", User.objects.count())
print("User fields:", [f.name for f in User._meta.get_fields()])
