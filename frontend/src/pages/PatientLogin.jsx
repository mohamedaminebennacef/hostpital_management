import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { ShieldPlus, UserRound, ChevronLeft } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';

const PatientLogin = () => {
    const { login } = useContext(AuthContext);
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const result = await login(identifier, password, ['patient']);
        if (result.success) {
            navigate('/dashboard');
        } else if (result.error === 'wrong_portal') {
            setError('Ce compte n\'est pas un compte patient. Utilisez le portail clinique.');
        } else {
            setError('Identifiants invalides');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
            <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-teal-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md z-10"
            >
                <div className="mb-4">
                    <Button variant="ghost" onClick={() => navigate('/login')} className="px-2">
                        <ChevronLeft className="w-4 h-4 mr-2" /> Retour
                    </Button>
                </div>
                <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><UserRound className="w-5 h-5 text-emerald-600" /> Portail Patient</CardTitle>
                        <CardDescription>Connexion patient via CIN ou numéro de téléphone</CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-4">
                            {error && (
                                <div className="p-3 text-sm text-red-500 bg-red-50 rounded-lg border border-red-100 flex items-center gap-2">
                                    <ShieldPlus className="w-4 h-4" />
                                    {error}
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="identifier">CIN ou Numéro de téléphone</Label>
                                <Input
                                    id="identifier"
                                    placeholder="Entrez votre CIN ou téléphone"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Mot de passe</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-3">
                            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">Se connecter</Button>
                            <p className="text-sm text-slate-500">Pas de compte ? <Link to="/register" className="text-emerald-600 font-semibold hover:underline">Inscrivez-vous</Link></p>
                            <p className="text-xs text-slate-500"><Link to="/" className="hover:underline">← Retour au choix des portails</Link></p>
                        </CardFooter>
                    </form>
                </Card>
            </motion.div>
        </div>
    );
};

export default PatientLogin;
