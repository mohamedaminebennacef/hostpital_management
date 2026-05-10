import os

def translate_doctor():
    path = "src/pages/DoctorDashboard.jsx"
    with open(path, "r") as f:
        content = f.read()

    replacements = {
        "Your Schedule": "Votre Emploi du Temps",
        "Manage patient encounters and daily clinic flow.": "Gérez les rencontres avec les patients et le flux quotidien de la clinique.",
        "Clear Schedule": "Emploi du Temps Libre",
        "No appointments currently booked. Enjoy your administrative time!": "Aucun rendez-vous actuellement programmé. Profitez de votre temps administratif !",
        "Patient: ": "Patient : ",
        "Reason:": "Motif :",
        "Patient Directory": "Annuaire des Patients",
        "Your active patient roster.": "Votre liste de patients actifs.",
        "Add Clinical Note": "Ajouter une Note Clinique",
        "Document a new encounter or patient record securely.": "Documentez une nouvelle rencontre ou un dossier patient en toute sécurité.",
        "Clinical Documentation": "Documentation Clinique",
        "Select Patient": "Sélectionner le Patient",
        "-- Choose a Patient --": "-- Choisir un Patient --",
        "Clinical Note / Prescription": "Note Clinique / Prescription",
        "Enter diagnosis, treatment plan, or encounter notes...": "Entrez le diagnostic, le plan de traitement ou les notes de la rencontre...",
        "Digitally Signing...": "Signature Numérique...",
        "Sign and Add Record": "Signer et Ajouter le Dossier",
        "Secure Sign Out": "Déconnexion Sécurisée",
        "My Appointments": "Mes Rendez-vous",
        "Patients": "Patients",
        "Add Record": "Ajouter un Dossier",
        "Physician Portal": "Portail du Médecin"
    }

    for k, v in replacements.items():
        content = content.replace(k, v)

    with open(path, "w") as f:
        f.write(content)

translate_doctor()
