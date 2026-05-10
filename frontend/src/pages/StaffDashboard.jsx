import { useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api, { getAllPages } from '../api';

import { LogOut, BriefcaseMedical, Users, FileText, Pill, Bed, Plus, Pencil, Trash2, CalendarCheck, ChevronDown, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { AlertDialogComponent } from "../components/AlertDialogComponent"
import { CreateUserDialog, UpdateUserDialog, CreateInvoiceDialog, UpdateInvoiceDialog, CreateMedicationDialog, UpdateMedicationDialog, CreateRoomDialog, UpdateRoomDialog, CreatePaymentDialog, UpdatePaymentDialog, CreateAdmissionDialog, UpdateAdmissionDialog, CreateDispenseDialog, UpdateDispenseDialog, ConfirmAppointmentDialog } from "../components/DialogForms"

const StaffDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);
    const isAdmin = user?.role === 'admin';
    
    const [users, setUsers] = useState([]);
    const [patients, setPatients] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [payments, setPayments] = useState([]);
    const [medications, setMedications] = useState([]);
    const [rooms, setChambres] = useState([]);
    const [admissions, setAdmissions] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [dispenses, setDispenses] = useState([]);
    const [activeTab, setActiveTab] = useState(isAdmin ? 'users' : 'invoices');
    const [openFamilies, setOpenFamilies] = useState({
        billing: true,
        pharmacy: false,
        hospitalization: false,
    });

    // Dialog states
    const [createUserDialogOpen, setCreateUserDialogOpen] = useState(false);
    const [updateUserDialogOpen, setUpdateUserDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [createInvoiceDialogOpen, setCreateInvoiceDialogOpen] = useState(false);
    const [updateInvoiceDialogOpen, setUpdateInvoiceDialogOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [createMedicationDialogOpen, setCreateMedicationDialogOpen] = useState(false);
    const [updateMedicationDialogOpen, setUpdateMedicationDialogOpen] = useState(false);
    const [selectedMedication, setSelectedMedication] = useState(null);
    const [createRoomDialogOpen, setCreateRoomDialogOpen] = useState(false);
    const [updateRoomDialogOpen, setUpdateRoomDialogOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [createPaymentDialogOpen, setCreatePaymentDialogOpen] = useState(false);
    const [updatePaymentDialogOpen, setUpdatePaymentDialogOpen] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [createAdmissionDialogOpen, setCreateAdmissionDialogOpen] = useState(false);
    const [updateAdmissionDialogOpen, setUpdateAdmissionDialogOpen] = useState(false);
    const [selectedAdmission, setSelectedAdmission] = useState(null);
    const [createDispenseDialogOpen, setCreateDispenseDialogOpen] = useState(false);
    const [updateDispenseDialogOpen, setUpdateDispenseDialogOpen] = useState(false);
    const [selectedDispense, setSelectedDispense] = useState(null);
    const [confirmAppointmentDialogOpen, setConfirmAppointmentDialogOpen] = useState(false);
    const [selectedAppointmentToConfirm, setSelectedAppointmentToConfirm] = useState(null);
    const [eligibleDoctorsForAppt, setEligibleDoctorsForAppt] = useState([]);

    // Form states
    const [formData, setFormData] = useState({
        username: '', email: '', first_name: '', last_name: '', role: '', password: '', cin: '', phone_number: '', address: '',
        patient: '', amount: '', due_date: '', description: '', status: '', invoice: '',
        payment_date: '', payment_method: '', name: '', stock: '', price: '',
        number: '', capacity: '', room: '', admission_date: '', reason: '', discharge_date: '',
        prescription: '', medication: '', quantity: '',
    });

    const resetFormData = () => {
        setFormData({
            username: '', email: '', first_name: '', last_name: '', role: '', password: '', cin: '', phone_number: '', address: '',
            patient: '', amount: '', due_date: '', description: '', status: '', invoice: '',
            payment_date: '', payment_method: '', name: '', stock: '', price: '',
            number: '', capacity: '', room: '', admission_date: '', reason: '', discharge_date: '',
            prescription: '', medication: '', quantity: '',
        });
    };

    const handleFormChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Alert Dialog State Management
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertConfig, setAlertConfig] = useState({
        title: "Alerte",
        description: "",
        actionText: "OK",
        cancelText: null,
        isError: false,
        isSuccess: false,
        onAction: () => setAlertOpen(false),
    });

    const showAlert = (title, description, isError = false, isSuccess = false) => {
        setAlertConfig({
            title,
            description,
            actionText: "OK",
            cancelText: null,
            isError,
            isSuccess,
            onAction: () => setAlertOpen(false),
        });
        setAlertOpen(true);
    };

    const fetchData = useCallback(async () => {
        try {
            const requests = [
                getAllPages('invoices/'),
                getAllPages('payments/'),
                getAllPages('medications/'),
                getAllPages('rooms/'),
                getAllPages('admissions/'),
                getAllPages('patients/'),
                getAllPages('appointments/'),
                getAllPages('doctors/'),
                getAllPages('dispenses/'),
            ];

            if (isAdmin) {
                requests.unshift(getAllPages('users/'));
            }

            const results = await Promise.all(requests);

            if (isAdmin) {
                const [uRes, invRes, payRes, medRes, roomRes, admRes, patRes, apptRes, docRes, dispRes] = results;
                setUsers(Array.isArray(uRes) ? uRes : []);
                setInvoices(Array.isArray(invRes) ? invRes : []);
                setPayments(Array.isArray(payRes) ? payRes : []);
                setMedications(Array.isArray(medRes) ? medRes : []);
                setChambres(Array.isArray(roomRes) ? roomRes : []);
                setAdmissions(Array.isArray(admRes) ? admRes : []);
                setPatients(Array.isArray(patRes) ? patRes : []);
                setAppointments(Array.isArray(apptRes) ? apptRes : []);
                setDoctors(Array.isArray(docRes) ? docRes : []);
                setDispenses(Array.isArray(dispRes) ? dispRes : []);
            } else {
                const [invRes, payRes, medRes, roomRes, admRes, patRes, apptRes, docRes, dispRes] = results;
                setInvoices(Array.isArray(invRes) ? invRes : []);
                setPayments(Array.isArray(payRes) ? payRes : []);
                setMedications(Array.isArray(medRes) ? medRes : []);
                setChambres(Array.isArray(roomRes) ? roomRes : []);
                setAdmissions(Array.isArray(admRes) ? admRes : []);
                setPatients(Array.isArray(patRes) ? patRes : []);
                setAppointments(Array.isArray(apptRes) ? apptRes : []);
                setDoctors(Array.isArray(docRes) ? docRes : []);
                setDispenses(Array.isArray(dispRes) ? dispRes : []);
                setUsers([]);
            }
        } catch (err) {
            console.error("Error fetching data", err);
            showAlert("Erreur", "Échec du chargement des données.", true);
        }
    }, [isAdmin]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleCreateUser = async () => {
        if (!formData.username || !formData.role || !formData.password) return;
        try {
            await api.post('users/', { 
                username: formData.username, 
                role: formData.role, 
                password: formData.password, 
                cin: formData.cin || null, 
                phone_number: formData.phone_number || null 
            });
            await fetchData();
            setCreateUserDialogOpen(false);
            resetFormData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de création de l'utilisateur.", true);
        }
    };

    const handleUpdateUser = async () => {
        if (!selectedUser || !formData.role) return;
        try {
            const payload = {
                username: formData.username,
                email: formData.email,
                first_name: formData.first_name,
                last_name: formData.last_name,
                role: formData.role, 
                cin: formData.cin || null,
                phone_number: formData.phone_number || null,
                address: formData.address || null,
            };

            if (formData.password && formData.password.trim()) {
                payload.password = formData.password;
            }

            await api.patch(`users/${selectedUser.id}/`, payload);
            await fetchData();
            setUpdateUserDialogOpen(false);
            resetFormData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de mise à jour de l'utilisateur.", true);
        }
    };

    const handleDeleteUser = async (targetUser) => {
        if (!window.confirm(`Supprimer l'utilisateur ${targetUser.username} ?`)) return;
        try {
            await api.delete(`users/${targetUser.id}/`);
            await fetchData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de suppression de l'utilisateur.", true);
        }
    };

    const handleCreateInvoice = async () => {
        if (!patients.length) {
            showAlert("Alerte", "Aucun patient disponible.", true);
            return;
        }
        if (!formData.patient || !formData.amount || !formData.due_date) return;
        try {
            await api.post('invoices/', { 
                patient: formData.patient, 
                amount: formData.amount, 
                due_date: formData.due_date, 
                description: formData.description || "Consultation", 
                status: formData.status || "unpaid" 
            });
            await fetchData();
            setCreateInvoiceDialogOpen(false);
            resetFormData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de création de la facture.", true);
        }
    };

    const handleUpdateInvoice = async () => {
        if (!selectedInvoice || !formData.amount || !formData.status) return;
        try {
            await api.patch(`invoices/${selectedInvoice.id}/`, { 
                amount: formData.amount, 
                status: formData.status, 
                description: formData.description || "" 
            });
            await fetchData();
            setUpdateInvoiceDialogOpen(false);
            resetFormData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de mise à jour de la facture.", true);
        }
    };

    const handleDeleteInvoice = async (invoice) => {
        if (!window.confirm(`Supprimer la facture #${invoice.id} ?`)) return;
        try {
            await api.delete(`invoices/${invoice.id}/`);
            await fetchData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de suppression de la facture.", true);
        }
    };

    const handleCreateMedication = async () => {
        if (!formData.name || !formData.stock || !formData.price) return;
        try {
            await api.post('medications/', { 
                name: formData.name, 
                stock: formData.stock, 
                price: formData.price 
            });
            await fetchData();
            setCreateMedicationDialogOpen(false);
            resetFormData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de création du médicament.", true);
        }
    };

    const handleUpdateMedication = async () => {
        if (!selectedMedication || !formData.name || !formData.stock || !formData.price) return;
        try {
            await api.patch(`medications/${selectedMedication.id}/`, { 
                name: formData.name, 
                stock: formData.stock, 
                price: formData.price 
            });
            await fetchData();
            setUpdateMedicationDialogOpen(false);
            resetFormData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de mise à jour du médicament.", true);
        }
    };

    const handleDeleteMedication = async (med) => {
        if (!window.confirm(`Supprimer ${med.name} ?`)) return;
        try {
            await api.delete(`medications/${med.id}/`);
            await fetchData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de suppression du médicament.", true);
        }
    };

    const handleCreateRoom = async () => {
        if (!formData.number || !formData.capacity) return;
        try {
            await api.post('rooms/', { 
                number: formData.number, 
                capacity: formData.capacity 
            });
            await fetchData();
            setCreateRoomDialogOpen(false);
            resetFormData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de création de la chambre.", true);
        }
    };

    const handleUpdateRoom = async () => {
        if (!selectedRoom || !formData.number || !formData.capacity) return;
        try {
            await api.patch(`rooms/${selectedRoom.id}/`, { 
                number: formData.number, 
                capacity: formData.capacity 
            });
            await fetchData();
            setUpdateRoomDialogOpen(false);
            resetFormData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de mise à jour de la chambre.", true);
        }
    };

    const handleDeleteRoom = async (room) => {
        if (!window.confirm(`Supprimer la chambre ${room.number} ?`)) return;
        try {
            await api.delete(`rooms/${room.id}/`);
            await fetchData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de suppression de la chambre.", true);
        }
    };

    const handleCreatePayment = async () => {
        if (!invoices.length) {
            showAlert("Alerte", "Aucune facture disponible.", true);
            return;
        }
        if (!formData.invoice || !formData.amount || !formData.payment_date) return;
        try {
            await api.post('payments/', { 
                invoice: formData.invoice, 
                amount: formData.amount, 
                payment_date: formData.payment_date, 
                payment_method: formData.payment_method || "cash" 
            });
            await fetchData();
            setCreatePaymentDialogOpen(false);
            resetFormData();
            showAlert("Succès", "Paiement enregistré avec succès.", false, true);
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de création du paiement.", true);
        }
    };

    const handleUpdatePayment = async () => {
        if (!selectedPayment || !formData.amount || !formData.payment_method) return;
        try {
            await api.patch(`payments/${selectedPayment.id}/`, { 
                amount: formData.amount, 
                payment_method: formData.payment_method 
            });
            await fetchData();
            setUpdatePaymentDialogOpen(false);
            resetFormData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de mise à jour du paiement.", true);
        }
    };

    const handleDeletePayment = async (payment) => {
        if (!window.confirm(`Supprimer le paiement #${payment.id} ?`)) return;
        try {
            await api.delete(`payments/${payment.id}/`);
            await fetchData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de suppression du paiement.", true);
        }
    };

    const handleCreateAdmission = async () => {
        if (!patients.length) {
            showAlert("Alerte", "Aucun patient disponible.", true);
            return;
        }
        if (!rooms.length) {
            showAlert("Alerte", "Aucune chambre disponible.", true);
            return;
        }
        if (!formData.patient || !formData.room || !formData.admission_date) return;
        try {
            await api.post('admissions/', { 
                patient: formData.patient, 
                room: formData.room, 
                admission_date: formData.admission_date, 
                reason: formData.reason || "Hospitalisation" 
            });
            await fetchData();
            setCreateAdmissionDialogOpen(false);
            resetFormData();
            showAlert("Succès", "Admission créée avec succès.", false, true);
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de création de l'admission.", true);
        }
    };

    const handleUpdateAdmission = async () => {
        if (!selectedAdmission || !formData.reason) return;
        try {
            await api.patch(`admissions/${selectedAdmission.id}/`, { 
                reason: formData.reason, 
                discharge_date: formData.discharge_date || null 
            });
            await fetchData();
            setUpdateAdmissionDialogOpen(false);
            resetFormData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de mise à jour de l'admission.", true);
        }
    };

    const handleDeleteAdmission = async (admission) => {
        if (!window.confirm(`Supprimer l'admission #${admission.id} ?`)) return;
        try {
            await api.delete(`admissions/${admission.id}/`);
            await fetchData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de suppression de l'admission.", true);
        }
    };

    const handleCreateDispense = async () => {
        if (!formData.prescription || !formData.medication || !formData.quantity) return;
        try {
            await api.post('dispenses/', { 
                prescription: formData.prescription, 
                medication: formData.medication, 
                quantity: parseInt(formData.quantity) 
            });
            await fetchData();
            setCreateDispenseDialogOpen(false);
            resetFormData();
            showAlert("Succès", "Délivrance de médicament créée avec succès.", false, true);
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de création de la délivrance.", true);
        }
    };

    const handleUpdateDispense = async () => {
        if (!selectedDispense || !formData.quantity) return;
        try {
            await api.patch(`dispenses/${selectedDispense.id}/`, { 
                quantity: parseInt(formData.quantity) 
            });
            await fetchData();
            setUpdateDispenseDialogOpen(false);
            resetFormData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de mise à jour de la délivrance.", true);
        }
    };

    const handleDeleteDispense = async (dispense) => {
        if (!window.confirm(`Supprimer la délivrance #${dispense.id} ?`)) return;
        try {
            await api.delete(`dispenses/${dispense.id}/`);
            await fetchData();
        } catch (err) {
            showAlert("Erreur", err.response?.data?.detail || "Échec de suppression de la délivrance.", true);
        }
    };

    const getPatientName = (patientId) => {
        const p = patients.find((it) => String(it.id) === String(patientId));
        return p?.user?.username || `Patient #${patientId}`;
    };

    const getDoctorLabel = (doctorId) => {
        const d = doctors.find((it) => String(it.id) === String(doctorId));
        if (!d) return `Dr #${doctorId}`;
        const spec = d.specialization ? ` (${d.specialization})` : '';
        return `${d.user?.username || `Dr #${doctorId}`}${spec}`;
    };

    const handleConfirmAppointment = async (appointment) => {
        const requested = (appointment.requested_specialty || '').trim();
        try {
            await api.post(`appointments/${appointment.id}/confirm/`, {});
            await fetchData();
            showAlert("Succès", "Rendez-vous confirmé (patient de retour affecté automatiquement).", false, true);
        } catch (err) {
            const detail = err.response?.data?.detail || "";
            if (!detail.toLowerCase().includes('doctor_id is required')) {
                showAlert("Erreur", detail || "Échec de confirmation du rendez-vous.", true);
                return;
            }

            let eligibleDoctors = doctors.filter((d) => d.available !== false);
            if (requested) {
                const req = requested.toLowerCase();
                eligibleDoctors = eligibleDoctors.filter((d) => {
                    const spec = (d.specialization || '').toLowerCase();
                    return spec.includes(req) || req.includes(spec);
                });
            }

            if (!eligibleDoctors.length) {
                showAlert("Alerte", "Aucun médecin disponible pour la spécialité demandée.", true);
                return;
            }

            setSelectedAppointmentToConfirm(appointment);
            setEligibleDoctorsForAppt(eligibleDoctors);
            handleFormChange('doctor_id', String(eligibleDoctors[0].id));
            setConfirmAppointmentDialogOpen(true);
        }
    };

    const handleConfirmAppointmentSubmit = async () => {
        if (!selectedAppointmentToConfirm || !formData.doctor_id) return;
        try {
            await api.post(`appointments/${selectedAppointmentToConfirm.id}/confirm/`, { doctor_id: formData.doctor_id });
            await fetchData();
            setConfirmAppointmentDialogOpen(false);
            showAlert("Succès", "Rendez-vous confirmé.", false, true);
            resetFormData();
        } catch (confirmErr) {
            showAlert("Erreur", confirmErr.response?.data?.detail || "Échec de confirmation du rendez-vous.", true);
        }
    };

    const familyClassName = (tabs) =>
        `w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${tabs.some((tab) => tab.value === activeTab)
            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
            : 'text-emerald-200 hover:bg-emerald-900 hover:text-white'
        }`;

    const toggleFamily = (familyName, defaultTab) => {
        setOpenFamilies((current) => {
            const isOpen = !!current[familyName];
            if (isOpen) {
                return {};
            }
            return { [familyName]: true };
        });

        if (defaultTab) {
            setActiveTab(defaultTab);
        }
    };

    const sidebarFamilySection = (familyName, title, icon, tabs, defaultTab) => {
        const Icon = icon;

        return (
            <div className="space-y-1">
                <button onClick={() => toggleFamily(familyName, defaultTab)} className={familyClassName(tabs)}>
                    <span className="flex items-center gap-3">
                        <Icon className="w-5 h-5" /> {title}
                    </span>
                    {openFamilies[familyName] ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                {openFamilies[familyName] && (
                    <div className="ml-4 space-y-1 border-l border-emerald-900/70 pl-3">
                        {tabs.map((tab) => (
                            <button
                                key={tab.value}
                                onClick={() => setActiveTab(tab.value)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${activeTab === tab.value ? 'text-white font-semibold' : 'text-emerald-200 hover:text-white hover:bg-emerald-900/30'}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* Sidebar */}
            <div className="w-72 bg-emerald-950 border-r border-emerald-900 flex flex-col hidden md:flex text-emerald-50 shadow-xl z-20">
                <div className="h-20 flex items-center px-6 border-b border-emerald-900/50 bg-emerald-950/80 backdrop-blur-sm">
                    <BriefcaseMedical className="w-8 h-8 text-emerald-400 mr-3" />
                    <span className="font-bold text-xl tracking-tight text-white">Medisync Admin</span>
                </div>
                
                <div className="p-6">
                    <div className="flex items-center gap-4 mb-8 bg-emerald-900/40 p-4 rounded-2xl border border-emerald-800/50 shadow-inner text-white">
                        <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-300 font-bold border border-emerald-500/30 text-lg">
                            {user?.username?.[0]?.toUpperCase()}
                        </div>
                        <div>
                            <p className="text-base font-semibold">{user?.username}</p>
                            <p className="text-xs text-emerald-300">Admin de l'Hôpital</p>
                        </div>
                    </div>

                    <nav className="space-y-2">
                        {isAdmin && (
                            <button 
                                onClick={() => setActiveTab('users')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'users' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20' : 'text-emerald-200 hover:bg-emerald-900 hover:text-white'}`}>
                                <Users className="w-5 h-5" /> Utilisateurs & Personnel
                            </button>
                        )}
                        <button 
                            onClick={() => setActiveTab('appointments')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'appointments' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20' : 'text-emerald-200 hover:bg-emerald-900 hover:text-white'}`}>
                            <CalendarCheck className="w-5 h-5" /> Rendez-vous en attente
                        </button>
                        {sidebarFamilySection('billing', 'Facturation', FileText, [
                            { value: 'invoices', label: 'Factures' },
                            { value: 'payments', label: 'Paiements' },
                        ], 'invoices')}
                        {sidebarFamilySection('pharmacy', 'Pharmacie', Pill, [
                            { value: 'pharmacy', label: 'Médicaments' },
                            { value: 'dispenses', label: 'Délivrance de Médicaments' },
                        ], 'pharmacy')}
                        {sidebarFamilySection('hospitalization', 'Hospitalisation', Bed, [
                            { value: 'wards', label: 'Services & Chambres' },
                            { value: 'admissions', label: 'Admissions' },
                        ], 'wards')}
                    </nav>
                </div>
                
                <div className="mt-auto p-6">
                    <button onClick={() => { logout(); navigate('/login'); }} className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-red-300 hover:bg-red-950/50 hover:text-red-200 border border-transparent hover:border-red-900/50 rounded-xl transition-all">
                        <LogOut className="w-5 h-5" /> Déconnexion Sécurisée
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto relative scroll-smooth bg-slate-50">
                <div className="p-6 md:p-10 max-w-6xl mx-auto relative z-0">
                    <div className="space-y-8 animate-in mt-2 fade-in zoom-in duration-500">
                        
                        {activeTab === 'users' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Annuaire des Utilisateurs</h2>
                                    <button onClick={() => setCreateUserDialogOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700">
                                        <Plus className="w-4 h-4" /> Ajouter utilisateur
                                    </button>
                                </div>
                                <Card className="border-slate-200 shadow-sm">
                                    <CardContent className="p-0">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-slate-100/50 text-slate-500 border-b border-slate-200">
                                                    <tr>
                                                        <th className="px-6 py-4 font-medium">Nom d'utilisateur</th>
                                                        <th className="px-6 py-4 font-medium">Email</th>
                                                        <th className="px-6 py-4 font-medium">Rôle</th>
                                                        <th className="px-6 py-4 font-medium">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-200">
                                                    {users.map(u => (
                                                        <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                                                            <td className="px-6 py-4 font-medium text-slate-900">{u.username}</td>
                                                            <td className="px-6 py-4 text-slate-500">{u.email}</td>
                                                            <td className="px-6 py-4">
                                                                <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200">
                                                                    {u.role.toUpperCase()}
                                                                </Badge>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <div className="flex gap-2">
                                                                    <button onClick={() => { setSelectedUser(u); setFormData({ username: u.username || '', email: u.email || '', first_name: u.first_name || '', last_name: u.last_name || '', role: u.role || '', password: '', cin: u.cin || '', phone_number: u.phone_number || '', address: u.address || '' }); setUpdateUserDialogOpen(true); }} className="p-2 rounded hover:bg-slate-100"><Pencil className="w-4 h-4" /></button>
                                                                    <button onClick={() => handleDeleteUser(u)} className="p-2 rounded hover:bg-red-100 text-red-700"><Trash2 className="w-4 h-4" /></button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {users.length === 0 && (
                                                        <tr><td colSpan="4" className="px-6 py-8 text-center text-slate-500">Aucun utilisateur trouvé.</td></tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'appointments' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Rendez-vous en attente</h2>
                                </div>
                                <Card className="border-slate-200 shadow-sm">
                                    <CardContent className="p-0">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-slate-100/50 text-slate-500 border-b border-slate-200">
                                                    <tr>
                                                        <th className="px-6 py-4 font-medium">ID</th>
                                                        <th className="px-6 py-4 font-medium">Patient</th>
                                                        <th className="px-6 py-4 font-medium">Date</th>
                                                        <th className="px-6 py-4 font-medium">Spécialité</th>
                                                        <th className="px-6 py-4 font-medium">Médecin actuel</th>
                                                        <th className="px-6 py-4 font-medium">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-200">
                                                    {appointments
                                                        .filter((a) => a.status === 'pending')
                                                        .map((a) => (
                                                            <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                                                                <td className="px-6 py-4 font-medium text-slate-900">#{a.id}</td>
                                                                <td className="px-6 py-4 text-slate-700">{getPatientName(a.patient)}</td>
                                                                <td className="px-6 py-4 text-slate-600">{new Date(a.date_time).toLocaleString()}</td>
                                                                <td className="px-6 py-4 text-slate-600">{a.requested_specialty || 'N/A'}</td>
                                                                <td className="px-6 py-4 text-slate-600">{a.doctor ? getDoctorLabel(a.doctor) : 'Nouveau patient'}</td>
                                                                <td className="px-6 py-4">
                                                                    <button
                                                                        onClick={() => handleConfirmAppointment(a)}
                                                                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                                                                    >
                                                                        Confirmer
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    {appointments.filter((a) => a.status === 'pending').length === 0 && (
                                                        <tr><td colSpan="6" className="px-6 py-8 text-center text-slate-500">Aucun rendez-vous en attente.</td></tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'invoices' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Factures</h2>
                                    <button onClick={() => { resetFormData(); setCreateInvoiceDialogOpen(true); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700">
                                        <Plus className="w-4 h-4" /> Ajouter facture
                                    </button>
                                </div>
                                <Card className="border-slate-200 shadow-sm">
                                    <CardContent className="p-0">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-slate-100/50 text-slate-500 border-b border-slate-200">
                                                    <tr>
                                                        <th className="px-6 py-4 font-medium">ID</th>
                                                        <th className="px-6 py-4 font-medium">Montant</th>
                                                        <th className="px-6 py-4 font-medium">Statut</th>
                                                        <th className="px-6 py-4 font-medium">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-200">
                                                    {invoices.map(inv => (
                                                        <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                                                            <td className="px-6 py-4 font-medium text-slate-900">#{inv.id}</td>
                                                            <td className="px-6 py-4 text-slate-600">${inv.amount}</td>
                                                            <td className="px-6 py-4">
                                                                <Badge variant="secondary" className={inv.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}>
                                                                    {inv.status.toUpperCase()}
                                                                </Badge>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <div className="flex gap-2">
                                                                    <button onClick={() => { setSelectedInvoice(inv); setFormData({ amount: inv.amount, status: inv.status, description: inv.description || '', invoice: inv.id }); setUpdateInvoiceDialogOpen(true); }} className="p-2 rounded hover:bg-slate-100"><Pencil className="w-4 h-4" /></button>
                                                                    <button onClick={() => handleDeleteInvoice(inv)} className="p-2 rounded hover:bg-red-100 text-red-700"><Trash2 className="w-4 h-4" /></button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {invoices.length === 0 && (
                                                        <tr><td colSpan="4" className="px-6 py-8 text-center text-slate-500">Aucune facture trouvée.</td></tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'pharmacy' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Médicaments</h2>
                                    <button onClick={() => { resetFormData(); setCreateMedicationDialogOpen(true); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700">
                                        <Plus className="w-4 h-4" /> Ajouter médicament
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {medications.map(med => (
                                        <Card key={med.id} className="hover:shadow-md transition-shadow border-slate-200">
                                            <CardHeader className="pb-2">
                                                <CardTitle className="text-lg">{med.name}</CardTitle>
                                                <CardDescription className="text-base text-slate-900 font-semibold">${med.price}</CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                                                    <span className="text-sm text-slate-500">Stock Disponible</span>
                                                    <Badge variant="outline" className={med.stock > 10 ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-red-700 bg-red-50 border-red-200'}>
                                                        {med.stock} unités
                                                    </Badge>
                                                </div>
                                                <div className="mt-3 flex gap-2 justify-end">
                                                    <button onClick={() => { setSelectedMedication(med); setFormData({ name: med.name, stock: med.stock, price: med.price }); setUpdateMedicationDialogOpen(true); }} className="p-2 rounded hover:bg-slate-100"><Pencil className="w-4 h-4" /></button>
                                                    <button onClick={() => handleDeleteMedication(med)} className="p-2 rounded hover:bg-red-100 text-red-700"><Trash2 className="w-4 h-4" /></button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                    {medications.length === 0 && (
                                        <p className="text-slate-500 col-span-full">Aucun médicament trouvé.</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'wards' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Services & Chambres</h2>
                                    <button onClick={() => { resetFormData(); setCreateRoomDialogOpen(true); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700">
                                        <Plus className="w-4 h-4" /> Ajouter chambre
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {rooms.map(room => (
                                        <Card key={room.id} className="hover:shadow-md transition-shadow border-slate-200 bg-emerald-50/30">
                                            <CardContent className="p-6 text-center space-y-4">
                                                <div className="w-16 h-16 mx-auto bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                                                    <Bed className="w-8 h-8" />
                                                </div>
                                                <div>
                                                    <h4 className="text-xl font-bold text-slate-900">Chambre {room.number}</h4>
                                                    <p className="text-slate-500 mt-1">Capacité : {room.capacity}</p>
                                                </div>
                                                <div className="flex gap-2 justify-center">
                                                    <button onClick={() => { setSelectedRoom(room); setFormData({ number: room.number, capacity: room.capacity }); setUpdateRoomDialogOpen(true); }} className="p-2 rounded hover:bg-slate-100"><Pencil className="w-4 h-4" /></button>
                                                    <button onClick={() => handleDeleteRoom(room)} className="p-2 rounded hover:bg-red-100 text-red-700"><Trash2 className="w-4 h-4" /></button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                    {rooms.length === 0 && (
                                        <p className="text-slate-500 col-span-full">Aucune chambre trouvée.</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'payments' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Gestion des Paiements</h2>
                                    <button onClick={() => { resetFormData(); setCreatePaymentDialogOpen(true); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700">
                                        <Plus className="w-4 h-4" /> Enregistrer paiement
                                    </button>
                                </div>
                                <Card className="border-slate-200 shadow-sm">
                                    <CardContent className="p-0">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-slate-100/50 text-slate-500 border-b border-slate-200">
                                                    <tr>
                                                        <th className="px-6 py-4 font-medium">ID</th>
                                                        <th className="px-6 py-4 font-medium">Facture</th>
                                                        <th className="px-6 py-4 font-medium">Montant</th>
                                                        <th className="px-6 py-4 font-medium">Méthode</th>
                                                        <th className="px-6 py-4 font-medium">Date</th>
                                                        <th className="px-6 py-4 font-medium">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-200">
                                                    {payments.map(payment => (
                                                        <tr key={payment.id} className="hover:bg-slate-50/50 transition-colors">
                                                            <td className="px-6 py-4 font-medium text-slate-900">#{payment.id}</td>
                                                            <td className="px-6 py-4 text-slate-600">Facture #{payment.invoice}</td>
                                                            <td className="px-6 py-4 text-slate-600">${payment.amount}</td>
                                                            <td className="px-6 py-4 text-slate-600">{payment.payment_method || 'N/A'}</td>
                                                            <td className="px-6 py-4 text-slate-600">{new Date(payment.payment_date).toLocaleDateString()}</td>
                                                            <td className="px-6 py-4">
                                                                <div className="flex gap-2">
                                                                    <button onClick={() => { setSelectedPayment(payment); setFormData({ amount: payment.amount, payment_method: payment.payment_method || '', invoice: payment.invoice }); setUpdatePaymentDialogOpen(true); }} className="p-2 rounded hover:bg-slate-100"><Pencil className="w-4 h-4" /></button>
                                                                    <button onClick={() => handleDeletePayment(payment)} className="p-2 rounded hover:bg-red-100 text-red-700"><Trash2 className="w-4 h-4" /></button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {payments.length === 0 && (
                                                        <tr><td colSpan="6" className="px-6 py-8 text-center text-slate-500">Aucun paiement trouvé.</td></tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'admissions' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Gestion des Admissions</h2>
                                    <button onClick={() => { resetFormData(); setCreateAdmissionDialogOpen(true); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700">
                                        <Plus className="w-4 h-4" /> Nouvelle admission
                                    </button>
                                </div>
                                <Card className="border-slate-200 shadow-sm">
                                    <CardContent className="p-0">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-slate-100/50 text-slate-500 border-b border-slate-200">
                                                    <tr>
                                                        <th className="px-6 py-4 font-medium">ID</th>
                                                        <th className="px-6 py-4 font-medium">Patient</th>
                                                        <th className="px-6 py-4 font-medium">Chambre</th>
                                                        <th className="px-6 py-4 font-medium">Raison</th>
                                                        <th className="px-6 py-4 font-medium">Date d'admission</th>
                                                        <th className="px-6 py-4 font-medium">Sortie</th>
                                                        <th className="px-6 py-4 font-medium">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-200">
                                                    {admissions.map(admission => (
                                                        <tr key={admission.id} className="hover:bg-slate-50/50 transition-colors">
                                                            <td className="px-6 py-4 font-medium text-slate-900">#{admission.id}</td>
                                                            <td className="px-6 py-4 text-slate-600">{getPatientName(admission.patient)}</td>
                                                            <td className="px-6 py-4 text-slate-600">Chambre {rooms.find(r => r.id === admission.room)?.number || admission.room}</td>
                                                            <td className="px-6 py-4 text-slate-600">{admission.reason}</td>
                                                            <td className="px-6 py-4 text-slate-600">{new Date(admission.admission_date).toLocaleDateString()}</td>
                                                            <td className="px-6 py-4 text-slate-600">{admission.discharge_date ? new Date(admission.discharge_date).toLocaleDateString() : 'En cours'}</td>
                                                            <td className="px-6 py-4">
                                                                <div className="flex gap-2">
                                                                    <button onClick={() => { setSelectedAdmission(admission); setFormData({ patient: admission.patient, room: admission.room, reason: admission.reason, admission_date: admission.admission_date, discharge_date: admission.discharge_date || '' }); setUpdateAdmissionDialogOpen(true); }} className="p-2 rounded hover:bg-slate-100"><Pencil className="w-4 h-4" /></button>
                                                                    <button onClick={() => handleDeleteAdmission(admission)} className="p-2 rounded hover:bg-red-100 text-red-700"><Trash2 className="w-4 h-4" /></button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {admissions.length === 0 && (
                                                        <tr><td colSpan="7" className="px-6 py-8 text-center text-slate-500">Aucune admission trouvée.</td></tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'dispenses' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Délivrance de Médicaments</h2>
                                    <button onClick={() => { resetFormData(); setCreateDispenseDialogOpen(true); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700">
                                        <Plus className="w-4 h-4" /> Délivrer Médicament
                                    </button>
                                </div>
                                <Card className="border-slate-200 shadow-sm">
                                    <CardContent className="p-0">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-slate-100/50 text-slate-500 border-b border-slate-200">
                                                    <tr>
                                                        <th className="px-6 py-4 font-medium">ID</th>
                                                        <th className="px-6 py-4 font-medium">Ordonnance</th>
                                                        <th className="px-6 py-4 font-medium">Médicament</th>
                                                        <th className="px-6 py-4 font-medium">Quantité</th>
                                                        <th className="px-6 py-4 font-medium">Date de Délivrance (Auto.)</th>
                                                        <th className="px-6 py-4 font-medium">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-200">
                                                    {dispenses.map(dispense => (
                                                        <tr key={dispense.id} className="hover:bg-slate-50/50 transition-colors">
                                                            <td className="px-6 py-4 font-medium text-slate-900">#{dispense.id}</td>
                                                            <td className="px-6 py-4 text-slate-600">Ord. #{dispense.prescription}</td>
                                                            <td className="px-6 py-4 text-slate-600">{medications.find(m => m.id === dispense.medication)?.name || `Med #${dispense.medication}`}</td>
                                                            <td className="px-6 py-4 text-slate-600">{dispense.quantity} unités</td>
                                                            <td className="px-6 py-4 text-slate-600">{new Date(dispense.dispensed_at).toLocaleDateString()}</td>
                                                            <td className="px-6 py-4">
                                                                <div className="flex gap-2">
                                                                    <button onClick={() => { setSelectedDispense(dispense); setFormData({ quantity: dispense.quantity, prescription: dispense.prescription, medication: dispense.medication }); setUpdateDispenseDialogOpen(true); }} className="p-2 rounded hover:bg-slate-100"><Pencil className="w-4 h-4" /></button>
                                                                    <button onClick={() => handleDeleteDispense(dispense)} className="p-2 rounded hover:bg-red-100 text-red-700"><Trash2 className="w-4 h-4" /></button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {dispenses.length === 0 && (
                                                        <tr><td colSpan="6" className="px-6 py-8 text-center text-slate-500">Aucune délivrance trouvée.</td></tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                    </div>
                </div>
            </main>

            {/* Dialogs */}
            <CreateUserDialog open={createUserDialogOpen} onOpenChange={setCreateUserDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleCreateUser} />
            <UpdateUserDialog open={updateUserDialogOpen} onOpenChange={setUpdateUserDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleUpdateUser} selectedUser={selectedUser} />
            <CreateInvoiceDialog open={createInvoiceDialogOpen} onOpenChange={setCreateInvoiceDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleCreateInvoice} patients={patients} />
            <UpdateInvoiceDialog open={updateInvoiceDialogOpen} onOpenChange={setUpdateInvoiceDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleUpdateInvoice} selectedInvoice={selectedInvoice} />
            <CreateMedicationDialog open={createMedicationDialogOpen} onOpenChange={setCreateMedicationDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleCreateMedication} />
            <UpdateMedicationDialog open={updateMedicationDialogOpen} onOpenChange={setUpdateMedicationDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleUpdateMedication} selectedMedication={selectedMedication} />
            <CreateRoomDialog open={createRoomDialogOpen} onOpenChange={setCreateRoomDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleCreateRoom} />
            <UpdateRoomDialog open={updateRoomDialogOpen} onOpenChange={setUpdateRoomDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleUpdateRoom} selectedRoom={selectedRoom} />
            <CreatePaymentDialog open={createPaymentDialogOpen} onOpenChange={setCreatePaymentDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleCreatePayment} invoices={invoices} />
            <UpdatePaymentDialog open={updatePaymentDialogOpen} onOpenChange={setUpdatePaymentDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleUpdatePayment} selectedPayment={selectedPayment} />
            <CreateAdmissionDialog open={createAdmissionDialogOpen} onOpenChange={setCreateAdmissionDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleCreateAdmission} patients={patients} rooms={rooms} />
            <UpdateAdmissionDialog open={updateAdmissionDialogOpen} onOpenChange={setUpdateAdmissionDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleUpdateAdmission} selectedAdmission={selectedAdmission} />
            <CreateDispenseDialog open={createDispenseDialogOpen} onOpenChange={setCreateDispenseDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleCreateDispense} />
            <UpdateDispenseDialog open={updateDispenseDialogOpen} onOpenChange={setUpdateDispenseDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleUpdateDispense} selectedDispense={selectedDispense} />
            <ConfirmAppointmentDialog open={confirmAppointmentDialogOpen} onOpenChange={setConfirmAppointmentDialogOpen} formData={formData} onFormChange={handleFormChange} onSubmit={handleConfirmAppointmentSubmit} doctors={eligibleDoctorsForAppt} />
            
            {/* Alert Dialog */}
            <AlertDialogComponent 
                open={alertOpen} 
                onOpenChange={setAlertOpen}
                title={alertConfig.title}
                description={alertConfig.description}
                actionText={alertConfig.actionText}
                cancelText={alertConfig.cancelText}
                onAction={alertConfig.onAction}
                onCancel={() => setAlertOpen(false)}
                isError={alertConfig.isError}
                isSuccess={alertConfig.isSuccess}
            />
        </div>
    );
};

export default StaffDashboard;
