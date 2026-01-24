import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
    LayoutDashboard,
    Calendar,
    Smile,
    Utensils,
    Sparkles,
    Heart,
    HeartPulse,
    HeartHandshake,
    User,
    Users,
    Menu,
    LogOut,
    X
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/cycle', label: 'Cycle Tracker', icon: Calendar },
    { path: '/mood', label: 'Mood Monitor', icon: Smile },
    { path: '/nutrition', label: 'Nutrition', icon: Utensils },
    { path: '/coach', label: 'Buddy', icon: Sparkles },
    { path: '/education', label: 'EmoBuddy', icon: Heart },
    { path: '/community', label: 'Community Wall', icon: Users },
    { path: '/first-period-support', label: 'First Period Help', icon: HeartPulse },
    { path: '/support', label: 'Crisis Support', icon: HeartHandshake },
    { path: '/profile', label: 'Profile', icon: User },
];

export const AppLayout: React.FC = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
    const { logout } = useApp();

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex transition-colors">
            {/* Sidebar for Desktop */}
            <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transition-colors">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
                        OCTA8
                    </h1>
                </div>
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                ${isActive
                                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium shadow-sm'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                                }
              `}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="p-4 border-t border-slate-100 dark:border-slate-700">
                    <button
                        onClick={logout}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-red-600 dark:hover:text-red-400 transition-all duration-200 mb-2"
                    >
                        <LogOut className="w-5 h-5" />
                        Logout
                    </button>
                    <div className="mb-4">
                        <ThemeToggle className="w-full flex justify-center bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600" />
                    </div>
                    <div className="bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 p-4 rounded-xl">
                        <p className="text-xs font-medium text-primary-700 dark:text-primary-300 mb-1">Daily Wisdom</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400 italic">
                            "Listen to your body, it knows what it needs."
                        </p>
                    </div>
                </div>
            </aside>

            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 z-50 px-4 flex items-center justify-between transition-colors">
                <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
                    OCTA8
                </h1>
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg"
                    >
                        {isMobileMenuOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden fixed inset-0 z-40 bg-white dark:bg-slate-800 pt-20 px-4 transition-colors">
                    <nav className="space-y-2">
                        {NAV_ITEMS.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-4 rounded-xl text-lg
                  ${isActive
                                        ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                                    }
                `}
                            >
                                <item.icon className="w-6 h-6" />
                                {item.label}
                            </NavLink>
                        ))}
                        <button
                            onClick={() => {
                                setIsMobileMenuOpen(false);
                                logout();
                            }}
                            className="flex items-center gap-3 px-4 py-4 rounded-xl text-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-red-600 dark:hover:text-red-400 w-full text-left"
                        >
                            <LogOut className="w-6 h-6" />
                            Logout
                        </button>
                    </nav>
                </div>
            )}

            {/* Main Content */}
            <main className="flex-1 overflow-auto md:p-8 p-4 pt-20 md:pt-8 w-full max-w-7xl mx-auto">
                <Outlet />
            </main>
        </div>
    );
};
