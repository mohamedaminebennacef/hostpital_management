import { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getAllPages } from '../api';
import { AuthContext } from '../context/AuthContext';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Calendar, Users, FileText, CheckCircle2, XCircle, Stethoscope, Clock, ShieldPlus, ChevronLeft, ChevronRight, Paperclip } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertDialogComponent } from "../components/AlertDialogComponent"

const DoctorDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [records, setRecords] = useState([]);
    const [activeTab, setActiveTab] = useState('schedule');
    const [currentMonth, setCurrentMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedPatientHistoryId, setSelectedPatientHistoryId] = useState(null);
    
    // Medical record state
    const [selectedPatientId, setSelectedPatientId] = useState('');
    const [newDiagnosis, setNewDiagnosis] = useState('');
    const [newSymptoms, setNewSymptoms] = useState('');
    const [newTreatmentPlan, setNewTreatmentPlan] = useState('');
    const [newDocumentTitle, setNewDocumentTitle] = useState('');
    const [newDocumentType, setNewDocumentType] = useState('analysis');
    const [newDocumentCategory, setNewDocumentCategory] = useState('');
    const [newIsSignedReport, setNewIsSignedReport] = useState(false);
    const [newFiles, setNewFiles] = useState([]);
    const [docSearch, setDocSearch] = useState('');
    const [docTypeFilter, setDocTypeFilter] = useState('all');
    const [isSaving, setIsSaving] = useState(false);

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
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const appts = await getAllPages('appointments/');
            const pats = await getAllPages('patients/');
            const recs = await getAllPages('medical-records/');
            setAppointments(Array.isArray(appts) ? appts : []);
            setPatients(Array.isArray(pats) ? pats : []);
            setRecords(Array.isArray(recs) ? recs : []);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateRecord = async (e) => {
        e.preventDefault();
        if (!selectedPatientId || !newDiagnosis || !newSymptoms || !newTreatmentPlan) return;
        setIsSaving(true);
        try {
            const recordRes = await api.post('medical-records/', {
                patient_id: selectedPatientId,
                diagnosis: newDiagnosis,
                symptoms: newSymptoms,
                treatment_plan: newTreatmentPlan
            });

            const createdRecordId = recordRes.data?.id;
            if (createdRecordId && newFiles.length > 0) {
                for (const file of newFiles) {
                    const formData = new FormData();
                    formData.append('record', createdRecordId);
                    formData.append('file', file);
                    formData.append('title', newDocumentTitle || file.name);
                    formData.append('document_type', newDocumentType);
                    formData.append('category', newDocumentCategory);
                    formData.append('is_signed_report', String(newIsSignedReport));
                    await api.post('record-documents/', formData, {
                        headers: { 'Content-Type': 'multipart/form-data' },
                    });
                }
            }

            setNewDiagnosis('');
            setNewSymptoms('');
            setNewTreatmentPlan('');
            setSelectedPatientId('');
            setNewDocumentTitle('');
            setNewDocumentType('analysis');
            setNewDocumentCategory('');
            setNewIsSignedReport(false);
            setNewFiles([]);
            await fetchData();
            showAlert("Succès", "Note clinique enregistrée avec succès.", false, true);
        } catch (err) {
            console.error(err);
            showAlert("Erreur", "Échec de l'enregistrement du dossier.", true);
        } finally {
            setIsSaving(false);
        }
    };

    const handleUpdateAppointment = async (id, status) => {
        try {
            await api.patch(`appointments/${id}/`, { status });
            await fetchData();
        } catch (err) {
            console.error(err);
            showAlert("Erreur", "Échec de la mise à jour du statut.", true);
        }
    };

    const dayKey = (dateLike) => {
        const d = new Date(dateLike);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    const selectedDayAppointments = appointments
        .filter((app) => dayKey(app.date_time) === dayKey(selectedDate))
        .sort((a, b) => new Date(a.date_time) - new Date(b.date_time));

    const getCalendarDays = () => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startWeekDay = firstDay.getDay();
        const daysInMonth = lastDay.getDate();

        const cells = [];
        for (let i = 0; i < startWeekDay; i++) cells.push(null);
        for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
        return cells;
    };

    const countAppointmentsForDay = (date) => appointments.filter((a) => dayKey(a.date_time) === dayKey(date)).length;

    const selectedPatient = patients.find((p) => p.id === selectedPatientHistoryId);
    const patientPastVisits = appointments
        .filter((app) => app.patient === selectedPatientHistoryId && new Date(app.date_time) < new Date())
        .sort((a, b) => new Date(b.date_time) - new Date(a.date_time));
    const patientRecords = records
        .filter((rec) => rec.patient === selectedPatientHistoryId)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const getFilteredDocuments = (record) => {
        const docs = Array.isArray(record.documents) ? record.documents : [];
        return docs.filter((doc) => {
            const matchesType = docTypeFilter === 'all' || doc.document_type === docTypeFilter;
            const q = docSearch.trim().toLowerCase();
            const matchesSearch =
                !q ||
                (doc.title || '').toLowerCase().includes(q) ||
                (doc.category || '').toLowerCase().includes(q) ||
                (doc.document_type || '').toLowerCase().includes(q);
            return matchesType && matchesSearch;
        });
    };

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* Sidebar */}
            <div className="w-72 bg-indigo-950 border-r border-indigo-900 flex flex-col hidden md:flex text-indigo-50 shadow-xl z-20">
                <div className="h-20 flex items-center px-6 border-b border-indigo-900/50 bg-indigo-950/80 backdrop-blur-sm">
                    <Stethoscope className="w-8 h-8 text-indigo-400 mr-3" />
                    <span className="font-bold text-xl tracking-tight text-white">Medisync</span>
                </div>
                
                <div className="p-6">
                    <div className="flex items-center gap-4 mb-8 bg-indigo-900/40 p-4 rounded-2xl border border-indigo-800/50 shadow-inner text-white">
                        <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold border border-indigo-500/30 text-lg">
                            Dr
                        </div>
                        <div>
                            <p className="text-base font-semibold">Dr. {user?.username}</p>
                            <p className="text-xs text-indigo-300">Portail du Médecin</p>
                        </div>
                    </div>

                    <nav className="space-y-2">
                        <button 
                            onClick={() => setActiveTab('schedule')} 
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'schedule' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' : 'text-indigo-200 hover:bg-indigo-900 hover:text-white'}`}
                        >
                            <Calendar className="w-5 h-5" /> Planning du Jour
                        </button>
                        <button 
                            onClick={() => setActiveTab('patients')} 
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'patients' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' : 'text-indigo-200 hover:bg-indigo-900 hover:text-white'}`}
                        >
                            <Users className="w-5 h-5" /> Annuaire des Patients
                        </button>
                        <button 
                            onClick={() => setActiveTab('records')} 
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'records' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' : 'text-indigo-200 hover:bg-indigo-900 hover:text-white'}`}
                        >
                            <FileText className="w-5 h-5" /> Notes Cliniques
                        </button>
                    </nav>
                </div>
                
                <div className="mt-auto p-6">
                    <button onClick={() => { logout(); navigate('/login'); }} className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-red-300 hover:bg-red-950/50 hover:text-red-200 border border-transparent hover:border-red-900/50 rounded-xl transition-all">
                        <LogOut className="w-5 h-5" /> Déconnexion Sécurisée
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto relative scroll-smooth">
                <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-indigo-100/50 to-transparent -z-10 pointer-events-none"></div>
                <div className="p-6 md:p-10 max-w-6xl mx-auto relative z-0">
                    <AnimatePresence mode="wait">
                        <motion.div 
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {activeTab === 'schedule' && (
                                <div className="space-y-8">
                                    <div>
                                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Votre Emploi du Temps</h1>
                                        <p className="text-slate-500 mt-2 text-lg">Seuls les rendez-vous confirmés par le staff apparaissent ici.</p>
                                    </div>
                                    {appointments.length === 0 ? (
                                        <Card className="border-dashed bg-slate-50/50 border-2 border-slate-200">
                                            <CardContent className="flex flex-col items-center justify-center p-16 text-center">
                                                <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
                                                    <Clock className="w-10 h-10 text-indigo-400" />
                                                </div>
                                                <h3 className="text-xl font-semibold text-slate-900">Emploi du Temps Libre</h3>
                                                <p className="text-slate-500 mt-2 max-w-sm mx-auto">Aucun rendez-vous actuellement programmé. Profitez de votre temps administratif !</p>
                                            </CardContent>
                                        </Card>
                                    ) : (
                                        <div className="grid lg:grid-cols-12 gap-8">
                                            <Card className="lg:col-span-7 border-slate-200 shadow-sm">
                                                <CardHeader className="border-b border-slate-100">
                                                    <div className="flex items-center justify-between">
                                                        <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-2 rounded-lg hover:bg-slate-100">
                                                            <ChevronLeft className="w-5 h-5" />
                                                        </button>
                                                        <CardTitle className="text-xl">
                                                            {currentMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                                                        </CardTitle>
                                                        <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-2 rounded-lg hover:bg-slate-100">
                                                            <ChevronRight className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </CardHeader>
                                                <CardContent className="p-4">
                                                    <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-500 mb-2">
                                                        {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map((w) => (
                                                            <div key={w} className="py-2">{w}</div>
                                                        ))}
                                                    </div>
                                                    <div className="grid grid-cols-7 gap-2">
                                                        {getCalendarDays().map((date, idx) => {
                                                            if (!date) return <div key={`empty-${idx}`} className="h-20" />;
                                                            const isSelected = dayKey(date) === dayKey(selectedDate);
                                                            const count = countAppointmentsForDay(date);
                                                            return (
                                                                <button
                                                                    key={date.toISOString()}
                                                                    onClick={() => setSelectedDate(date)}
                                                                    className={`h-20 rounded-xl border p-2 text-left transition ${isSelected ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white hover:border-indigo-300'}`}
                                                                >
                                                                    <div className="text-sm font-bold text-slate-800">{date.getDate()}</div>
                                                                    {count > 0 && (
                                                                        <div className="mt-2 text-xs font-medium text-indigo-700 bg-indigo-100 rounded px-2 py-1 inline-block">
                                                                            {count} rdv
                                                                        </div>
                                                                    )}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </CardContent>
                                            </Card>

                                            <Card className="lg:col-span-5 border-slate-200 shadow-sm">
                                                <CardHeader className="border-b border-slate-100">
                                                    <CardTitle>
                                                        {selectedDate.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent className="p-4 space-y-3">
                                                    {selectedDayAppointments.length === 0 ? (
                                                        <p className="text-slate-500">Aucun rendez-vous ce jour.</p>
                                                    ) : (
                                                        selectedDayAppointments.map((app) => (
                                                            <div key={app.id} className="rounded-xl border border-slate-200 p-4 bg-white">
                                                                <div className="flex items-center justify-between gap-3">
                                                                    <div>
                                                                        <p className="font-semibold text-slate-900">{new Date(app.date_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</p>
                                                                        <p className="text-sm text-slate-600">Patient : {app.patient_name || `ID #${app.patient}`}</p>
                                                                    </div>
                                                                    <Badge className={`${app.status === 'completed' ? 'bg-green-100 text-green-700' : app.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`} variant="secondary">
                                                                        {app.status.toUpperCase()}
                                                                    </Badge>
                                                                </div>
                                                                <p className="text-sm text-slate-700 mt-3"><span className="font-semibold">Motif :</span> {app.reason}</p>
                                                                {app.status === 'scheduled' && (
                                                                    <div className="mt-4 flex gap-2">
                                                                        <button onClick={() => handleUpdateAppointment(app.id, 'completed')} className="flex-1 justify-center flex items-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm">
                                                                            <CheckCircle2 className="w-4 h-4" /> Terminé
                                                                        </button>
                                                                        <button onClick={() => handleUpdateAppointment(app.id, 'cancelled')} className="flex-1 justify-center flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 hover:bg-red-50 text-slate-700 hover:text-red-700 rounded-lg text-sm">
                                                                            <XCircle className="w-4 h-4" /> Annuler
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))
                                                    )}
                                                </CardContent>
                                            </Card>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'patients' && (
                                <div className="space-y-8">
                                    <div>
                                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Annuaire des Patients</h1>
                                        <p className="text-slate-500 mt-2 text-lg">Consultez l'historique des visites et les dossiers médicaux de vos patients.</p>
                                    </div>
                                    <div className="grid lg:grid-cols-12 gap-8">
                                        <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
                                            {patients.map((pat, i) => (
                                                <motion.div key={pat.id} initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay: i*0.05}}>
                                                    <Card className={`hover:shadow-md transition-shadow border-slate-200 ${selectedPatientHistoryId === pat.id ? 'ring-2 ring-indigo-400' : ''}`}>
                                                        <CardHeader className="pb-3">
                                                            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mb-3">
                                                                <Users className="w-5 h-5 text-indigo-600" />
                                                            </div>
                                                            <CardTitle className="text-lg">{pat.user.username}</CardTitle>
                                                            <p className="text-slate-500 text-sm">Téléphone: {pat.user.phone_number || '—'}</p>
                                                        </CardHeader>
                                                        <CardContent className="pt-0">
                                                            <div className="flex items-center justify-between">
                                                                <Badge variant="outline" className="bg-white border-indigo-200 text-indigo-700">ID Patient: {pat.id}</Badge>
                                                                <button
                                                                    onClick={() => setSelectedPatientHistoryId(pat.id)}
                                                                    className="px-3 py-1.5 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                                                                >
                                                                    Voir historique
                                                                </button>
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                </motion.div>
                                            ))}
                                        </div>

                                        <div className="lg:col-span-7">
                                            <Card className="border-slate-200 shadow-sm">
                                                <CardHeader className="border-b border-slate-100">
                                                    <CardTitle>
                                                        {selectedPatient ? `Historique de ${selectedPatient.user.username}` : 'Sélectionnez un patient'}
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent className="p-5 space-y-6">
                                                    {!selectedPatient ? (
                                                        <p className="text-slate-500">Choisissez un patient pour afficher ses visites passées et ses dossiers médicaux.</p>
                                                    ) : (
                                                        <>
                                                            <div>
                                                                <h3 className="font-semibold text-slate-900 mb-3">Visites passées</h3>
                                                                {patientPastVisits.length === 0 ? (
                                                                    <p className="text-slate-500 text-sm">Aucune visite passée trouvée.</p>
                                                                ) : (
                                                                    <div className="space-y-3">
                                                                        {patientPastVisits.map((visit) => (
                                                                            <div key={visit.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                                                                                <div className="flex items-center justify-between">
                                                                                    <p className="font-medium text-slate-900">{new Date(visit.date_time).toLocaleString()}</p>
                                                                                    <Badge variant="secondary" className={`${visit.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-700'}`}>
                                                                                        {visit.status.toUpperCase()}
                                                                                    </Badge>
                                                                                </div>
                                                                                <p className="text-sm text-slate-700 mt-1"><span className="font-semibold">Motif:</span> {visit.reason}</p>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <div>
                                                                <h3 className="font-semibold text-slate-900 mb-3">Dossiers médicaux</h3>
                                                                <div className="grid sm:grid-cols-2 gap-3 mb-4">
                                                                    <input
                                                                        value={docSearch}
                                                                        onChange={(e) => setDocSearch(e.target.value)}
                                                                        placeholder="Rechercher document (titre, catégorie...)"
                                                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                                                                    />
                                                                    <select
                                                                        value={docTypeFilter}
                                                                        onChange={(e) => setDocTypeFilter(e.target.value)}
                                                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                                                                    >
                                                                        <option value="all">Tous les types</option>
                                                                        <option value="analysis">Analyse</option>
                                                                        <option value="diagnosis">Diagnostic</option>
                                                                        <option value="imaging">Imagerie</option>
                                                                        <option value="prescription">Prescription</option>
                                                                        <option value="other">Autre</option>
                                                                    </select>
                                                                </div>
                                                                {patientRecords.length === 0 ? (
                                                                    <p className="text-slate-500 text-sm">Aucun dossier médical trouvé.</p>
                                                                ) : (
                                                                    <div className="space-y-3">
                                                                        {patientRecords.map((rec) => (
                                                                            <div key={rec.id} className="p-3 rounded-lg border border-slate-200 bg-white">
                                                                                <p className="text-xs text-slate-500">{new Date(rec.created_at).toLocaleString()}</p>
                                                                                <p className="text-sm mt-2"><span className="font-semibold">Diagnostic:</span> {rec.diagnosis}</p>
                                                                                <p className="text-sm mt-1"><span className="font-semibold">Symptômes:</span> {rec.symptoms}</p>
                                                                                <p className="text-sm mt-1"><span className="font-semibold">Plan de traitement:</span> {rec.treatment_plan}</p>
                                                                                {Array.isArray(rec.documents) && rec.documents.length > 0 && (
                                                                                    <div className="mt-3 border-t border-slate-100 pt-3">
                                                                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Documents</p>
                                                                                        <div className="space-y-1">
                                                                                            {getFilteredDocuments(rec).map((doc) => (
                                                                                                <a key={doc.id} href={doc.file_url || doc.file} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-indigo-700 hover:underline">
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
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'records' && (
                                <div className="space-y-8 max-w-3xl">
                                    <div>
                                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Ajouter une Note Clinique</h1>
                                        <p className="text-slate-500 mt-2 text-lg">Documentez une nouvelle rencontre ou un dossier patient en toute sécurité.</p>
                                    </div>
                                    
                                    <Card className="shadow-lg border-slate-200 bg-white">
                                        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                                            <CardTitle className="flex items-center gap-2"><FileText className="w-5 h-5 text-indigo-600"/> Documentation Clinique</CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-6">
                                            <form onSubmit={handleCreateRecord} className="space-y-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-700 mb-2">Sélectionner le Patient <span className="text-red-500">*</span></label>
                                                    <select 
                                                        required 
                                                        value={selectedPatientId} 
                                                        onChange={e => setSelectedPatientId(e.target.value)} 
                                                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-white"
                                                    >
                                                        <option value="">-- Choisir un Patient --</option>
                                                        {patients.map(p => (
                                                            <option key={p.id} value={p.id}>{p.user.username} (ID: {p.id})</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-700 mb-2">Diagnostic <span className="text-red-500">*</span></label>
                                                    <textarea 
                                                        required 
                                                        value={newDiagnosis}
                                                        onChange={e => setNewDiagnosis(e.target.value)}
                                                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all h-28 resize-none bg-slate-50 focus:bg-white"
                                                        placeholder="Diagnostic principal..."
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-700 mb-2">Symptômes <span className="text-red-500">*</span></label>
                                                    <textarea
                                                        required
                                                        value={newSymptoms}
                                                        onChange={e => setNewSymptoms(e.target.value)}
                                                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all h-28 resize-none bg-slate-50 focus:bg-white"
                                                        placeholder="Symptômes observés..."
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-700 mb-2">Plan de traitement <span className="text-red-500">*</span></label>
                                                    <textarea
                                                        required
                                                        value={newTreatmentPlan}
                                                        onChange={e => setNewTreatmentPlan(e.target.value)}
                                                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all h-28 resize-none bg-slate-50 focus:bg-white"
                                                        placeholder="Plan de traitement et recommandations..."
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-700 mb-2">Titre du document (optionnel)</label>
                                                    <input
                                                        value={newDocumentTitle}
                                                        onChange={e => setNewDocumentTitle(e.target.value)}
                                                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-white"
                                                        placeholder="Ex: Analyse sanguine / Scanner thoracique"
                                                    />
                                                </div>
                                                <div className="grid sm:grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-sm font-bold text-slate-700 mb-2">Type de document</label>
                                                        <select
                                                            value={newDocumentType}
                                                            onChange={e => setNewDocumentType(e.target.value)}
                                                            className="w-full px-4 py-3 rounded-xl border border-slate-300"
                                                        >
                                                            <option value="analysis">Analyse</option>
                                                            <option value="diagnosis">Diagnostic</option>
                                                            <option value="imaging">Imagerie</option>
                                                            <option value="prescription">Prescription</option>
                                                            <option value="other">Autre</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-bold text-slate-700 mb-2">Catégorie (optionnel)</label>
                                                        <input
                                                            value={newDocumentCategory}
                                                            onChange={e => setNewDocumentCategory(e.target.value)}
                                                            className="w-full px-4 py-3 rounded-xl border border-slate-300"
                                                            placeholder="Ex: Hématologie"
                                                        />
                                                    </div>
                                                </div>
                                                <label className="flex items-center gap-2 text-sm text-slate-700">
                                                    <input
                                                        type="checkbox"
                                                        checked={newIsSignedReport}
                                                        onChange={e => setNewIsSignedReport(e.target.checked)}
                                                    />
                                                    Rapport signé
                                                </label>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-700 mb-2">Pièces jointes (optionnel)</label>
                                                    <input
                                                        type="file"
                                                        multiple
                                                        onChange={e => setNewFiles(Array.from(e.target.files || []))}
                                                        className="w-full text-sm"
                                                    />
                                                    {newFiles.length > 0 && (
                                                        <p className="text-xs text-slate-500 mt-2">{newFiles.length} fichier(s) sélectionné(s)</p>
                                                    )}
                                                </div>
                                                <button 
                                                    type="submit" 
                                                    disabled={isSaving || !selectedPatientId || !newDiagnosis || !newSymptoms || !newTreatmentPlan}
                                                    className={`w-full py-3.5 font-bold text-base rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${(!selectedPatientId || !newDiagnosis || !newSymptoms || !newTreatmentPlan) ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-indigo-500/30 hover:-translate-y-0.5'}`}
                                                >
                                                    {isSaving ? 'Signature Numérique...' : <><ShieldPlus className="w-5 h-5"/> Signer et Ajouter le Dossier</>}
                                                </button>
                                            </form>
                                        </CardContent>
                                    </Card>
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

export default DoctorDashboard;
