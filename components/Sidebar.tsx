
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import type { Screen } from '../types';
import { DashboardIcon, RestaurantIcon, FunctionsIcon, EmployeesIcon, TasksIcon, ReportsIcon, LogoutIcon, ChevronLeftIcon, MenuIcon } from './icons';

interface SidebarProps {
    currentScreen: Screen;
    setCurrentScreen: (screen: Screen) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentScreen, setCurrentScreen }) => {
    const { state, dispatch } = useData();
    const [isMinimized, setIsMinimized] = useState(false);
    
    const handleLogout = () => {
        dispatch({ type: 'SET_CURRENT_USER', payload: null });
    };

    const navItems = state.currentUser?.accessLevel === 'employee' ? [
        { id: 'my-tasks', label: 'Minhas Tarefas', icon: TasksIcon, screen: 'my-tasks' as Screen },
    ] : [
        { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon, screen: 'dashboard' as Screen },
        { id: 'restaurants', label: 'Restaurantes', icon: RestaurantIcon, screen: 'restaurants' as Screen },
        { id: 'functions', label: 'Funções', icon: FunctionsIcon, screen: 'functions' as Screen },
        { id: 'employees', label: 'Funcionários', icon: EmployeesIcon, screen: 'employees' as Screen },
        { id: 'tasks', label: 'Tarefas', icon: TasksIcon, screen: 'tasks' as Screen },
        { id: 'reports', label: 'Relatórios', icon: ReportsIcon, screen: 'reports' as Screen },
    ];

    return (
        <aside className={`flex flex-col bg-gray-800 text-gray-200 transition-all duration-300 ${isMinimized ? 'w-20' : 'w-64'}`}>
            <div className={`flex items-center p-4 border-b border-gray-700 ${isMinimized ? 'justify-center' : 'justify-between'}`}>
                {!isMinimized && <h1 className="text-xl font-bold text-primary">Gerência</h1>}
                 <button onClick={() => setIsMinimized(!isMinimized)} className="p-2 rounded-md hover:bg-gray-700">
                    {isMinimized ? <MenuIcon className="h-6 w-6" /> : <ChevronLeftIcon className="h-6 w-6" />}
                </button>
            </div>

            <nav className="flex-1 px-2 py-4 space-y-2">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setCurrentScreen(item.screen)}
                        className={`w-full flex items-center p-3 rounded-md transition-colors ${
                            currentScreen === item.screen ? 'bg-primary text-gray-900' : 'hover:bg-gray-700'
                        } ${isMinimized ? 'justify-center' : ''}`}
                    >
                        <item.icon className="h-6 w-6" />
                        {!isMinimized && <span className="ml-4 font-semibold">{item.label}</span>}
                    </button>
                ))}
            </nav>

            <div className="p-2 border-t border-gray-700">
                <button
                    onClick={handleLogout}
                    className={`w-full flex items-center p-3 rounded-md transition-colors hover:bg-red-500 hover:text-white ${isMinimized ? 'justify-center' : ''}`}
                >
                    <LogoutIcon className="h-6 w-6" />
                    {!isMinimized && <span className="ml-4 font-semibold">Sair</span>}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
