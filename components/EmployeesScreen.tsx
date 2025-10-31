
import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import type { Employee, AccessLevel, Frequency } from '../types';
import { timeOptions } from '../utils';

// Simple hashing for demo purposes
async function hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

const EmployeesScreen: React.FC = () => {
    const { state, dispatch } = useData();
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [accessLevel, setAccessLevel] = useState<AccessLevel>('employee');
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('17:00');
    const [scheduleFrequency, setScheduleFrequency] = useState<Frequency>('daily');
    const [assignedRestaurantId, setAssignedRestaurantId] = useState('');
    const [roleId, setRoleId] = useState('');
    const [error, setError] = useState('');

    const availableRoles = state.roles.filter(r => r.restaurantId === assignedRestaurantId);
    
    useEffect(() => {
        if (editingEmployee) {
            setEmail(editingEmployee.email);
            setAccessLevel(editingEmployee.accessLevel);
            setStartTime(editingEmployee.workSchedule.start);
            setEndTime(editingEmployee.workSchedule.end);
            setScheduleFrequency(editingEmployee.scheduleFrequency);
            setAssignedRestaurantId(editingEmployee.assignedRestaurantId);
            setRoleId(editingEmployee.roleId);
            setPassword(''); // Don't pre-fill password
        } else {
            resetForm();
        }
    }, [editingEmployee]);

    const resetForm = () => {
        setEmail('');
        setPassword('');
        setAccessLevel('employee');
        setStartTime('09:00');
        setEndTime('17:00');
        setScheduleFrequency('daily');
        setAssignedRestaurantId('');
        setRoleId('');
        setError('');
        setEditingEmployee(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if ((!editingEmployee && !password) || !email || !assignedRestaurantId || !roleId) {
            setError('Por favor, preencha todos os campos obrigatórios.');
            return;
        }
        
        const passwordHash = password ? await hashPassword(password) : (editingEmployee ? editingEmployee.passwordHash : '');
        if (!passwordHash) {
             setError('Senha é obrigatória para novos funcionários.');
             return;
        }

        const employeeData = {
            id: editingEmployee ? editingEmployee.id : `emp-${Date.now()}`,
            email,
            passwordHash,
            accessLevel,
            workSchedule: { start: startTime, end: endTime },
            scheduleFrequency,
            assignedRestaurantId,
            roleId,
        };

        if (editingEmployee) {
            dispatch({ type: 'UPDATE_EMPLOYEE', payload: employeeData });
        } else {
            dispatch({ type: 'ADD_EMPLOYEE', payload: employeeData });
        }
        resetForm();
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-primary mb-6">Gerenciar Funcionários</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 bg-gray-800 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">{editingEmployee ? 'Editar Funcionário' : 'Adicionar Novo Funcionário'}</h2>
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <input type="email" placeholder="Email (Gmail)" value={email} onChange={e => setEmail(e.target.value)} required className="w-full p-2 bg-gray-700 rounded-md" />
                        <input type="password" placeholder={editingEmployee ? "Nova Senha (deixe em branco para não alterar)" : "Senha"} value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 bg-gray-700 rounded-md" />
                        <select value={assignedRestaurantId} onChange={e => { setAssignedRestaurantId(e.target.value); setRoleId(''); }} required className="w-full p-2 bg-gray-700 rounded-md">
                            <option value="">Selecione o Restaurante</option>
                            {state.restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                        <select value={roleId} onChange={e => setRoleId(e.target.value)} required className="w-full p-2 bg-gray-700 rounded-md" disabled={!assignedRestaurantId}>
                            <option value="">Selecione a Função</option>
                            {availableRoles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                        <select value={accessLevel} onChange={e => setAccessLevel(e.target.value as AccessLevel)} className="w-full p-2 bg-gray-700 rounded-md">
                            <option value="employee">Funcionário</option>
                            <option value="manager">Gerente</option>
                            <option value="owner">Proprietário</option>
                        </select>
                        <div className="flex gap-2">
                             <select value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full p-2 bg-gray-700 rounded-md"><option value="">Início</option>{timeOptions.map(t => <option key={t} value={t}>{t}</option>)}</select>
                             <select value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full p-2 bg-gray-700 rounded-md"><option value="">Fim</option>{timeOptions.map(t => <option key={t} value={t}>{t}</option>)}</select>
                        </div>
                         <select value={scheduleFrequency} onChange={e => setScheduleFrequency(e.target.value as Frequency)} className="w-full p-2 bg-gray-700 rounded-md">
                            <option value="daily">Diária</option>
                            <option value="weekly">Semanal</option>
                            <option value="bi-weekly">Quinzenal</option>
                            <option value="monthly">Mensal</option>
                        </select>
                        {error && <p className="text-red-500 text-sm">{error}</p>}
                        <div className="flex gap-2">
                            {editingEmployee && <button type="button" onClick={resetForm} className="w-full bg-gray-600 font-bold py-2 rounded-md hover:bg-gray-500">Cancelar</button>}
                            <button type="submit" className="w-full bg-primary text-gray-900 font-bold py-2 rounded-md hover:bg-primary-focus">{editingEmployee ? 'Salvar Alterações' : 'Adicionar'}</button>
                        </div>
                    </form>
                </div>
                <div className="lg:col-span-2 bg-gray-800 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">Lista de Funcionários</h2>
                    <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                        {state.employees.map(emp => (
                            <div key={emp.id} className="bg-gray-700 p-3 rounded-md flex justify-between items-center">
                                <div>
                                    <p className="font-bold">{emp.email}</p>
                                    <p className="text-sm text-gray-400">{state.roles.find(r => r.id === emp.roleId)?.name || 'Função não definida'} @ {state.restaurants.find(r => r.id === emp.assignedRestaurantId)?.name || 'Restaurante não definido'}</p>
                                </div>
                                <button onClick={() => setEditingEmployee(emp)} className="text-sm bg-gray-600 px-3 py-1 rounded hover:bg-gray-500">Editar</button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeesScreen;
