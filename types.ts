export interface Row {
    name: string;
    rooms: string[];
    agency: string;
    ventas: number | string;
    exp: boolean;
    locked: boolean;
    autoLocked?: boolean;
    editRequested?: boolean;
    editRequestedBy?: string;
    editRequestedLobby?: string;
}

export interface User {
    id: string;
    firstName: string;
    lastName: string;
    role: 'vendedor' | 'mod' | 'supervisor' | 'gerente';
    pin: string;
}

export interface Report {
    room: string;
    reason: string;
    user?: string;
}
