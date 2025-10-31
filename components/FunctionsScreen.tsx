
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import type { Role } from '../types';

const FunctionsScreen: React.FC = () => {
    const { state, dispatch } = useData();
    const [name, setName] = useState('');
    const [restaurantId, setRestaurantId] = useState<string>('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !restaurantId) {
            setError('Por favor, preencha todos os campos.');
            return;
        }
        setError('');
        const newRole: Role = {
            id: `role-${Date.now()}`,
            name,
            restaurantId,
        };
        dispatch({ type: 'ADD_ROLE', payload: newRole });
        setName('');
    };
    
    return (
        <div>
            <h1 className="text-3xl font-bold text-primary mb-6">Gerenciar Funções</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-gray-800 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">Criar Nova Função</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Restaurante</label>
                            <select value={restaurantId} onChange={e => setRestaurantId(e.target.value)} className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md" required>
                                <option value="">Selecione um restaurante</option>
                                {state.restaurants.map(r => (
                                    <option key={r.id} value={r.id}>{r.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Nome da Função</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md" required />
                        </div>
                        {error && <p className="text-red-500 text-sm">{error}</p>}
                        <button type="submit" className="w-full bg-primary text-gray-900 font-bold py-2 rounded-md hover:bg-primary-focus">Adicionar Função</button>
                    </form>
                </div>
                <div className="bg-gray-800 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">Funções Cadastradas</h2>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                        {state.roles.length > 0 ? state.roles.map(role => (
                            <div key={role.id} className="bg-gray-700 p-4 rounded-md">
                                <h3 className="font-bold">{role.name}</h3>
                                <p className="text-sm text-gray-400">
                                    Restaurante: {state.restaurants.find(r => r.id === role.restaurantId)?.name || 'Desconhecido'}
                                </p>
                            </div>
                        )) : <p className="text-gray-400">Nenhuma função cadastrada.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FunctionsScreen;
