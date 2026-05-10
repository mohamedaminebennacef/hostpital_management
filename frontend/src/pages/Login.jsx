import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Hospital, UserRound, Stethoscope, ChevronLeft } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';

const Login = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
            <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-6xl z-10 space-y-4"
            >
                <Button
                    type="button"
                    variant="ghost"
                    onClick={() => navigate('/')}
                    className="inline-flex items-center gap-2 px-3 text-slate-600 hover:text-slate-900 hover:bg-white/70"
                >
                    <ChevronLeft className="w-4 h-4" />
                    Retour à l'accueil
                </Button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                    {/* Left: Hero / Marketing */}
                    <div className="px-6 py-8 order-2 lg:order-1">
                        <div className="max-w-lg">
                            <div className="mx-auto w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center mb-4">
                                <Hospital className="w-8 h-8 text-blue-600" />
                            </div>
                            <h1 className="text-4xl font-extrabold text-slate-900 leading-tight">Medisync Santé</h1>
                            <p className="text-slate-600 mt-4">Plateforme unifiée pour patients, médecins et personnel — prise de rendez-vous, dossiers médicaux, pharmacie et facturation.</p>

                            <ul className="mt-6 space-y-3">
                                <li className="flex items-start gap-3">
                                    <span className="inline-flex items-center justify-center w-8 h-8 bg-emerald-100 text-emerald-600 rounded-md">✓</span>
                                    <span className="text-sm text-slate-700">Rendez-vous et calendrier simplifiés</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-md">✓</span>
                                    <span className="text-sm text-slate-700">Dossiers médicaux sécurisés</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="inline-flex items-center justify-center w-8 h-8 bg-cyan-100 text-cyan-600 rounded-md">✓</span>
                                    <span className="text-sm text-slate-700">Gestion de pharmacie et facturation intégrée</span>
                                </li>
                            </ul>

                        
                        </div>
                    </div>

                    {/* Right: Portal selection card */}
                    <div className="order-1 lg:order-2 px-6 py-8">
                        <Card className="border-0 shadow-xl bg-white/90">
                            <CardHeader>
                                <CardTitle>Choisissez votre portail</CardTitle>
                                <CardDescription>Accédez à l'espace correspondant à votre profil</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-3">
                                    <Button
                                        onClick={() => navigate('/patient-login')}
                                        className="h-auto w-full justify-start gap-4 rounded-2xl bg-emerald-600 px-5 py-4 text-white shadow-sm hover:bg-emerald-700"
                                    >
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                                            <UserRound className="h-4 w-4" />
                                        </span>
                                        <span className="text-left leading-tight">
                                            <span className="block text-base font-semibold">Portail Patient</span>
                                            <span className="block text-sm text-emerald-50/90">Accédez à vos rendez-vous et dossiers</span>
                                        </span>
                                    </Button>

                                    <Button
                                        onClick={() => navigate('/staff-login')}
                                        className="h-auto w-full justify-start gap-4 rounded-2xl bg-blue-600 px-5 py-4 text-white shadow-sm hover:bg-blue-700"
                                    >
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                                            <Stethoscope className="h-4 w-4" />
                                        </span>
                                        <span className="text-left leading-tight">
                                            <span className="block text-base font-semibold">Portail Clinique</span>
                                            <span className="block text-sm text-blue-50/90">Pour médecins, staff et administration</span>
                                        </span>
                                    </Button>
                                </div>
                            </CardContent>
                            <CardFooter>
                                <p className="text-sm text-slate-500 w-full text-center">
                                    Nouveau patient ? <Link to="/register" className="text-emerald-600 font-semibold hover:underline">Inscrivez-vous ici</Link>
                                </p>
                            </CardFooter>
                        </Card>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
