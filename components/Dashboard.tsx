
import React from 'react';
import { useData } from '../context/DataContext';

const Dashboard: React.FC = () => {
    const { state } = useData();
    const { tasks, employees, timeLogs } = state;
    
    const overdueTasks = tasks.filter(task => {
        // This is a simplified check. A real app would need robust date/time logic.
        const deadlineDate = new Date(); // Mocking deadline for demonstration
        return !task.isCompleted && new Date() > deadlineDate;
    });

    const today = new Date().toDateString();
    const clockedInEmployeeIds = new Set(timeLogs.filter(log => new Date(log.timestamp).toDateString() === today && log.type === 'arrival').map(log => log.employeeId));
    
    const absentEmployees = employees.filter(emp => !clockedInEmployeeIds.has(emp.id));

    // This is a simplified check for lateness
    const lateEmployees = timeLogs.filter(log => {
        if (log.type !== 'arrival' || new Date(log.timestamp).toDateString() !== today) return false;
        const employee = employees.find(e => e.id === log.employeeId);
        if (!employee) return false;
        
        const arrivalTime = new Date(log.timestamp);
        const [hour, minute] = employee.workSchedule.start.split(':').map(Number);
        const scheduledTime = new Date();
        scheduledTime.setHours(hour, minute, 0, 0);
        
        return arrivalTime > scheduledTime;
    }).map(log => employees.find(e => e.id === log.employeeId)).filter(Boolean);

    return (
        <div>
            <h1 className="text-3xl font-bold text-primary mb-6">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h2 className="text-xl font-semibold text-red-400 mb-4">Alertas de Tarefas Atrasadas ({overdueTasks.length})</h2>
                    {overdueTasks.length > 0 ? (
                        <ul className="space-y-2">
                            {overdueTasks.slice(0, 5).map(task => (
                                <li key={task.id} className="text-sm p-2 bg-gray-700 rounded">{task.description}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-400">Nenhuma tarefa atrasada.</p>
                    )}
                </div>

                <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h2 className="text-xl font-semibold text-yellow-400 mb-4">Funcionários Ausentes Hoje ({absentEmployees.length})</h2>
                     {absentEmployees.length > 0 ? (
                        <ul className="space-y-2">
                            {absentEmployees.slice(0, 5).map(emp => (
                                <li key={emp.id} className="text-sm p-2 bg-gray-700 rounded">{emp.email}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-400">Todos os funcionários presentes.</p>
                    )}
                </div>

                <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h2 className="text-xl font-semibold text-orange-400 mb-4">Funcionários Atrasados Hoje ({lateEmployees.length})</h2>
                    {lateEmployees.length > 0 ? (
                        <ul className="space-y-2">
                            {lateEmployees.slice(0, 5).map(emp => emp && (
                                <li key={emp.id} className="text-sm p-2 bg-gray-700 rounded">{emp.email}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-400">Nenhum funcionário atrasado.</p>
                    )}
                </div>
            </div>
            <div className="mt-8 bg-gray-800 p-6 rounded-lg shadow-lg">
                <h2 className="text-xl font-semibold text-primary mb-4">Bem-vindo(a), {state.currentUser?.email}</h2>
                <p className="text-gray-400">Utilize o menu lateral para gerenciar seu restaurante. Aqui você pode organizar, auditar e otimizar tarefas, controlar horários e ponto, gerar relatórios e manter sua equipe alinhada com eficiência e profissionalismo.</p>
            </div>
        </div>
    );
};

export default Dashboard;
