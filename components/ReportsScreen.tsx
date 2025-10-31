
import React from 'react';
import { useData } from '../context/DataContext';

const ReportsScreen: React.FC = () => {
    const { state } = useData();
    const { tasks, timeLogs, employees } = state;

    const completedTasks = tasks.filter(t => t.isCompleted && t.completedAt);
    const averageCompletionTime = completedTasks.reduce((acc, task) => {
        // This is a dummy calculation
        return acc + task.deadlineMinutes * 0.8; 
    }, 0) / (completedTasks.length || 1);

    return (
        <div>
            <h1 className="text-3xl font-bold text-primary mb-6">Relatórios de Desempenho</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-gray-800 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">Eficiência de Tarefas</h2>
                     <div className="flex justify-between items-baseline">
                        <p className="text-gray-400">Total de Tarefas Concluídas:</p>
                        <p className="text-2xl font-bold">{completedTasks.length}</p>
                    </div>
                     <div className="flex justify-between items-baseline mt-2">
                        <p className="text-gray-400">Tempo Médio de Conclusão (simulado):</p>
                        <p className="text-2xl font-bold">{averageCompletionTime.toFixed(2)} min</p>
                    </div>
                    <div className="mt-4">
                         <h3 className="font-semibold mb-2">Tarefas Concluídas Recentemente:</h3>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {completedTasks.slice(-5).reverse().map(task => (
                                <div key={task.id} className="bg-gray-700 p-2 rounded">
                                    <p>{task.description}</p>
                                    <p className="text-xs text-gray-400">Por: {employees.find(e => e.id === task.assignedEmployeeId)?.email || 'N/A'}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="bg-gray-800 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">Registros de Ponto</h2>
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                        {timeLogs.length > 0 ? [...timeLogs].reverse().map(log => (
                            <div key={log.id} className={`bg-gray-700 p-3 rounded-md border-l-4 ${log.type === 'arrival' ? 'border-green-500' : 'border-red-500'}`}>
                                <p className="font-bold">{employees.find(e => e.id === log.employeeId)?.email || 'Desconhecido'}</p>
                                <p className="text-sm text-gray-400">{new Date(log.timestamp).toLocaleString('pt-BR')} - <span className="capitalize">{log.type === 'arrival' ? 'Chegada' : 'Saída'}</span></p>
                            </div>
                        )) : <p className="text-gray-400">Nenhum registro de ponto encontrado.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportsScreen;
