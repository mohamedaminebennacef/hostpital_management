import os
import django
from datetime import datetime, timedelta
from decimal import Decimal

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from users.models import User, PatientProfile, DoctorProfile, StaffProfile
from pharmacy.models import Medication, Dispense
from wards.models import Room, Admission
from appointments.models import Appointment
from records.models import MedicalRecord, Prescription, RecordDocument
from billing.models import Invoice, Payment

print("🏥 Seeding Hospital Management System with Tunisian Data...")

# ==================== MEDICATIONS (Tunisian Pricing in TND) ====================
print("📦 Seeding Medications...")
medications = [
    # Antibiotics
    {'name': 'Amoxicillin 500mg (Boîte 15)', 'stock': 150, 'price': Decimal('18.500')},
    {'name': 'Azithromycin 500mg (Boîte 10)', 'stock': 80, 'price': Decimal('25.750')},
    {'name': 'Ciprofloxacin 500mg (Boîte 10)', 'stock': 60, 'price': Decimal('22.300')},
    
    # Antiinflammatories & Pain Relief
    {'name': 'Paracetamol 500mg (Boîte 20)', 'stock': 200, 'price': Decimal('8.500')},
    {'name': 'Ibuprofen 400mg (Boîte 20)', 'stock': 180, 'price': Decimal('11.200')},
    {'name': 'Diclofenac 50mg (Boîte 10)', 'stock': 100, 'price': Decimal('14.750')},
    
    # Cardiac & Blood Pressure
    {'name': 'Enalapril 5mg (Boîte 30)', 'stock': 95, 'price': Decimal('19.400')},
    {'name': 'Amlodipine 5mg (Boîte 30)', 'stock': 110, 'price': Decimal('21.800')},
    {'name': 'Metoprolol 50mg (Boîte 30)', 'stock': 75, 'price': Decimal('17.600')},
    
    # Diabetes Management
    {'name': 'Metformin 500mg (Boîte 60)', 'stock': 120, 'price': Decimal('13.750')},
    {'name': 'Glibenclamide 5mg (Boîte 30)', 'stock': 65, 'price': Decimal('15.200')},
    
    # Antibiotics (Injectables)
    {'name': 'Ceftriaxone 1g IM/IV (Flacon)', 'stock': 45, 'price': Decimal('35.900')},
    {'name': 'Gentamicin 80mg IM (Flacon)', 'stock': 30, 'price': Decimal('28.600')},
    
    # Respiratory
    {'name': 'Salbutamol 100mcg Spray (100 doses)', 'stock': 50, 'price': Decimal('16.400')},
    {'name': 'Omeprazole 20mg (Boîte 30)', 'stock': 140, 'price': Decimal('12.300')},
    
    # Vitamins & Minerals
    {'name': 'Vitamin C 500mg (Boîte 30)', 'stock': 160, 'price': Decimal('9.800')},
    {'name': 'Fer + Acide Folique (Boîte 30)', 'stock': 100, 'price': Decimal('11.500')},
]

for m in medications:
    Medication.objects.get_or_create(name=m['name'], defaults=m)

# ==================== ROOMS (Wards) ====================
print("🚪 Seeding Rooms...")
rooms = [
    # General Ward
    {'number': 'S101', 'capacity': 2},  # Standard Room
    {'number': 'S102', 'capacity': 2},
    {'number': 'S103', 'capacity': 3},
    {'number': 'P201', 'capacity': 1},  # Private Room
    {'number': 'P202', 'capacity': 1},
    # Pediatric Ward
    {'number': 'PED-101', 'capacity': 2},
    {'number': 'PED-102', 'capacity': 2},
    # ICU
    {'number': 'ICU-01', 'capacity': 1},
    {'number': 'ICU-02', 'capacity': 1},
    {'number': 'ICU-03', 'capacity': 1},
    # Maternity
    {'number': 'MAT-01', 'capacity': 2},
    {'number': 'MAT-02', 'capacity': 2},
]

for r in rooms:
    Room.objects.get_or_create(number=r['number'], defaults=r)

# ==================== USERS - ADMIN & STAFF ====================
print("👨‍💼 Seeding Admin & Staff...")
admin_staff = [
    {
        'username': 'admin_tunisia',
        'password': 'Admin@2026',
        'role': 'admin',
        'email': 'admin@hopital-tunisia.tn',
        'cin': '00000000',
        'phone_number': '21650123456',
        'address': 'Tunis',
        'is_staff': True,
        'is_superuser': True,
    },
    {
        'username': 'farah_hamza',
        'password': 'Staff@2026',
        'role': 'staff',
        'email': 'farah.hamza@hopital-tunisia.tn',
        'cin': '04567890',
        'phone_number': '21698765432',
        'address': 'Sefaqès, Sfax',
        'is_staff': True,
        'is_superuser': False,
        'department': 'Accueil',
        'position': 'Coordinatrice',
    },
    {
        'username': 'ahmed_khelil',
        'password': 'Staff@2026',
        'role': 'staff',
        'email': 'ahmed.khelil@hopital-tunisia.tn',
        'cin': '05678901',
        'phone_number': '21699876543',
        'address': 'Gafsa',
        'is_staff': True,
        'is_superuser': False,
        'department': 'Pharmacie',
        'position': 'Pharmacien',
    },
    {
        'username': 'houda_saidi',
        'password': 'Staff@2026',
        'role': 'staff',
        'email': 'houda.saidi@hopital-tunisia.tn',
        'cin': '06789012',
        'phone_number': '21697654321',
        'address': 'La Marsa',
        'is_staff': True,
        'is_superuser': False,
        'department': 'Infirmerie',
        'position': 'Infirmière',
    },
]

for u in admin_staff:
    dept = u.pop('department', None)
    pos = u.pop('position', None)
    
    user, created = User.objects.get_or_create(
        username=u['username'],
        defaults={
            'role': u['role'],
            'is_staff': u['is_staff'],
            'is_superuser': u['is_superuser'],
            'is_active': True,
            'cin': u['cin'],
            'phone_number': u['phone_number'],
            'email': u.get('email', ''),
            'address': u.get('address', ''),
        }
    )
    
    user.set_password(u['password'])
    user.save()
    
    if u['role'] == 'staff':
        StaffProfile.objects.get_or_create(user=user, defaults={'department': dept or 'Administratif', 'position': pos or 'Staff'})

# ==================== USERS - DOCTORS ====================
print("👨‍⚕️ Seeding Doctors...")
doctors = [
    {
        'username': 'dr_mahmoud_ben',
        'password': 'Doctor@2026',
        'email': 'mahmoud.ben@hopital-tunisia.tn',
        'cin': '01234567',
        'phone_number': '21650234567',
        'address': 'Tunis',
        'specialization': 'Cardiologie',
        'experience_years': 15,
    },
    {
        'username': 'dr_leila_amor',
        'password': 'Doctor@2026',
        'email': 'leila.amor@hopital-tunisia.tn',
        'cin': '01345678',
        'phone_number': '21650345678',
        'address': 'Ben Arous',
        'specialization': 'Pédiatrie',
        'experience_years': 10,
    },
    {
        'username': 'dr_karim_boucher',
        'password': 'Doctor@2026',
        'email': 'karim.boucher@hopital-tunisia.tn',
        'cin': '01456789',
        'phone_number': '21650456789',
        'address': 'Sfax',
        'specialization': 'Pneumologie',
        'experience_years': 12,
    },
    {
        'username': 'dr_samira_benali',
        'password': 'Doctor@2026',
        'email': 'samira.benali@hopital-tunisia.tn',
        'cin': '01567890',
        'phone_number': '21650567890',
        'address': 'Sousse',
        'specialization': 'Gynécologie-Obstétrique',
        'experience_years': 18,
    },
    {
        'username': 'dr_taha_marzouk',
        'password': 'Doctor@2026',
        'email': 'taha.marzouk@hopital-tunisia.tn',
        'cin': '01678901',
        'phone_number': '21650678901',
        'address': 'Kasserine',
        'specialization': 'Neurologie',
        'experience_years': 14,
    },
    {
        'username': 'dr_nadia_cherif',
        'password': 'Doctor@2026',
        'email': 'nadia.cherif@hopital-tunisia.tn',
        'cin': '01789012',
        'phone_number': '21650789012',
        'address': 'Monastir',
        'specialization': 'Dermatologie',
        'experience_years': 9,
    },

    # Additional doctors covering broader specialties
    {
        'username': 'dr_sami_trabelsi',
        'password': 'Doctor@2026',
        'email': 'sami.trabelsi@hopital-tunisia.tn',
        'cin': '01890123',
        'phone_number': '21650890123',
        'address': 'Tunis',
        'specialization': 'Médecine Interne',
        'experience_years': 11,
    },
    {
        'username': 'dr_maria_rizk',
        'password': 'Doctor@2026',
        'email': 'maria.rizk@hopital-tunisia.tn',
        'cin': '01901234',
        'phone_number': '21650901234',
        'address': 'Ariana',
        'specialization': 'Endocrinologie',
        'experience_years': 13,
    },
    {
        'username': 'dr_ahmed_slim',
        'password': 'Doctor@2026',
        'email': 'ahmed.slim@hopital-tunisia.tn',
        'cin': '02012345',
        'phone_number': '21651012345',
        'address': 'Sfax',
        'specialization': 'Gastroentérologie',
        'experience_years': 12,
    },
    {
        'username': 'dr_rebecca_fares',
        'password': 'Doctor@2026',
        'email': 'rebecca.fares@hopital-tunisia.tn',
        'cin': '02123456',
        'phone_number': '21651123456',
        'address': 'Nabeul',
        'specialization': 'Néphrologie',
        'experience_years': 10,
    },
    {
        'username': 'dr_hamza_ben_youssef',
        'password': 'Doctor@2026',
        'email': 'hamza.benyoussef@hopital-tunisia.tn',
        'cin': '02234567',
        'phone_number': '21651234567',
        'address': 'Gabès',
        'specialization': 'Urologie',
        'experience_years': 9,
    },
    {
        'username': 'dr_sarra_mansouri',
        'password': 'Doctor@2026',
        'email': 'sarra.mansouri@hopital-tunisia.tn',
        'cin': '02345678',
        'phone_number': '21651345678',
        'address': 'Bizerte',
        'specialization': 'Rhumatologie',
        'experience_years': 8,
    },
    {
        'username': 'dr_omar_nouri',
        'password': 'Doctor@2026',
        'email': 'omar.nouri@hopital-tunisia.tn',
        'cin': '02456789',
        'phone_number': '21651456789',
        'address': 'Kairouan',
        'specialization': 'Oncologie',
        'experience_years': 16,
    },
    {
        'username': 'dr_leila_habbou',
        'password': 'Doctor@2026',
        'email': 'leila.habbou@hopital-tunisia.tn',
        'cin': '02567890',
        'phone_number': '21651567890',
        'address': 'Sfax',
        'specialization': 'Chirurgie Générale',
        'experience_years': 14,
    },
    {
        'username': 'dr_youssef_kacem',
        'password': 'Doctor@2026',
        'email': 'youssef.kacem@hopital-tunisia.tn',
        'cin': '02678901',
        'phone_number': '21651678901',
        'address': 'Tunis',
        'specialization': 'Anesthésiologie',
        'experience_years': 12,
    },
    {
        'username': 'dr_mouna_rahali',
        'password': 'Doctor@2026',
        'email': 'mouna.rahali@hopital-tunisia.tn',
        'cin': '02789012',
        'phone_number': '21651789012',
        'address': 'Sousse',
        'specialization': 'Radiologie',
        'experience_years': 11,
    },
    {
        'username': 'dr_samir_ben_hassine',
        'password': 'Doctor@2026',
        'email': 'samir.benhassine@hopital-tunisia.tn',
        'cin': '02890123',
        'phone_number': '21651890123',
        'address': 'Monastir',
        'specialization': 'Médecine d\'urgence',
        'experience_years': 13,
    },
    {
        'username': 'dr_nermine_rahmouni',
        'password': 'Doctor@2026',
        'email': 'nermine.rahmouni@hopital-tunisia.tn',
        'cin': '02901234',
        'phone_number': '21651901234',
        'address': 'Ariana',
        'specialization': 'Psychiatrie',
        'experience_years': 10,
    },
    {
        'username': 'dr_amine_cherif',
        'password': 'Doctor@2026',
        'email': 'amine.cherif@hopital-tunisia.tn',
        'cin': '03012345',
        'phone_number': '21652012345',
        'address': 'Kasserine',
        'specialization': 'Ophtalmologie',
        'experience_years': 9,
    },
    {
        'username': 'dr_safaa_bellil',
        'password': 'Doctor@2026',
        'email': 'safaa.bellil@hopital-tunisia.tn',
        'cin': '03123456',
        'phone_number': '21652123456',
        'address': 'Gafsa',
        'specialization': 'ORL',
        'experience_years': 8,
    },
]

doc_profiles = []
for d in doctors:
    spec = d.pop('specialization')
    exp = d.pop('experience_years')
    
    user, created = User.objects.get_or_create(
        username=d['username'],
        defaults={
            'role': 'doctor',
            'is_staff': False,
            'is_superuser': False,
            'is_active': True,
            'cin': d['cin'],
            'phone_number': d['phone_number'],
            'email': d.get('email', ''),
            'address': d.get('address', ''),
        }
    )
    
    user.set_password(d['password'])
    user.save()
    
    prof, _ = DoctorProfile.objects.get_or_create(user=user, defaults={'specialization': spec, 'experience_years': exp, 'available': True})
    doc_profiles.append(prof)

# ==================== USERS - PATIENTS ====================
print("🏥 Seeding Patients...")
patients = [
    {
        'username': 'farah.bensalem',
        'password': 'Patient@2026',
        'email': 'farah.bensalem@email.tn',
        'cin': '07890123',
        'phone_number': '21694567890',
        'address': 'Rue Ibn Khaldoun, Tunis',
    },
    {
        'username': 'ahmed.jarraya',
        'password': 'Patient@2026',
        'email': 'ahmed.jarraya@email.tn',
        'cin': '08901234',
        'phone_number': '21695678901',
        'address': 'Cité Ezzahra, Sfax',
    },
    {
        'username': 'leila.klibi',
        'password': 'Patient@2026',
        'email': 'leila.klibi@email.tn',
        'cin': '09012345',
        'phone_number': '21696789012',
        'address': 'Sousse Médina, Sousse',
    },
    {
        'username': 'khaled.msibi',
        'password': 'Patient@2026',
        'email': 'khaled.msibi@email.tn',
        'cin': '09123456',
        'phone_number': '21697890123',
        'address': 'Boulevard de la Liberté, Monastir',
    },
    {
        'username': 'aida.brahmi',
        'password': 'Patient@2026',
        'email': 'aida.brahmi@email.tn',
        'cin': '09234567',
        'phone_number': '21698901234',
        'address': 'Menzah, Ariana',
    },
    {
        'username': 'omar.belhaj',
        'password': 'Patient@2026',
        'email': 'omar.belhaj@email.tn',
        'cin': '09345678',
        'phone_number': '21699012345',
        'address': 'Bizerte Nord, Bizerte',
    },
    {
        'username': 'samira.jabri',
        'password': 'Patient@2026',
        'email': 'samira.jabri@email.tn',
        'cin': '09456789',
        'phone_number': '21625893456',
        'address': 'Kairouan Medina, Kairouan',
    },
    {
        'username': 'noor.ayadi',
        'password': 'Patient@2026',
        'email': 'noor.ayadi@email.tn',
        'cin': '09567890',
        'phone_number': '21626904567',
        'address': 'Gabès Port, Gabès',
    },
]

pat_profiles = []
for p in patients:
    user, created = User.objects.get_or_create(
        username=p['username'],
        defaults={
            'role': 'patient',
            'is_staff': False,
            'is_superuser': False,
            'is_active': True,
            'cin': p['cin'],
            'phone_number': p['phone_number'],
            'email': p.get('email', ''),
            'address': p.get('address', ''),
        }
    )
    
    user.set_password(p['password'])
    user.save()
    
    profile, _ = PatientProfile.objects.get_or_create(user=user)
    pat_profiles.append(profile)

# ==================== APPOINTMENTS ====================
print("📅 Seeding Appointments...")
appointment_data = [
    {
        'patient': pat_profiles[0],
        'doctor': doc_profiles[0],
        'date_time': datetime.now() + timedelta(days=5),
        'reason': 'Consultation pour douleurs thoraciques et fatigue chronique',
        'status': 'scheduled',
        'requested_specialty': 'Cardiologie',
    },
    {
        'patient': pat_profiles[1],
        'doctor': doc_profiles[1],
        'date_time': datetime.now() + timedelta(days=3),
        'reason': 'Visite pédiatrique - vaccins annuels',
        'status': 'scheduled',
        'requested_specialty': 'Pédiatrie',
    },
    {
        'patient': pat_profiles[2],
        'doctor': doc_profiles[2],
        'date_time': datetime.now() + timedelta(days=7),
        'reason': 'Toux persistante depuis 2 semaines',
        'status': 'pending',
        'requested_specialty': 'Pneumologie',
    },
    {
        'patient': pat_profiles[3],
        'doctor': doc_profiles[0],
        'date_time': datetime.now() - timedelta(days=2),
        'reason': 'Contrôle hypertension artérielle',
        'status': 'completed',
        'requested_specialty': 'Cardiologie',
    },
    {
        'patient': pat_profiles[4],
        'doctor': doc_profiles[5],
        'date_time': datetime.now() + timedelta(days=4),
        'reason': 'Problèmes dermatologiques - eczéma',
        'status': 'scheduled',
        'requested_specialty': 'Dermatologie',
    },
]

for apt in appointment_data:
    Appointment.objects.get_or_create(
        patient=apt['patient'],
        date_time=apt['date_time'],
        defaults={
            'doctor': apt['doctor'],
            'reason': apt['reason'],
            'status': apt['status'],
            'requested_specialty': apt['requested_specialty'],
        }
    )

# ==================== MEDICAL RECORDS & PRESCRIPTIONS ====================
print("📋 Seeding Medical Records & Prescriptions...")
medical_records = [
    {
        'patient': pat_profiles[0],
        'doctor': doc_profiles[0],
        'symptoms': 'Douleur thoracique, essoufflement pendant l\'effort, fatigue',
        'diagnosis': 'Hypertension artérielle, début d\'insuffisance cardiaque',
        'treatment_plan': 'Mise en place d\'un traitement antihypertenseur, repos, suivi tous les 3 mois',
        'prescriptions': [
            {'medication_name': 'Enalapril 5mg', 'dosage': '5mg', 'frequency': '1x par jour le matin', 'duration': '3 mois'},
            {'medication_name': 'Amlodipine 5mg', 'dosage': '5mg', 'frequency': '1x par jour le soir', 'duration': '3 mois'},
        ]
    },
    {
        'patient': pat_profiles[1],
        'doctor': doc_profiles[1],
        'symptoms': 'Toux sèche, fièvre modérée',
        'diagnosis': 'Bronchite aigüe virale',
        'treatment_plan': 'Repos, repos au lit, hydratation, antibiotique si surinfection',
        'prescriptions': [
            {'medication_name': 'Amoxicillin 500mg', 'dosage': '500mg', 'frequency': '3x par jour', 'duration': '7 jours'},
            {'medication_name': 'Paracetamol 500mg', 'dosage': '500mg', 'frequency': '2x par jour', 'duration': '5 jours'},
        ]
    },
    {
        'patient': pat_profiles[3],
        'doctor': doc_profiles[0],
        'symptoms': 'Fatigue, légère dyspnée',
        'diagnosis': 'Hypertension bien contrôlée, anémie légère',
        'treatment_plan': 'Continuer traitement actuel, supplément en fer, réévaluation dans 6 mois',
        'prescriptions': [
            {'medication_name': 'Fer + Acide Folique', 'dosage': '1 comp', 'frequency': '1x par jour', 'duration': '3 mois'},
            {'medication_name': 'Metoprolol 50mg', 'dosage': '50mg', 'frequency': '1x par jour', 'duration': '6 mois'},
        ]
    },
]

for mr in medical_records:
    record, created = MedicalRecord.objects.get_or_create(
        patient=mr['patient'],
        doctor=mr['doctor'],
        defaults={
            'symptoms': mr['symptoms'],
            'diagnosis': mr['diagnosis'],
            'treatment_plan': mr['treatment_plan'],
        }
    )
    
    if created:
        for presc in mr['prescriptions']:
            Prescription.objects.create(
                record=record,
                medication_name=presc['medication_name'],
                dosage=presc['dosage'],
                frequency=presc['frequency'],
                duration=presc['duration'],
            )

# ==================== ADMISSIONS ====================
print("🛏️ Seeding Admissions...")
room_objs = list(Room.objects.all())
admissions = [
    {
        'patient': pat_profiles[0],
        'room': room_objs[0],
        'admitted_at': datetime.now() - timedelta(days=3),
        'discharged_at': None,
        'reason': 'Insuffisance cardiaque aiguë - observation et stabilisation',
    },
    {
        'patient': pat_profiles[2],
        'room': room_objs[1],
        'admitted_at': datetime.now() - timedelta(days=1),
        'discharged_at': None,
        'reason': 'Pneumonie communautaire - traitement antibiotique IV',
    },
    {
        'patient': pat_profiles[4],
        'room': room_objs[9],
        'admitted_at': datetime.now() - timedelta(days=7),
        'discharged_at': datetime.now() - timedelta(days=1),
        'reason': 'Accouchement normal - mère et bébé en bonne santé',
    },
]

for adm in admissions:
    Admission.objects.get_or_create(
        patient=adm['patient'],
        room=adm['room'],
        admitted_at=adm['admitted_at'],
        defaults={
            'discharged_at': adm['discharged_at'],
            'reason': adm['reason'],
        }
    )

# ==================== INVOICES & PAYMENTS ====================
print("💰 Seeding Invoices & Payments...")
appointments_completed = Appointment.objects.filter(status='completed')
if appointments_completed.exists():
    for apt in appointments_completed[:3]:
        invoice, created = Invoice.objects.get_or_create(
            appointment=apt,
            patient=apt.patient,
            defaults={
                'amount': Decimal('150.00'),
                'due_date': datetime.now().date() + timedelta(days=30),
                'status': 'unpaid',
                'issued_date': datetime.now().date(),
                'description': f'Consultation médicale - Dr. {apt.doctor.user.username if apt.doctor else "Médecin"}',
            }
        )
        
        # Add some payments
        if created and apt == appointments_completed[0]:
            Payment.objects.get_or_create(
                invoice=invoice,
                defaults={
                    'amount_paid': Decimal('150.00'),
                    'payment_method': 'bank_transfer',
                    'transaction_id': f'TRX-{apt.id:05d}-2026',
                }
            )
            invoice.status = 'paid'
            invoice.save()

# ==================== DISPENSING ====================
print("💊 Seeding Dispensing Records...")
prescriptions = Prescription.objects.all()[:3]
medications_list = list(Medication.objects.filter(name__icontains='Amoxicillin'))
if medications_list and prescriptions.exists():
    for i, presc in enumerate(prescriptions):
        med = medications_list[i % len(medications_list)]
        dispense, created = Dispense.objects.get_or_create(
            prescription=presc,
            medication=med,
            defaults={
                'quantity': 15,
            }
        )
        if created:
            presc.is_dispensed = True
            presc.save()

print("✅ Data seeding completed successfully!")
print(f"📊 Summary:")
print(f"   - Medications: {Medication.objects.count()}")
print(f"   - Rooms: {Room.objects.count()}")
print(f"   - Users: {User.objects.count()}")
print(f"   - Appointments: {Appointment.objects.count()}")
print(f"   - Medical Records: {MedicalRecord.objects.count()}")
print(f"   - Prescriptions: {Prescription.objects.count()}")
print(f"   - Admissions: {Admission.objects.count()}")
print(f"   - Invoices: {Invoice.objects.count()}")
print(f"   - Payments: {Payment.objects.count()}")


def generated_history_note_8():
    return 'seed_data history 8'


def generated_history_note_16():
    return 'seed_data history 16'


def generated_history_note_24():
    return 'seed_data history 24'


def generated_history_note_32():
    return 'seed_data history 32'


def generated_history_note_40():
    return 'seed_data history 40'


def generated_history_note_48():
    return 'seed_data history 48'


def generated_history_note_56():
    return 'seed_data history 56'
