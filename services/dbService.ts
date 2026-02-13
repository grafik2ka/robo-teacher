
/**
 * ROBO TEACHER - Mock Database Service
 * This service acts as a simulated database layer using localStorage.
 * It provides methods to perform CRUD operations on different "tables".
 */

const DB_PREFIX = 'rt_db_';

export const dbService = {
    // --- GENERIC CRUD ---
    
    /** Get all records from a table */
    getAll: <T>(table: string): T[] => {
        const data = localStorage.getItem(DB_PREFIX + table);
        return data ? JSON.parse(data) : [];
    },

    /** Save all records to a table */
    saveAll: <T>(table: string, data: T[]): void => {
        localStorage.setItem(DB_PREFIX + table, JSON.stringify(data));
    },

    /** Find a record by a key-value pair */
    find: <T>(table: string, key: keyof T, value: any): T | undefined => {
        const all = dbService.getAll<T>(table);
        return all.find(item => item[key] === value);
    },

    /** Insert or Update a record */
    upsert: <T extends { id: string }>(table: string, record: T): void => {
        const all = dbService.getAll<T>(table);
        const index = all.findIndex(item => item.id === record.id);
        if (index !== -1) {
            all[index] = { ...all[index], ...record };
        } else {
            all.push(record);
        }
        dbService.saveAll(table, all);
    },

    /** Remove a record */
    remove: <T extends { id: string }>(table: string, id: string): void => {
        const all = dbService.getAll<T>(table);
        dbService.saveAll(table, all.filter(item => item.id !== id));
    },

    /** Clear a specific table */
    clearTable: (table: string): void => {
        localStorage.removeItem(DB_PREFIX + table);
    },

    /** WIPE ENTIRE DATABASE (Caution!) */
    resetDatabase: (): void => {
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith(DB_PREFIX) || key.startsWith('app_')) {
                localStorage.removeItem(key);
            }
        });
        window.location.reload();
    },

    /** Export database as JSON string */
    exportJSON: (): string => {
        const db: Record<string, any> = {};
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith(DB_PREFIX)) {
                db[key.replace(DB_PREFIX, '')] = JSON.parse(localStorage.getItem(key) || '[]');
            }
        });
        return JSON.stringify(db, null, 2);
    }
};
