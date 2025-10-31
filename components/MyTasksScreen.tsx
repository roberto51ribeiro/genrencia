
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { calculateDistance } from '../utils';
import type { TimeLog, Location, Reminder } from '../types';

const MyTasksScreen: React.FC = () => {
    const { state, dispatch } = useData();
    const [locationError, setLocationError] = useState('');
    const [isProcessingLocation, setIsProcessingLocation] = useState(false);
    const [reminder, setReminder] = useState('');
    const [file, setFile] = useState<File | null>(null);

    const currentUserAsEmployee = state.employees.find(e => e.id === state.currentUser?.id);
    const myTasks = state.tasks.filter(t => t.assignedEmployeeId === state.currentUser?.id);

    const handleClockIn = (type: 'arrival' | 'departure') => {
        setIsProcessingLocation(true);
        setLocationError('');
        if (!currentUserAsEmployee) {
             setLocationError('Funcionário não encontrado.');
             setIsProcessingLocation(false);
             return;
        }
        const restaurant = state.restaurants.find(r => r.id === currentUserAsEmployee.assignedRestaurantId);
        if (!restaurant) {
            setLocationError('Restaurante não encontrado.');
            setIsProcessingLocation(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const currentLocation: Location = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                };
                const distance = calculateDistance(currentLocation, restaurant.location);

                if (distance <= 50) {
                    const newLog: TimeLog = {
                        id: `log-${Date.now()}`,
                        employeeId: currentUserAsEmployee.id,
                        type,
                        timestamp: new Date(),
                        location: currentLocation,
                    };
                    dispatch({ type: 'ADD_TIME_LOG', payload: newLog });
                } else {
                    setLocationError(`Você está a ${distance.toFixed(0)} metros de distância. Aproxime-se do restaurante (máx 50m).`);
                }
                setIsProcessingLocation(false);
            },
            () => {
                setLocationError('Não foi possível obter a localização.');
                setIsProcessingLocation(false);
            }
        );
    };
    
    const handleCompleteTask = (taskId: string) => {
        const task = state.tasks.find(t => t.id === taskId);
        if (task) {
            dispatch({ type: 'UPDATE_TASK', payload: { ...task, isCompleted: true, completedAt: new Date() } });
        }
    };

    const handleSendReminder = (e: React.FormEvent) => {
        e.preventDefault();
        if (!reminder || !currentUserAsEmployee) return;
        const newReminder: Reminder = {
            id: `rem-${Date.now()}`,
            employeeId: currentUserAsEmployee.id,
            message: reminder,
            timestamp: new Date()
        };
        dispatch({type: 'ADD_REMINDER', payload: newReminder});
        setReminder('');
        // File sending logic would go here. For now, just reset.
        if (file) {
            console.log("Enviando arquivo:", file.name);
            setFile(null);
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-primary mb-6">Minhas Tarefas e Ponto</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-gray-800 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">Tarefas Pendentes</h2>
                    <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                        {myTasks.filter(t => !t.isCompleted).map(task => (
                            <div key={task.id} className="bg-gray-700 p-3 rounded-md flex justify-between items-center">
                                <div>
                                    <p className="font-bold">{task.description}</p>
                                    <p className="text-sm text-gray-400">Horário: {task.startTime} - {task.endTime}</p>
                                </div>
                                <button onClick={() => handleCompleteTask(task.id)} className="bg-green-600 px-3 py-1 rounded hover:bg-green-500">Concluir</button>
                            </div>
                        ))}
                         {myTasks.filter(t => !t.isCompleted).length === 0 && <p className="text-gray-400">Nenhuma tarefa pendente.</p>}
                    </div>
                </div>
                <div className="lg:col-span-1 bg-gray-800 p-6 rounded-lg space-y-6">
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Registro de Ponto</h2>
                        <div className="flex gap-4">
                            <button onClick={() => handleClockIn('arrival')} disabled={isProcessingLocation} className="w-full bg-blue-600 font-bold py-2 rounded hover:bg-blue-500 disabled:bg-gray-600">Chegada</button>
                            <button onClick={() => handleClockIn('departure')} disabled={isProcessingLocation} className="w-full bg-red-600 font-bold py-2 rounded hover:bg-red-500 disabled:bg-gray-600">Saída</button>
                        </div>
                        {isProcessingLocation && <p className="text-yellow-400 text-sm mt-2">Processando localização...</p>}
                        {locationError && <p className="text-red-400 text-sm mt-2">{locationError}</p>}
                    </div>
                     <div>
                        <h2 className="text-xl font-semibold mb-4">Lembretes e Arquivos</h2>
                        <form onSubmit={handleSendReminder} className="space-y-4">
                            <textarea value={reminder} onChange={e => setReminder(e.target.value)} placeholder="Deixar um lembrete para seus superiores..." className="w-full p-2 bg-gray-700 rounded-md" rows={3}></textarea>
                            <input type="file" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-gray-900 hover:file:bg-primary-focus"/>
                            <button type="submit" className="w-full bg-primary text-gray-900 font-bold py-2 rounded-md hover:bg-primary-focus">Enviar</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyTasksScreen;
