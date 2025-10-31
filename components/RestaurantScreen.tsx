
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import type { Restaurant, Location } from '../types';
import { timeOptions, weekDays } from '../utils';

const RestaurantScreen: React.FC = () => {
    const { state, dispatch } = useData();
    const [name, setName] = useState('');
    const [startTime, setStartTime] = useState('08:00');
    const [endTime, setEndTime] = useState('22:00');
    const [operatingDays, setOperatingDays] = useState<string[]>([]);
    const [location, setLocation] = useState<Location | null>(null);
    const [error, setError] = useState('');
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);

    const handleGetLocation = () => {
        setIsFetchingLocation(true);
        setError('');
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                });
                setIsFetchingLocation(false);
            },
            (error) => {
                setError('Não foi possível obter a localização. Verifique as permissões do navegador.');
                setIsFetchingLocation(false);
            }
        );
    };
    
    const handleDayToggle = (day: string) => {
        setOperatingDays(prev => 
            prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !location || operatingDays.length === 0) {
            setError('Por favor, preencha todos os campos e obtenha a localização.');
            return;
        }
        setError('');
        const newRestaurant: Restaurant = {
            id: `rest-${Date.now()}`,
            name,
            location,
            operatingHours: { start: startTime, end: endTime },
            operatingDays,
        };
        dispatch({ type: 'ADD_RESTAURANT', payload: newRestaurant });
        setName('');
        setLocation(null);
        setOperatingDays([]);
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-primary mb-6">Gerenciar Restaurantes</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-gray-800 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">Adicionar Novo Restaurante</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Nome do Restaurante</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md" required />
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-gray-400 mb-2">Dias de Funcionamento</label>
                             <div className="flex flex-wrap gap-2">
                                 {weekDays.map(day => (
                                     <button type="button" key={day} onClick={() => handleDayToggle(day)} className={`px-3 py-1 rounded-full text-sm font-semibold ${operatingDays.includes(day) ? 'bg-primary text-gray-900' : 'bg-gray-700 text-gray-200'}`}>
                                         {day}
                                     </button>
                                 ))}
                             </div>
                        </div>
                        <div className="flex gap-4">
                             <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-400">Horário de Abertura</label>
                                <select value={startTime} onChange={e => setStartTime(e.target.value)} className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md">
                                    {timeOptions.map(time => <option key={time} value={time}>{time}</option>)}
                                </select>
                            </div>
                             <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-400">Horário de Fechamento</label>
                                <select value={endTime} onChange={e => setEndTime(e.target.value)} className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md">
                                    {timeOptions.map(time => <option key={time} value={time}>{time}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <button type="button" onClick={handleGetLocation} disabled={isFetchingLocation} className="w-full p-2 bg-gray-600 rounded-md hover:bg-gray-500 disabled:bg-gray-700 disabled:cursor-not-allowed">
                                {isFetchingLocation ? 'Obtendo...' : 'Obter Localização Atual'}
                            </button>
                            {location && <p className="text-green-500 text-sm mt-2">Localização obtida com sucesso!</p>}
                        </div>
                         {error && <p className="text-red-500 text-sm">{error}</p>}
                        <button type="submit" className="w-full bg-primary text-gray-900 font-bold py-2 rounded-md hover:bg-primary-focus">Adicionar Restaurante</button>
                    </form>
                </div>
                <div className="bg-gray-800 p-6 rounded-lg">
                     <h2 className="text-xl font-semibold mb-4">Restaurantes Cadastrados</h2>
                     <div className="space-y-4 max-h-96 overflow-y-auto">
                        {state.restaurants.length > 0 ? state.restaurants.map(r => (
                             <div key={r.id} className="bg-gray-700 p-4 rounded-md">
                                 <h3 className="font-bold">{r.name}</h3>
                                 <p className="text-sm text-gray-400">Abre {r.operatingDays.join(', ')}</p>
                                 <p className="text-sm text-gray-400">Das {r.operatingHours.start} às {r.operatingHours.end}</p>
                             </div>
                        )) : <p className="text-gray-400">Nenhum restaurante cadastrado.</p>}
                     </div>
                </div>
            </div>
        </div>
    );
};

export default RestaurantScreen;
