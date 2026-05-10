import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import PatientDashboard from './PatientDashboard';
import DoctorDashboard from './DoctorDashboard';
import StaffDashboard from './StaffDashboard';
import { Loader2 } from 'lucide-react';

const Dashboard = () => {
    const { user } = useContext(AuthContext);

    if (!user || !user.role) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
            </div>
        );
    }
    
    switch (user.role) {
        case 'patient':
            return <PatientDashboard />;
        case 'doctor':
            return <DoctorDashboard />;
        case 'staff':
        case 'admin':
            return <StaffDashboard />;
        default:
            return (
                <div className="min-h-screen flex items-center justify-center bg-slate-50">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-slate-900">Accès Refusé</h2>
                        <p className="text-slate-500 mt-2">Votre rôle n'est pas reconnu par le système.</p>
                    </div>
                </div>
            );
    }
};

export default Dashboard;
