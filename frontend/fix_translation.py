import os

def fix_staff():
    path = "src/pages/StaffDashboard.jsx"
    with open(path, "r") as f:
        content = f.read()

    content = content.replace("StaffTableau de Bord", "StaffDashboard")
    
    with open(path, "w") as f:
        f.write(content)

def fix_patient():
    path = "src/pages/PatientDashboard.jsx"
    with open(path, "r") as f:
        content = f.read()

    content = content.replace("alert('Échec de l'annulation", "alert(\"Échec de l'annulation")
    content = content.replace("rendez-vous.');", "rendez-vous.\");")

    with open(path, "w") as f:
        f.write(content)

fix_staff()
fix_patient()
