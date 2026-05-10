import { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getAllPages } from '../api';
import { AuthContext } from '../context/AuthContext';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Calendar, Clock, FileText, CheckCircle2, XCircle, User, Activity, CalendarDays, Plus, Paperclip } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertDialogComponent } from "../components/AlertDialogComponent"

const PatientDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);
    const [appointments, setAppointments] = useState([]);
    const [records, setRecords] = useState([]);
    const [activeTab, setActiveTab] = useState('appointments');
    
    // Booking State
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
    const [newApptReason, setNewApptReason] = useState('');
    const [requestedSpecialty, setRequestedSpecialty] = useState('General');
    const [recordSearch, setRecordSearch] = useState('');
    const [recordDocTypeFilter, setRecordDocTypeFilter] = useState('all');
    const [signedOnly, setSignedOnly] = useState(false);
    const [isBooking, setIsBooking] = useState(false);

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

    useEffect(() => {
        fetchPatientData();
    }, []);

    const fetchPatientData = async () => {
        try {
            const appts = await getAllPages('appointments/');
            setAppointments(Array.isArray(appts) ? appts : []);

            const recs = await getAllPages('medical-records/');
            setRecords(Array.isArray(recs) ? recs : []);
        } catch (err) {
            console.error("Error fetching patient data", err);
        }
    };

    const handleCreateAppointment = async (e) => {
        e.preventDefault();
        if (!selectedTimeSlot || !newApptReason) return;
        
        setIsBooking(true);
        // Combine date and time
        const [hours, minutes] = selectedTimeSlot.split(':');
        const appointmentDate = new Date(selectedDate);
        appointmentDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);

        try {
            await api.post('appointments/', {
                date_time: appointmentDate.toISOString(),
                reason: newApptReason,
                requested_specialty: requestedSpecialty
            });
            await fetchPatientData();
            setSelectedTimeSlot(null);
            setNewApptReason('');
            setRequestedSpecialty('General');
            setActiveTab('appointments');
        } catch (err) {
            console.error(err);
            showAlert("Erreur", "Échec de la programmation. Vérifiez le serveur.", true);
        } finally {
            setIsBooking(false);
        }
    };

    const handleCancelBooking = async (id) => {
        if (!window.confirm("Êtes-vous sûr de vouloir annuler ce rendez-vous ?")) return;
        try {
            await api.patch(`appointments/${id}/`, { status: 'cancelled' });
            await fetchPatientData();
        } catch (err) {
            console.error(err);
            showAlert("Erreur", "Échec de l'annulation du rendez-vous.", true);
        }
    };

    // Calendar generation logic
    const generateNextDays = (numDays) => {
        const days = [];
        for (let i = 0; i < numDays; i++) {
            const d = new Date();
            d.setDate(d.getDate() + i);
            days.push(d);
        }
        return days;
    };

    const generateTimeSlots = () => {
        const slots = [];
        let cur = new Date();
        cur.setHours(9, 0, 0, 0); // Start at 9:00 AM
        const end = new Date();
        end.setHours(17, 0, 0, 0); // End at 5:00 PM

        while (cur < end) {
            const timeString = cur.toTimeString().slice(0, 5); // HH:MM
            slots.push(timeString);
            cur.setMinutes(cur.getMinutes() + 40); // 40 min intervals
        }
        return slots;
    };

    const nextDays = generateNextDays(7);
    const timeSlots = generateTimeSlots();

    // Check if a specific slot on the selected date is already booked
    const isSlotBooked = (timeStr) => {
        return appointments.some(app => {
            const appDate = new Date(app.date_time);
            return (
                appDate.getFullYear() === selectedDate.getFullYear() &&
                appDate.getMonth() === selectedDate.getMonth() &&
                appDate.getDate() === selectedDate.getDate() &&
                appDate.toTimeString().slice(0, 5) === timeStr
            );
        });
    };

    const canCancelAppointment = (app) => {
        const appDate = new Date(app.date_time);
        return ['pending', 'scheduled'].includes(app.status) && appDate > new Date();
    };

    const getFilteredDocuments = (record) => {
        const docs = Array.isArray(record.documents) ? record.documents : [];
        return docs.filter((doc) => {
            const byType = recordDocTypeFilter === 'all' || doc.document_type === recordDocTypeFilter;
            const bySigned = !signedOnly || doc.is_signed_report;
            const q = recordSearch.trim().toLowerCase();
            const byQuery =
                !q ||
                (doc.title || '').toLowerCase().includes(q) ||
                (doc.category || '').toLowerCase().includes(q) ||
                (doc.document_type || '').toLowerCase().includes(q);
            return byType && bySigned && byQuery;
        });
    };

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* Sidebar */}
            <div className="w-72 bg-teal-900 border-r border-teal-800 flex flex-col hidden md:flex text-teal-50 shadow-xl z-20">
                <div className="h-20 flex items-center px-6 border-b border-teal-800/50 bg-teal-950/50 backdrop-blur-sm">
                    <Activity className="w-8 h-8 text-teal-400 mr-3" />
                    <span className="font-bold text-xl tracking-tight text-white">Medisync</span>
                </div>
                
                <div className="p-6">
                    <div className="flex items-center gap-4 mb-8 bg-teal-800/40 p-4 rounded-2xl border border-teal-700/50 backdrop-blur-sm shadow-inner text-white">
                        <div className="w-12 h-12 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-300 font-bold border border-teal-500/30">
                            {user?.username?.[0]?.toUpperCase()}
                        </div>
                        <div>
                            <p className="text-base font-semibold">{user?.username}</p>
                            <p className="text-xs text-teal-300">Portail Patient</p>
                        </div>
                    </div>

                    <nav className="space-y-2">
                        <button 
                            onClick={() => setActiveTab('appointments')} 
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'appointments' ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20' : 'text-teal-200 hover:bg-teal-800 hover:text-white'}`}
                        >
                            <CalendarDays className="w-5 h-5" /> Mes Rendez-vous
                        </button>
                        <button 
                            onClick={() => setActiveTab('new-appointment')} 
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'new-appointment' ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20' : 'text-teal-200 hover:bg-teal-800 hover:text-white'}`}
                        >
                            <Plus className="w-5 h-5" /> Prendre Rendez-vous
                        </button>
                        <button 
                            onClick={() => setActiveTab('records')} 
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'records' ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20' : 'text-teal-200 hover:bg-teal-800 hover:text-white'}`}
                        >
                            <FileText className="w-5 h-5" /> Dossiers Médicaux
                        </button>
                    </nav>
                </div>
                
                <div className="mt-auto p-6">
                    <button onClick={() => { logout(); navigate('/login'); }} className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-red-300 hover:bg-red-400/10 hover:text-red-200 border border-transparent hover:border-red-400/20 rounded-xl transition-all">
                        <LogOut className="w-5 h-5" /> Déconnexion Sécurisée
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto relative scroll-smooth">
                <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-teal-100/50 to-transparent -z-10 pointer-events-none"></div>
                <div className="p-6 md:p-10 max-w-6xl mx-auto relative z-0">
                    <AnimatePresence mode="wait">
                        <motion.div 
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {activeTab === 'appointments' && (
                                <div className="space-y-8">
                                    <div>
                                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Vos Rendez-vous</h1>
                                        <p className="text-slate-500 mt-2 text-lg">Gérez vos prochaines visites et votre emploi du temps médical.</p>
                                    </div>
                                    <div className="grid gap-6">
                                        {appointments.length === 0 ? (
                                            <Card className="border-dashed bg-slate-50/50 border-2 border-slate-200">
                                                <CardContent className="flex flex-col items-center justify-center p-16 text-center">
                                                    <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center mb-6">
                                                        <Calendar className="w-10 h-10 text-teal-600" />
                                                    </div>
                                                    <h3 className="text-xl font-semibold text-slate-900">Aucun rendez-vous à venir</h3>
                                                    <p className="text-slate-500 mt-2 max-w-sm mx-auto">Vous n'avez aucun rendez-vous programmé pour l'instant. Prenez-en un si vous devez consulter un médecin.</p>
                                                    <button onClick={() => setActiveTab('new-appointment')} className="mt-8 px-6 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition font-medium shadow-sm">
                                                        Prendre un Rendez-vous
                                                    </button>
                                                </CardContent>
                                            </Card>
                                        ) : (
                                            appointments.map((app, i) => (
                                                <motion.div key={app.id} initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay: i*0.05}}>
                                                    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border-slate-200/60">
                                                        <div className="flex flex-col sm:flex-row">
                                                            <div className="bg-gradient-to-br from-teal-50 to-teal-100/50 p-6 flex flex-col justify-center items-center border-b sm:border-b-0 sm:border-r border-teal-100 min-w-[220px]">
                                                                <span className="font-bold text-teal-900 text-lg uppercase tracking-wide">
                                                                    {new Date(app.date_time).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                                                                </span>
                                                                <span className="text-3xl text-teal-700 font-extrabold mt-1 tracking-tight">
                                                                    {new Date(app.date_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                                                </span>
                                                            </div>
                                                            <div className="p-6 flex-1 flex flex-col justify-center bg-white">
                                                                <div className="flex justify-between items-start mb-4">
                                                                    <div className="flex items-start gap-4">
                                                                        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center shrink-0">
                                                                            <User className="w-6 h-6 text-slate-500" />
                                                                        </div>
                                                                        <div>
                                                                            <h4 className="font-semibold text-xl text-slate-900">Dr. Consultation</h4>
                                                                            <Badge variant="secondary" className={`mt-2 ${
                                                                                app.status === 'pending' ? 'bg-amber-50 text-amber-700 hover:bg-amber-100' :
                                                                                app.status === 'scheduled' ? 'bg-teal-50 text-teal-700 hover:bg-teal-100' :
                                                                                app.status === 'cancelled' ? 'bg-red-50 text-red-700 hover:bg-red-100' :
                                                                                'bg-slate-100 text-slate-800'
                                                                            }`}>
                                                                                {app.status === 'pending' ? 'EN ATTENTE (STAFF)' : app.status.toUpperCase()}
                                                                            </Badge>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 border-l-4 border-l-teal-400">
                                                                    <p className="text-slate-700 text-sm leading-relaxed"><span className="font-medium text-slate-900">Raison de la visite :</span> {app.reason}</p>
                                                                    {app.requested_specialty && (
                                                                        <p className="text-slate-700 text-sm leading-relaxed mt-1"><span className="font-medium text-slate-900">Spécialité demandée :</span> {app.requested_specialty}</p>
                                                                    )}
                                                                </div>
                                                                {canCancelAppointment(app) && (
                                                                    <div className="mt-6 flex justify-end">
                                                                        <button onClick={() => handleCancelBooking(app.id)} className="flex items-center text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 px-4 py-2 rounded-lg transition-colors">
                                                                            <XCircle className="w-4 h-4 mr-2" /> Annuler le Rendez-vous
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </Card>
                                                </motion.div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'new-appointment' && (
                                <div className="space-y-8">
                                    <div>
                                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Nouveau Rendez-vous</h1>
                                        <p className="text-slate-500 mt-2 text-lg">Sélectionnez un créneau disponible de 40 minutes et décrivez vos symptômes.</p>
                                    </div>
                                    <div className="grid lg:grid-cols-12 gap-8">
                                        {/* Date and Time Picker Column */}
                                        <div className="lg:col-span-7 space-y-6">
                                            <Card className="shadow-sm border-slate-200">
                                                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                                                    <CardTitle className="text-lg flex items-center gap-2"><Calendar className="w-5 h-5 text-teal-600"/> 1. Sélectionner une Date</CardTitle>
                                                </CardHeader>
                                                <CardContent className="p-6">
                                                    <div className="flex gap-3 overflow-x-auto pb-4 pt-2 -mx-2 px-2 scrollbar-thin scrollbar-thumb-teal-200">
                                                        {nextDays.map((date, idx) => {
                                                            const isSelected = date.getDate() === selectedDate.getDate() && date.getMonth() === selectedDate.getMonth();
                                                            return (
                                                                <button
                                                                    key={idx}
                                                                    onClick={() => setSelectedDate(date)}
                                                                    className={`flex flex-col items-center justify-center min-w-[80px] p-3 rounded-2xl border-2 transition-all shrink-0 ${isSelected ? 'border-teal-500 bg-teal-50 shadow-md transform -translate-y-1' : 'border-slate-100 bg-white hover:border-teal-300 hover:bg-teal-50/30'}`}
                                                                >
                                                                    <span className={`text-xs font-semibold uppercase ${isSelected ? 'text-teal-600' : 'text-slate-400'}`}>
                                                                        {date.toLocaleDateString(undefined, { weekday: 'short' })}
                                                                    </span>
                                                                    <span className={`text-2xl font-bold mt-1 ${isSelected ? 'text-teal-900' : 'text-slate-700'}`}>
                                                                        {date.getDate()}
                                                                    </span>
                                                                    <span className={`text-xs mt-1 ${isSelected ? 'text-teal-600' : 'text-slate-400'}`}>
                                                                        {date.toLocaleDateString(undefined, { month: 'short' })}
                                                                    </span>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </CardContent>
                                            </Card>

                                            <Card className="shadow-sm border-slate-200">
                                                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                                                    <CardTitle className="text-lg flex items-center gap-2"><Clock className="w-5 h-5 text-teal-600"/> 2. Sélectionner une Heure</CardTitle>
                                                    <CardDescription>Créneaux de consultation de 40 minutes</CardDescription>
                                                </CardHeader>
                                                <CardContent className="p-6">
                                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                                                        {timeSlots.map((time, idx) => {
                                                            const booked = isSlotBooked(time);
                                                            const isSelected = selectedTimeSlot === time;
                                                            return (
                                                                <button
                                                                    key={idx}
                                                                    disabled={booked}
                                                                    onClick={() => setSelectedTimeSlot(time)}
                                                                    className={`py-3 px-2 rounded-xl text-sm font-semibold transition-all border-2 ${
                                                                        booked 
                                                                            ? 'bg-slate-100 text-slate-400 border-transparent cursor-not-allowed opacity-60 line-through' 
                                                                            : isSelected 
                                                                                ? 'bg-teal-600 text-white border-teal-600 shadow-md transform scale-105' 
                                                                                : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400 hover:text-teal-700'
                                                                    }`}
                                                                >
                                                                    {time}
                                                                </button>
                                                            )
                                                        })}
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>

                                        {/* Review & Confirm Column */}
                                        <div className="lg:col-span-5">
                                            <Card className="shadow-xl border-slate-200 sticky top-10 bg-white">
                                                <CardHeader className="bg-teal-900 text-white rounded-t-xl border-b-0 pb-8">
                                                    <CardTitle className="text-xl">3. Confirmer les Détails</CardTitle>
                                                </CardHeader>
                                                <CardContent className="p-6 -mt-4 bg-white rounded-t-2xl relative">
                                                    <form onSubmit={handleCreateAppointment} className="space-y-6">
                                                        <div className="bg-teal-50 p-4 rounded-xl border border-teal-100 mb-6">
                                                            <div className="flex justify-between items-center mb-2">
                                                                <span className="text-sm font-medium text-slate-500 block">Date Sélectionnée</span>
                                                                <span className="font-bold text-teal-900 text-right tracking-tight">{selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                                                            </div>
                                                            <div className="flex justify-between items-center pt-2 border-t border-teal-200/50">
                                                                <span className="text-sm font-medium text-slate-500 block">Heure Sélectionnée</span>
                                                                <span className="font-bold text-teal-900 text-right text-xl">
                                                                    {selectedTimeSlot ? selectedTimeSlot : '--:--'}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <label className="block text-sm font-semibold text-slate-700 mb-2">Spécialité demandée <span className="text-red-500">*</span></label>
                                                            <input
                                                                required
                                                                value={requestedSpecialty}
                                                                disabled={!selectedTimeSlot}
                                                                onChange={e => setRequestedSpecialty(e.target.value)}
                                                                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-4 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all bg-slate-50 focus:bg-white placeholder:text-slate-400"
                                                                placeholder={selectedTimeSlot ? "Ex: Cardiologie, Pédiatrie, Généraliste" : "Veuillez d'abord sélectionner une heure"}
                                                            />
                                                        </div>

                                                        <div>
                                                            <label className="block text-sm font-semibold text-slate-700 mb-2">Motif de la visite <span className="text-red-500">*</span></label>
                                                            <textarea 
                                                                required 
                                                                value={newApptReason} 
                                                                disabled={!selectedTimeSlot}
                                                                onChange={e => setNewApptReason(e.target.value)} 
                                                                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-4 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all h-32 bg-slate-50 focus:bg-white resize-none placeholder:text-slate-400" 
                                                                placeholder={selectedTimeSlot ? "Décrivez brièvement vos symptômes..." : "Veuillez d'abord sélectionner une heure"}
                                                            />
                                                        </div>
                                                        
                                                        <button 
                                                            type="submit" 
                                                            disabled={isBooking || !selectedTimeSlot || !newApptReason || !requestedSpecialty}
                                                            className={`w-full py-4 font-bold text-lg rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${(!selectedTimeSlot || !newApptReason || !requestedSpecialty) ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-700 text-white hover:shadow-teal-500/30 hover:-translate-y-1'}`}
                                                        >
                                                            {isBooking ? <span className="animate-pulse">Réservation...</span> : <><CheckCircle2 className="w-5 h-5"/> Confirmer la Réservation</>}
                                                        </button>
                                                    </form>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'records' && (
                                <div className="space-y-8">
                                    <div>
                                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dossiers Médicaux</h1>
                                        <p className="text-slate-500 mt-2 text-lg">Consultez votre historique clinique et vos notes en toute sécurité.</p>
                                    </div>
                                    <div className="grid gap-6">
                                        <div className="grid md:grid-cols-3 gap-3">
                                            <input
                                                value={recordSearch}
                                                onChange={(e) => setRecordSearch(e.target.value)}
                                                placeholder="Rechercher document..."
                                                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                                            />
                                            <select
                                                value={recordDocTypeFilter}
                                                onChange={(e) => setRecordDocTypeFilter(e.target.value)}
                                                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                                            >
                                                <option value="all">Tous les types</option>
                                                <option value="analysis">Analyse</option>
                                                <option value="diagnosis">Diagnostic</option>
                                                <option value="imaging">Imagerie</option>
                                                <option value="prescription">Prescription</option>
                                                <option value="other">Autre</option>
                                            </select>
                                            <label className="flex items-center gap-2 text-sm text-slate-700 px-3 py-2 rounded-lg border border-slate-300 bg-white">
                                                <input type="checkbox" checked={signedOnly} onChange={(e) => setSignedOnly(e.target.checked)} />
                                                Rapports signés uniquement
                                            </label>
                                        </div>
                                        {records.length === 0 ? (
                                            <Card className="border-dashed bg-slate-50 border-slate-200">
                                                <CardContent className="flex flex-col items-center justify-center p-16 text-center">
                                                    <FileText className="w-16 h-16 text-slate-300 mb-4" />
                                                    <h3 className="text-xl font-medium text-slate-900">Aucun dossier médical trouvé</h3>
                                                    <p className="text-slate-500 mt-2">Votre historique clinique apparaîtra ici après une consultation médicale.</p>
                                                </CardContent>
                                            </Card>
                                        ) : (
                                            <div className="relative border-l-2 border-teal-100 ml-3 md:ml-6 pl-6 space-y-8 py-4">
                                                {records.map((rec, i) => (
                                                    <motion.div initial={{opacity:0, x:-20}} animate={{opacity:1, x:0}} transition={{delay: i*0.1}} key={rec.id} className="relative">
                                                        <div className="absolute -left-[35px] top-1 w-4 h-4 rounded-full border-4 border-white bg-teal-500 shadow-sm"></div>
                                                        <Card className="hover:shadow-md transition-shadow border-slate-200 overflow-visible">
                                                            <CardHeader className="bg-slate-50/50 pb-4 border-b border-slate-100 rounded-t-xl">
                                                                <div className="flex justify-between items-center">
                                                                    <div className="flex flex-col">
                                                                        <span className="text-sm font-semibold text-teal-600 uppercase tracking-wider mb-1">Note Clinique</span>
                                                                        <h3 className="text-lg font-bold text-slate-900">{new Date(rec.created_at).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h3>
                                                                    </div>
                                                                    <Badge variant="outline" className="bg-white">
                                                                        ID: {rec.id}
                                                                    </Badge>
                                                                </div>
                                                            </CardHeader>
                                                            <CardContent className="p-6">
                                                                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed"><span className="font-semibold">Diagnostic :</span> {rec.diagnosis || '—'}</p>
                                                                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed mt-2"><span className="font-semibold">Symptômes :</span> {rec.symptoms || '—'}</p>
                                                                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed mt-2"><span className="font-semibold">Plan de traitement :</span> {rec.treatment_plan || '—'}</p>

                                                                {Array.isArray(rec.documents) && rec.documents.length > 0 && (
                                                                    <div className="mt-4 border-t border-slate-100 pt-4">
                                                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Documents médicaux</p>
                                                                        <div className="space-y-2">
                                                                            {getFilteredDocuments(rec).map((doc) => (
                                                                                <a
                                                                                    key={doc.id}
                                                                                    href={doc.file_url || doc.file}
                                                                                    target="_blank"
                                                                                    rel="noreferrer"
                                                                                    className="inline-flex items-center gap-2 text-sm text-teal-700 hover:underline"
                                                                                >
                                                                                    <Paperclip className="w-4 h-4" /> {doc.title || 'Document'}
                                                                                    <span className="text-xs text-slate-500">[{doc.document_type || 'other'}{doc.category ? ` • ${doc.category}` : ''}{doc.is_signed_report ? ' • signé' : ''}]</span>
                                                                                </a>
                                                                            ))}
                                                                            {getFilteredDocuments(rec).length === 0 && (
                                                                                <p className="text-xs text-slate-500">Aucun document pour ces filtres.</p>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </CardContent>
                                                        </Card>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>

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

export default PatientDashboard;
