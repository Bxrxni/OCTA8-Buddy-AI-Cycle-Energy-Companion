import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { AppLayout } from './layouts/AppLayout';
import { Dashboard } from './pages/Dashboard';
// import { AuthPage } from './pages/AuthPage';
import { ProfileWizard } from './components/ProfileWizard';
import { CycleTracker } from './features/CycleTracker';
import { MoodMonitor } from './features/MoodMonitor';
import { NutritionGuide } from './features/NutritionGuide';
import { FirstPeriod } from './features/FirstPeriod';
import { FirstPeriodSupport } from './features/FirstPeriodSupport';
import { EducationHub } from './features/EducationHub';
import { CrisisSupport } from './features/CrisisSupport';
import { HealthCoach } from './features/HealthCoach';
import { CommunityWall } from './features/CommunityWall';
import { Profile } from './pages/Profile';

const AppContent = () => {
    const { state } = useApp();

    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                {!state.user && (
                    <>
                        <Route path="/onboarding" element={<div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4"><ProfileWizard /></div>} />
                        <Route path="*" element={<Navigate to="/onboarding" replace />} />
                    </>
                )}

                {/* Protected Routes */}
                {state.user && (
                    <Route element={<AppLayout />}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/cycle" element={<CycleTracker />} />
                        <Route path="/mood" element={<MoodMonitor />} />
                        <Route path="/nutrition" element={<NutritionGuide />} />
                        <Route path="/coach" element={<HealthCoach />} />
                        <Route path="/first-period" element={<FirstPeriod />} />
                        <Route path="/first-period-support" element={<FirstPeriodSupport />} />
                        <Route path="/education" element={<EducationHub />} />
                        <Route path="/community" element={<CommunityWall />} />
                        <Route path="/support" element={<CrisisSupport />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Route>
                )}
            </Routes>
        </BrowserRouter>
    );
};

function App() {
    return (
        <AppProvider>
            <AppContent />
        </AppProvider>
    );
}

export default App;
