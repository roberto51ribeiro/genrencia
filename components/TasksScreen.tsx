
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import type { Task, Frequency } from '../types';
import { timeOptions } from '../utils';

const TasksScreen: React.FC = () => {
    const { state, dispatch } = useData();
    const [description, setDescription] = useState('');
    const [assignedEmployeeId, setAssignedEmployeeId] = useState('');
    const [restaurantId, setRestaurantId] = useState('');
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('10:00');
    const [deadlineMinutes, setDeadlineMinutes] = useState(60);
    const [frequency, setFrequency] = useState<Frequency>('daily');
    const [error, setError] = useState('');

    const employeesInRestaurant = state.employees.filter(e => e.assignedRestaurantId === restaurantId);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description || !assignedEmployeeId || !restaurantId) {
            setError('Preencha todos os campos.');
            return;
        }
        setError('');
        const newTask: Task = {
            id: `task-${Date.now()}`,
            description,
            assignedEmployeeId,
            restaurantId,
            startTime,
            endTime,
            deadlineMinutes,
            frequency,
            isCompleted: false,
        };
        dispatch({ type: 'ADD_TASK', payload: newTask });
        setDescription('');
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-primary mb-6">Gerenciar Tarefas</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 bg-gray-800 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">Adicionar Nova Tarefa</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Descrição da Tarefa" required className="w-full p-2 bg-gray-700 rounded-md" rows={3}></textarea>
                        <select value={restaurantId} onChange={e => {setRestaurantId(e.target.value); setAssignedEmployeeId('');}} required className="w-full p-2 bg-gray-700 rounded-md">
                            <option value="">Selecione o Restaurante</option>
                            {state.restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                        <select value={assignedEmployeeId} onChange={e => setAssignedEmployeeId(e.target.value)} required className="w-full p-2 bg-gray-700 rounded-md" disabled={!restaurantId}>
                            <option value="">Selecione o Funcionário</option>
                            {employeesInRestaurant.map(e => <option key={e.id} value={e.id}>{e.email}</option>)}
                        </select>
                        <div className="flex gap-2"><select value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full p-2 bg-gray-700 rounded-md">{timeOptions.map(t => <option key={t} value={t}>{t}</option>)}</select><select value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full p-2 bg-gray-700 rounded-md">{timeOptions.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                        <input type="number" placeholder="Prazo (minutos)" value={deadlineMinutes} onChange={e => setDeadlineMinutes(Number(e.target.value))} required className="w-full p-2 bg-gray-700 rounded-md" />
                        <select value={frequency} onChange={e => setFrequency(e.target.value as Frequency)} className="w-full p-2 bg-gray-700 rounded-md">
                            <option value="one-time">Única</option>
                            <option value="daily">Diária</option>
                            <option value="weekly">Semanal</option>
                            <option value="bi-weekly">Quinzenal</option>
                            <option value="monthly">Mensal</option>
                        </select>
                        {error && <p className="text-red-500 text-sm">{error}</p>}
                        <button type="submit" className="w-full bg-primary text-gray-900 font-bold py-2 rounded-md hover:bg-primary-focus">Adicionar Tarefa</button>
                    </form>
                </div>
                <div className="lg:col-span-2 bg-gray-800 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">Tarefas Agendadas</h2>
                    <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                        {state.tasks.map(task => (
                            <div key={task.id} className={`bg-gray-700 p-3 rounded-md ${task.isCompleted ? 'opacity-50' : ''}`}>
                                <p className="font-bold">{task.description}</p>
                                <p className="text-sm text-gray-400">Para: {state.employees.find(e=>e.id === task.assignedEmployeeId)?.email || 'N/A'}</p>
                                <p className="text-sm text-gray-400">Status: {task.isCompleted ? 'Concluída' : 'Pendente'}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TasksScreen;
