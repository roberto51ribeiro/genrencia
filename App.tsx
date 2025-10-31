
import React, { useState, useMemo } from 'react';
import { DataProvider, useData } from './context/DataContext';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import RestaurantScreen from './components/RestaurantScreen';
import FunctionsScreen from './components/FunctionsScreen';
import EmployeesScreen from './components/EmployeesScreen';
import TasksScreen from './components/TasksScreen';
import MyTasksScreen from './components/MyTasksScreen';
import ReportsScreen from './components/ReportsScreen';
import type { Screen } from './types';

const AppContent: React.FC = () => {
    const { state } = useData();
    const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');

    const ScreenComponent = useMemo(() => {
        if (!state.currentUser) return null;
        if (state.currentUser.accessLevel === 'employee') {
            return <MyTasksScreen />;
        }
        switch (currentScreen) {
            case 'dashboard':
                return <Dashboard />;
            case 'restaurants':
                return <RestaurantScreen />;
            case 'functions':
                return <FunctionsScreen />;
            case 'employees':
                return <EmployeesScreen />;
            case 'tasks':
                return <TasksScreen />;
            case 'reports':
                return <ReportsScreen />;
            case 'my-tasks':
                return <MyTasksScreen />;
            default:
                return <Dashboard />;
        }
    }, [currentScreen, state.currentUser]);

    if (!state.isInitialized) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-900">
                <div className="text-primary text-xl">Carregando...</div>
            </div>
        );
    }

    if (!state.currentUser) {
        return <Login />;
    }

    return (
        <div className="flex h-screen bg-gray-900 text-gray-200">
            <Sidebar currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} />
            <main className="flex-1 p-6 overflow-y-auto">
                {ScreenComponent}
            </main>
        </div>
    );
};


const App: React.FC = () => {
    return (
        <DataProvider>
            <AppContent />
        </DataProvider>
    );
};

export default App;
