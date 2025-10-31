
import React, { createContext, useReducer, useContext, useEffect, ReactNode } from 'react';
import type { AppState, Action, User } from '../types';

const initialState: AppState = {
    isInitialized: false,
    currentUser: null,
    users: [],
    restaurants: [],
    roles: [],
    employees: [],
    tasks: [],
    timeLogs: [],
    reminders: [],
};

function dataReducer(state: AppState, action: Action): AppState {
    const newState = ((): AppState => {
        switch (action.type) {
            case 'INITIALIZE_STATE':
                return action.payload;
            case 'SET_CURRENT_USER':
                return { ...state, currentUser: action.payload };
            case 'ADD_USER':
                return { ...state, users: [...state.users, action.payload] };
            case 'ADD_RESTAURANT':
                return { ...state, restaurants: [...state.restaurants, action.payload] };
            case 'ADD_ROLE':
                 return { ...state, roles: [...state.roles, action.payload] };
            case 'ADD_EMPLOYEE':
                 return { ...state, employees: [...state.employees, action.payload] };
            case 'UPDATE_EMPLOYEE':
                return { ...state, employees: state.employees.map(e => e.id === action.payload.id ? action.payload : e) };
            case 'ADD_TASK':
                 return { ...state, tasks: [...state.tasks, action.payload] };
            case 'UPDATE_TASK':
                return { ...state, tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t) };
            case 'ADD_TIME_LOG':
                return { ...state, timeLogs: [...state.timeLogs, action.payload] };
            case 'ADD_REMINDER':
                return { ...state, reminders: [...state.reminders, action.payload] };
            default:
                return state;
        }
    })();
    
    if (newState.isInitialized) {
        localStorage.setItem('restaurantAppData', JSON.stringify(newState));
    }
    return newState;
}

const DataContext = createContext<{ state: AppState; dispatch: React.Dispatch<Action> } | undefined>(undefined);

export const DataProvider: React.FC<{children: ReactNode}> = ({ children }) => {
    const [state, dispatch] = useReducer(dataReducer, initialState);

    useEffect(() => {
        try {
            const savedState = localStorage.getItem('restaurantAppData');
            if (savedState) {
                const parsedState = JSON.parse(savedState);
                dispatch({ type: 'INITIALIZE_STATE', payload: { ...parsedState, isInitialized: true, currentUser: null } });
            } else {
                dispatch({ type: 'INITIALIZE_STATE', payload: { ...initialState, isInitialized: true } });
            }
        } catch (error) {
            console.error("Failed to load state from localStorage", error);
            dispatch({ type: 'INITIALIZE_STATE', payload: { ...initialState, isInitialized: true } });
        }
    }, []);

    return (
        <DataContext.Provider value={{ state, dispatch }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};
