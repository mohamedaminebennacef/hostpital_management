import os

def translate_patient():
    path = "src/pages/PatientDashboard.jsx"
    with open(path, "r") as f:
        content = f.read()

    replacements = {
        "My Appointments": "Mes Rendez-vous",
        "Book Appointment": "Prendre Rendez-vous",
        "Medical Records": "Dossiers Médicaux",
        "Secure Sign Out": "Déconnexion Sécurisée",
        "Your Appointments": "Vos Rendez-vous",
        "Manage your upcoming visits and healthcare schedule.": "Gérez vos prochaines visites et votre emploi du temps médical.",
        "No upcoming appointments": "Aucun rendez-vous à venir",
        "You don't have any appointments scheduled right now. Book one if you need to see a physician.": "Vous n'avez aucun rendez-vous programmé pour l'instant. Prenez-en un si vous devez consulter un médecin.",
        "Book a Visit": "Prendre un Rendez-vous",
        "Reason for visit:": "Raison de la visite :",
        "Cancel Booking": "Annuler le Rendez-vous",
        "Are you sure you want to cancel this appointment?": "Êtes-vous sûr de vouloir annuler ce rendez-vous ?",
        "Failed to schedule. Check server logs.": "Échec de la programmation. Vérifiez le serveur.",
        "Failed to cancel appointment.": "Échec de l'annulation du rendez-vous.",
        "Book New Appointment": "Nouveau Rendez-vous",
        "Select an available 40-minute slot and describe your symptoms.": "Sélectionnez un créneau disponible de 40 minutes et décrivez vos symptômes.",
        "1. Select Date": "1. Sélectionner une Date",
        "2. Select Time Slot": "2. Sélectionner une Heure",
        "40-minute consultation slots": "Créneaux de consultation de 40 minutes",
        "3. Confirm Details": "3. Confirmer les Détails",
        "Selected Date": "Date Sélectionnée",
        "Selected Time": "Heure Sélectionnée",
        "Reason for Visit": "Motif de la visite",
        "Describe your symptoms shortly...": "Décrivez brièvement vos symptômes...",
        "Please select a time slot first": "Veuillez d'abord sélectionner une heure",
        "Confirm Booking": "Confirmer la Réservation",
        "Booking...": "Réservation...",
        "Review your clinical history and encounter notes securely.": "Consultez votre historique clinique et vos notes en toute sécurité.",
        "No medical records found": "Aucun dossier médical trouvé",
        "Your clinical history will appear here after a physician encounter.": "Votre historique clinique apparaîtra ici après une consultation médicale.",
        "Clinical Note": "Note Clinique",
        "Patient Portal": "Portail Patient"
    }

    for k, v in replacements.items():
        content = content.replace(k, v)

    with open(path, "w") as f:
        f.write(content)

translate_patient()
