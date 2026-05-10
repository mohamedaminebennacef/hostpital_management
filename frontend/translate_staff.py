import os

def translate_staff():
    path = "src/pages/StaffDashboard.jsx"
    with open(path, "r") as f:
        content = f.read()

    replacements = {
        "Medisync Admin": "Medisync Admin",
        "Hospital Admin": "Admin de l'Hôpital",
        "User Directory": "Annuaire des Utilisateurs",
        "Username": "Nom d'utilisateur",
        "Email": "Email",
        "Role": "Rôle",
        "No users found.": "Aucun utilisateur trouvé.",
        "Billing & Invoices": "Facturation & Factures",
        "Amount": "Montant",
        "Status": "Statut",
        "No invoices found.": "Aucune facture trouvée.",
        "Pharmacy Inventory": "Inventaire de la Pharmacie",
        "Stock Available": "Stock Disponible",
        "No medications found.": "Aucun médicament trouvé.",
        "Hospital Wards & Rooms": "Salles & Chambres de l'Hôpital",
        "Capacity:": "Capacité :",
        "No rooms found.": "Aucune chambre trouvée.",
        "Secure Sign Out": "Déconnexion Sécurisée",
        "Dashboard": "Tableau de Bord",
        "Billing": "Facturation",
        "Pharmacy": "Pharmacie",
        "Rooms": "Chambres"
    }

    for k, v in replacements.items():
        content = content.replace(k, v)

    with open(path, "w") as f:
        f.write(content)

translate_staff()
