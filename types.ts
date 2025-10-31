
export type AccessLevel = 'owner' | 'manager' | 'employee';
export type Screen = 'dashboard' | 'restaurants' | 'functions' | 'employees' | 'tasks' | 'my-tasks' | 'reports';
export type Frequency = 'one-time' | 'daily' | 'weekly' | 'bi-weekly' | 'monthly';

export interface User {
    id: string;
    email: string;
    passwordHash: string;
    accessLevel: AccessLevel;
}

export interface Location {
    latitude: number;
    longitude: number;
}

export interface Restaurant {
    id: string;
    name: string;
    location: Location;
    operatingHours: { start: string; end: string };
    operatingDays: string[];
}

export interface Role {
    id: string;
    name: string;
    restaurantId: string;
}

export interface Employee {
    id: string;
    email: string;
    passwordHash: string;
    accessLevel: AccessLevel;
    workSchedule: { start: string; end: string };
    scheduleFrequency: Frequency;
    assignedRestaurantId: string;
    roleId: string;
}

export interface Task {
    id: string;
    description: string;
    assignedEmployeeId: string;
    restaurantId: string;
    startTime: string;
    endTime: string;
    deadlineMinutes: number;
    frequency: Frequency;
    isCompleted: boolean;
    completedAt?: Date;
}

export interface TimeLog {
    id: string;
    employeeId: string;
    type: 'arrival' | 'departure';
    timestamp: Date;
    location: Location;
}

export interface Reminder {
    id: string;
    employeeId: string;
    message: string;
    timestamp: Date;
}

export interface AppState {
    isInitialized: boolean;
    currentUser: (User & { id: string }) | null;
    users: User[];
    restaurants: Restaurant[];
    roles: Role[];
    employees: Employee[];
    tasks: Task[];
    timeLogs: TimeLog[];
    reminders: Reminder[];
}

export type Action =
    | { type: 'INITIALIZE_STATE'; payload: AppState }
    | { type: 'SET_CURRENT_USER'; payload: (User & { id: string }) | null }
    | { type: 'ADD_USER'; payload: User }
    | { type: 'ADD_RESTAURANT'; payload: Restaurant }
    | { type: 'ADD_ROLE'; payload: Role }
    | { type: 'ADD_EMPLOYEE'; payload: Employee }
    | { type: 'UPDATE_EMPLOYEE'; payload: Employee }
    | { type: 'ADD_TASK'; payload: Task }
    | { type: 'UPDATE_TASK'; payload: Task }
    | { type: 'ADD_TIME_LOG'; payload: TimeLog }
    | { type: 'ADD_REMINDER'; payload: Reminder };
