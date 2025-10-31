
import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import type { User } from '../types';

// A simple hashing function for demonstration. 
// In a real app, use a proper library like bcrypt.
async function hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}


const Login: React.FC = () => {
    const { state, dispatch } = useData();
    const [isRegisteringOwner, setIsRegisteringOwner] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const hasOwner = state.users.some(u => u.accessLevel === 'owner');
        setIsRegisteringOwner(!hasOwner);
    }, [state.users]);

     useEffect(() => {
        const savedEmail = localStorage.getItem('rememberedEmail');
        if (savedEmail) {
            setEmail(savedEmail);
            setRememberMe(true);
        }
    }, []);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError('As senhas não coincidem.');
            return;
        }
        if (password.length < 6) {
            setError('A senha deve ter pelo menos 6 caracteres.');
            return;
        }
        
        const passwordHash = await hashPassword(password);
        const newOwner: User = {
            id: `user-${Date.now()}`,
            email,
            passwordHash,
            accessLevel: 'owner',
        };
        dispatch({ type: 'ADD_USER', payload: newOwner });
        dispatch({ type: 'SET_CURRENT_USER', payload: newOwner });
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        const allUsers = [...state.users, ...state.employees];
        const user = allUsers.find(u => u.email === email);
        if (user) {
            const passwordHash = await hashPassword(password);
            if (user.passwordHash === passwordHash) {
                if (rememberMe) {
                    localStorage.setItem('rememberedEmail', email);
                } else {
                    localStorage.removeItem('rememberedEmail');
                }
                dispatch({ type: 'SET_CURRENT_USER', payload: { ...user, id: user.id } });
            } else {
                setError('Senha incorreta.');
            }
        } else {
            setError('Usuário não encontrado.');
        }
    };

    const renderRegisterForm = () => (
        <form onSubmit={handleRegister} className="space-y-6">
            <h2 className="text-2xl font-bold text-center text-primary">Criar Conta de Proprietário</h2>
            <p className="text-center text-gray-400">Este é o primeiro acesso. Crie a conta principal.</p>
            <div>
                <label className="block text-sm font-medium text-gray-400">Email (Gmail)</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 w-full p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400">Senha</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 w-full p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400">Confirmar Senha</label>
                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="mt-1 w-full p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary" />
            </div>
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <button type="submit" className="w-full bg-primary text-gray-900 font-bold py-3 rounded-md hover:bg-primary-focus transition-colors">Registrar</button>
        </form>
    );

    const renderLoginForm = () => (
        <form onSubmit={handleLogin} className="space-y-6">
             <h2 className="text-2xl font-bold text-center text-primary">Entrar</h2>
            <div>
                <label className="block text-sm font-medium text-gray-400">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 w-full p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400">Senha</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 w-full p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary" />
            </div>
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <input id="remember-me" name="remember-me" type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-4 w-4 text-primary bg-gray-700 border-gray-600 rounded focus:ring-primary"/>
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-400">Lembrar-me</label>
                </div>
            </div>
             {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <button type="submit" className="w-full bg-primary text-gray-900 font-bold py-3 rounded-md hover:bg-primary-focus transition-colors">Entrar</button>
        </form>
    );

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900">
            <div className="max-w-md w-full bg-gray-800 p-8 rounded-lg shadow-lg">
                 <h1 className="text-3xl font-bold text-center text-white mb-2">Gerência 88.44.112</h1>
                {isRegisteringOwner ? renderRegisterForm() : renderLoginForm()}
            </div>
        </div>
    );
};

export default Login;
