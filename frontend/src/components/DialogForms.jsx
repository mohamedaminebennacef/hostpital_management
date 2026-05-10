import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

/**
 * REUSABLE DIALOG TEMPLATES FOR STAFF DASHBOARD
 * 
 * Usage Example:
 * <CreateUserDialog open={createUserDialogOpen} onOpenChange={setCreateUserDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleCreateUser} />
 */

export function CreateUserDialog({ open, onOpenChange, formData, onFormChange, onSubmit }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Créer un Nouvel Utilisateur</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="username">Nom d'utilisateur</Label>
                        <Input id="username" placeholder="jean.dupont" value={formData.username || ''} onChange={(e) => onFormChange('username', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="role">Rôle</Label>
                        <select value={formData.role || 'staff'} onChange={(e) => onFormChange('role', e.target.value)} className="w-full px-3 py-2 border border-input rounded-lg bg-white">
                            <option value="patient">Patient</option>
                            <option value="doctor">Médecin</option>
                            <option value="staff">Staff</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="password">Mot de passe</Label>
                        <Input id="password" type="password" placeholder="••••••••" value={formData.password || ''} onChange={(e) => onFormChange('password', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="cin">CIN (optionnel)</Label>
                        <Input id="cin" placeholder="12345678" value={formData.cin || ''} onChange={(e) => onFormChange('cin', e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="phone_number">Téléphone (optionnel)</Label>
                        <Input id="phone_number" placeholder="+216 XX XXX XXX" value={formData.phone_number || ''} onChange={(e) => onFormChange('phone_number', e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Créer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function UpdateUserDialog({ open, onOpenChange, formData, onFormChange, onSubmit, selectedUser }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[640px]">
                <DialogHeader>
                    <DialogTitle>Modifier {selectedUser?.username}</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="username">Nom d'utilisateur</Label>
                        <Input id="username" placeholder="jean.dupont" value={formData.username || ''} onChange={(e) => onFormChange('username', e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" placeholder="jean@example.com" value={formData.email || ''} onChange={(e) => onFormChange('email', e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="first_name">Prénom</Label>
                        <Input id="first_name" placeholder="Jean" value={formData.first_name || ''} onChange={(e) => onFormChange('first_name', e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="last_name">Nom</Label>
                        <Input id="last_name" placeholder="Dupont" value={formData.last_name || ''} onChange={(e) => onFormChange('last_name', e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="role">Rôle</Label>
                        <select value={formData.role || ''} onChange={(e) => onFormChange('role', e.target.value)} className="w-full px-3 py-2 border border-input rounded-lg bg-white">
                            <option value="patient">Patient</option>
                            <option value="doctor">Médecin</option>
                            <option value="staff">Staff</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="cin">CIN</Label>
                        <Input id="cin" placeholder="12345678" value={formData.cin || ''} onChange={(e) => onFormChange('cin', e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="phone_number">Téléphone</Label>
                        <Input id="phone_number" placeholder="+216 XX XXX XXX" value={formData.phone_number || ''} onChange={(e) => onFormChange('phone_number', e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="password">Nouveau mot de passe</Label>
                        <Input id="password" type="password" placeholder="Laisser vide pour conserver l'actuel" value={formData.password || ''} onChange={(e) => onFormChange('password', e.target.value)} />
                    </div>
                    <div className="sm:col-span-2">
                        <Label htmlFor="address">Adresse</Label>
                        <Textarea id="address" placeholder="Rue de..." value={formData.address || ''} onChange={(e) => onFormChange('address', e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Enregistrer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function CreateInvoiceDialog({ open, onOpenChange, formData, onFormChange, onSubmit, patients }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Créer une Nouvelle Facture</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="patient">Patient</Label>
                        <select value={formData.patient || ''} onChange={(e) => onFormChange('patient', e.target.value)} className="w-full px-3 py-2 border border-input rounded-lg bg-white">
                            <option value="">Sélectionnez un patient</option>
                            {patients.map(p => <option key={p.id} value={p.id}>{p.user?.username || `Patient #${p.id}`}</option>)}
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="amount">Montant</Label>
                        <Input id="amount" type="number" step="0.01" placeholder="100.00" value={formData.amount || ''} onChange={(e) => onFormChange('amount', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="due_date">Date d'échéance</Label>
                        <Input id="due_date" type="date" value={formData.due_date || ''} onChange={(e) => onFormChange('due_date', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="description">Description</Label>
                        <Input id="description" placeholder="Consultation" value={formData.description || ''} onChange={(e) => onFormChange('description', e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="status">Statut</Label>
                        <select value={formData.status || 'unpaid'} onChange={(e) => onFormChange('status', e.target.value)} className="w-full px-3 py-2 border border-input rounded-lg bg-white">
                            <option value="unpaid">Non payée</option>
                            <option value="paid">Payée</option>
                            <option value="cancelled">Annulée</option>
                        </select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Créer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function UpdateInvoiceDialog({ open, onOpenChange, formData, onFormChange, onSubmit, selectedInvoice }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Modifier Facture #{selectedInvoice?.id}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="amount">Montant</Label>
                        <Input id="amount" type="number" step="0.01" placeholder="100.00" value={formData.amount || ''} onChange={(e) => onFormChange('amount', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="status">Statut</Label>
                        <select value={formData.status || ''} onChange={(e) => onFormChange('status', e.target.value)} className="w-full px-3 py-2 border border-input rounded-lg bg-white">
                            <option value="unpaid">Non payée</option>
                            <option value="paid">Payée</option>
                            <option value="cancelled">Annulée</option>
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="description">Description</Label>
                        <Input id="description" placeholder="Consultation" value={formData.description || ''} onChange={(e) => onFormChange('description', e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Enregistrer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function CreateMedicationDialog({ open, onOpenChange, formData, onFormChange, onSubmit }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Ajouter un Médicament</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="name">Nom du Médicament</Label>
                        <Input id="name" placeholder="Aspirin" value={formData.name || ''} onChange={(e) => onFormChange('name', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="stock">Stock</Label>
                        <Input id="stock" type="number" placeholder="10" value={formData.stock || ''} onChange={(e) => onFormChange('stock', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="price">Prix (TND)</Label>
                        <Input id="price" type="number" step="0.01" placeholder="10.00" value={formData.price || ''} onChange={(e) => onFormChange('price', e.target.value)} required />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Ajouter</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function UpdateMedicationDialog({ open, onOpenChange, formData, onFormChange, onSubmit, selectedMedication }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Modifier {selectedMedication?.name}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="name">Nom du Médicament</Label>
                        <Input id="name" placeholder="Aspirin" value={formData.name || ''} onChange={(e) => onFormChange('name', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="stock">Stock</Label>
                        <Input id="stock" type="number" placeholder="10" value={formData.stock || ''} onChange={(e) => onFormChange('stock', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="price">Prix (TND)</Label>
                        <Input id="price" type="number" step="0.01" placeholder="10.00" value={formData.price || ''} onChange={(e) => onFormChange('price', e.target.value)} required />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Enregistrer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function CreateRoomDialog({ open, onOpenChange, formData, onFormChange, onSubmit }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Ajouter une Chambre</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="number">Numéro de Chambre</Label>
                        <Input id="number" placeholder="101" value={formData.number || ''} onChange={(e) => onFormChange('number', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="capacity">Capacité</Label>
                        <Input id="capacity" type="number" placeholder="1" value={formData.capacity || ''} onChange={(e) => onFormChange('capacity', e.target.value)} required />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Ajouter</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function UpdateRoomDialog({ open, onOpenChange, formData, onFormChange, onSubmit, selectedRoom }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Modifier Chambre {selectedRoom?.number}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="number">Numéro de Chambre</Label>
                        <Input id="number" placeholder="101" value={formData.number || ''} onChange={(e) => onFormChange('number', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="capacity">Capacité</Label>
                        <Input id="capacity" type="number" placeholder="1" value={formData.capacity || ''} onChange={(e) => onFormChange('capacity', e.target.value)} required />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Enregistrer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function CreatePaymentDialog({ open, onOpenChange, formData, onFormChange, onSubmit, invoices }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Enregistrer un Paiement</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="invoice">Facture</Label>
                        <select value={formData.invoice || ''} onChange={(e) => onFormChange('invoice', e.target.value)} className="w-full px-3 py-2 border border-input rounded-lg bg-white">
                            <option value="">Sélectionnez une facture</option>
                            {invoices.map(i => <option key={i.id} value={i.id}>Facture #{i.id} (${i.amount})</option>)}
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="amount">Montant Payé</Label>
                        <Input id="amount" type="number" step="0.01" placeholder="100.00" value={formData.amount || ''} onChange={(e) => onFormChange('amount', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="payment_date">Date du Paiement</Label>
                        <Input id="payment_date" type="date" value={formData.payment_date || ''} onChange={(e) => onFormChange('payment_date', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="payment_method">Méthode de Paiement</Label>
                        <select value={formData.payment_method || 'cash'} onChange={(e) => onFormChange('payment_method', e.target.value)} className="w-full px-3 py-2 border border-input rounded-lg bg-white">
                            <option value="cash">Espèces</option>
                            <option value="card">Carte</option>
                            <option value="transfer">Virement</option>
                        </select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Enregistrer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function UpdatePaymentDialog({ open, onOpenChange, formData, onFormChange, onSubmit, selectedPayment }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Modifier Paiement #{selectedPayment?.id}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="amount">Montant</Label>
                        <Input id="amount" type="number" step="0.01" placeholder="100.00" value={formData.amount || ''} onChange={(e) => onFormChange('amount', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="payment_method">Méthode de Paiement</Label>
                        <select value={formData.payment_method || ''} onChange={(e) => onFormChange('payment_method', e.target.value)} className="w-full px-3 py-2 border border-input rounded-lg bg-white">
                            <option value="cash">Espèces</option>
                            <option value="card">Carte</option>
                            <option value="transfer">Virement</option>
                        </select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Enregistrer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function CreateAdmissionDialog({ open, onOpenChange, formData, onFormChange, onSubmit, patients, rooms }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Créer une Admission</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="patient">Patient</Label>
                        <select value={formData.patient || ''} onChange={(e) => onFormChange('patient', e.target.value)} className="w-full px-3 py-2 border border-input rounded-lg bg-white">
                            <option value="">Sélectionnez un patient</option>
                            {patients.map(p => <option key={p.id} value={p.id}>{p.user?.username || `Patient #${p.id}`}</option>)}
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="room">Chambre</Label>
                        <select value={formData.room || ''} onChange={(e) => onFormChange('room', e.target.value)} className="w-full px-3 py-2 border border-input rounded-lg bg-white">
                            <option value="">Sélectionnez une chambre</option>
                            {rooms.map(r => <option key={r.id} value={r.id}>Chambre {r.number}</option>)}
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="admission_date">Date d'Admission</Label>
                        <Input id="admission_date" type="date" value={formData.admission_date || ''} onChange={(e) => onFormChange('admission_date', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="reason">Raison de l'Admission</Label>
                        <Textarea placeholder="Décrivez la raison de l'admission..." value={formData.reason || ''} onChange={(e) => onFormChange('reason', e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Créer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function UpdateAdmissionDialog({ open, onOpenChange, formData, onFormChange, onSubmit, selectedAdmission }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Modifier Admission #{selectedAdmission?.id}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="reason">Raison de l'Admission</Label>
                        <Textarea placeholder="Décrivez la raison..." value={formData.reason || ''} onChange={(e) => onFormChange('reason', e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="discharge_date">Date de Sortie (optionnel)</Label>
                        <Input id="discharge_date" type="date" value={formData.discharge_date || ''} onChange={(e) => onFormChange('discharge_date', e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Enregistrer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function CreateDispenseDialog({ open, onOpenChange, formData, onFormChange, onSubmit }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Délivrer un Médicament</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="prescription">ID de l'Ordonnance</Label>
                        <Input id="prescription" type="number" placeholder="1" value={formData.prescription || ''} onChange={(e) => onFormChange('prescription', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="medication">ID du Médicament</Label>
                        <Input id="medication" type="number" placeholder="1" value={formData.medication || ''} onChange={(e) => onFormChange('medication', e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="quantity">Quantité</Label>
                        <Input id="quantity" type="number" placeholder="1" value={formData.quantity || ''} onChange={(e) => onFormChange('quantity', e.target.value)} required />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Délivrer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function UpdateDispenseDialog({ open, onOpenChange, formData, onFormChange, onSubmit, selectedDispense }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Modifier Délivrance #{selectedDispense?.id}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="quantity">Quantité</Label>
                        <Input id="quantity" type="number" placeholder="1" value={formData.quantity || ''} onChange={(e) => onFormChange('quantity', e.target.value)} required />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Enregistrer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function ConfirmAppointmentDialog({ open, onOpenChange, formData, onFormChange, onSubmit, doctors }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Sélectionner un Médecin</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="doctor_id">Médecin</Label>
                        <select value={formData.doctor_id || ''} onChange={(e) => onFormChange('doctor_id', e.target.value)} className="w-full px-3 py-2 border border-input rounded-lg bg-white">
                            {doctors.map(d => <option key={d.id} value={d.id}>{d.user?.username} ({d.specialization || 'N/A'})</option>)}
                        </select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={onSubmit}>Confirmer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
