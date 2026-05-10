import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { ShieldAlert, UserPlus, CheckCircle, Activity } from 'lucide-react';
import // eslint-disable-next-line
{ motion } from 'framer-motion';

const Register = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    
    // Form fields (ask for all user-account fields; patient profile can be completed later)
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        password: '',
        cin: '',
        phone_number: '',
        address: '',
        date_of_birth: '',
        blood_group: '',
        medical_history: ''
    });

    // Verification fields
    const [otp, setOtp] = useState('');
    
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    // Debug info (optional, just to show the mock OTP)
    const [mockOtp, setMockOtp] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
            try {
            // Only send fields accepted by the users API (user model fields)
            const payload = {
                username: formData.username || formData.cin,
                email: formData.email,
                first_name: formData.first_name,
                last_name: formData.last_name,
                password: formData.password,
                cin: formData.cin,
                phone_number: formData.phone_number,
                address: formData.address,
                role: 'patient'
            };
            const response = await api.post('users/', payload);
            if (response.data.mock_otp) {
                setMockOtp(response.data.mock_otp);
            }
            setStep(2);
        } catch (err) {
            if (err.response?.data) {
                const errorMsg = Object.values(err.response.data)[0];
                setError(Array.isArray(errorMsg) ? errorMsg[0] : errorMsg);
            } else {
                setError('Registration failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await api.post('users/verify_otp/', {
                phone_number: formData.phone_number,
                otp: otp
            });
            navigate('/patient-login');
        } catch (err) {
            if (err.response?.data?.detail) {
                setError(err.response.data.detail);
            } else {
                setError('Verification failed. Please check your OTP.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
            <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-teal-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>
            
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md z-10"
            >
                <div className="text-center mb-8">
                    <div className="mx-auto w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center mb-4">
                        <Activity className="w-8 h-8 text-emerald-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Portail Patient</h1>
                    <p className="text-slate-500 mt-2">Rejoignez notre réseau de santé</p>
                </div>

                <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle>{step === 1 ? 'Créer un Compte' : 'Vérifiez Votre Téléphone'}</CardTitle>
                        <CardDescription>
                            {step === 1 ? 'Remplissez vos détails pour vous inscrire comme patient.' : `Nous avons envoyé un OTP à ${formData.phone_number}`}
                        </CardDescription>
                    </CardHeader>
                    
                    {step === 1 && (
                        <form onSubmit={handleRegister}>
                            <CardContent className="space-y-4">
                                {error && (
                                    <div className="p-3 text-sm text-red-500 bg-red-50 rounded-lg border border-red-100 flex items-center gap-2">
                                        <ShieldAlert className="w-4 h-4" />
                                        {error}
                                    </div>
                                )}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="username">Nom d'utilisateur</Label>
                                        <Input id="username" value={formData.username} onChange={handleChange} placeholder="Choisir un nom d'utilisateur (ou laisser vide pour utiliser la CIN)" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" type="email" value={formData.email} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="first_name">Prénom</Label>
                                        <Input id="first_name" value={formData.first_name} onChange={handleChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="last_name">Nom</Label>
                                        <Input id="last_name" value={formData.last_name} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="cin">CIN (Carte d'Identité)</Label>
                                        <Input id="cin" value={formData.cin} onChange={handleChange} required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="password">Mot de passe</Label>
                                        <Input id="password" type="password" value={formData.password} onChange={handleChange} required />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="phone_number">Numéro de Téléphone</Label>
                                        <Input id="phone_number" value={formData.phone_number} onChange={handleChange} required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="address">Adresse</Label>
                                        <Input id="address" value={formData.address} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="date_of_birth">Date de naissance</Label>
                                        <Input id="date_of_birth" type="date" value={formData.date_of_birth} onChange={handleChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="blood_group">Groupe Sanguin</Label>
                                        <Input id="blood_group" value={formData.blood_group} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="medical_history">Antécédents médicaux (optionnel)</Label>
                                    <textarea id="medical_history" value={formData.medical_history} onChange={handleChange} rows={4} className="w-full rounded-lg border border-input px-2.5 py-1 text-base" />
                                    <p className="text-xs text-slate-400">Vous pourrez compléter ou modifier ces informations après activation du compte.</p>
                                </div>
                            </CardContent>
                            <CardFooter className="flex flex-col space-y-4">
                                <Button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                                    <UserPlus className="w-4 h-4 mr-2" /> {loading ? 'Inscription...' : 'S\'inscrire'}
                                </Button>
                                <p className="text-sm text-slate-500">
                                    Vous avez déjà un compte ? <Link to="/patient-login" className="text-emerald-600 font-semibold hover:underline">Se connecter</Link>
                                </p>
                            </CardFooter>
                        </form>
                    )}

                    {step === 2 && (
                        <form onSubmit={handleVerify}>
                            <CardContent className="space-y-4">
                                {error && (
                                    <div className="p-3 text-sm text-red-500 bg-red-50 rounded-lg border border-red-100 flex items-center gap-2">
                                        <ShieldAlert className="w-4 h-4" />
                                        {error}
                                    </div>
                                )}
                                {mockOtp && (
                                    <div className="p-3 text-sm text-blue-700 bg-blue-50 rounded-lg border border-blue-200">
                                        <strong>Mode Démo:</strong> Votre OTP généré est <strong>{mockOtp}</strong>
                                    </div>
                                )}
                                <div className="space-y-2 pt-4">
                                    <Label htmlFor="otp">OTP à 6 chiffres</Label>
                                    <Input 
                                        id="otp" 
                                        placeholder="Entrez le code" 
                                        value={otp} 
                                        onChange={(e) => setOtp(e.target.value)} 
                                        maxLength={6}
                                        className="text-center text-xl tracking-widest"
                                        required 
                                    />
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                                    <CheckCircle className="w-4 h-4 mr-2" /> {loading ? 'Vérification...' : 'Vérifier et Continuer'}
                                </Button>
                            </CardFooter>
                        </form>
                    )}
                </Card>
            </motion.div>
        </div>
    );
};

export default Register;
