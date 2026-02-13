
import { AppConfig, ExamType } from '../types';

const CONFIG_KEY = 'app_global_config';

const DEFAULT_CONFIG: AppConfig = {
    appName: 'SINAV KOÇU',
    appLogo: undefined,
    examDates: {
        LGS: '2025-06-01T09:30:00', // Default LGS Date
        YKS: '2025-06-07T10:15:00'  // Default YKS (TYT) Date
    },
    themeColor: 'blue',
    maintenanceMode: false
};

export const configService = {
    getConfig: (): AppConfig => {
        const stored = localStorage.getItem(CONFIG_KEY);
        if (stored) {
            return { ...DEFAULT_CONFIG, ...JSON.parse(stored) }; // Merge with defaults to ensure new fields exist
        }
        return DEFAULT_CONFIG;
    },

    saveConfig: (config: AppConfig) => {
        try {
            localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
            // Force reload might be needed for some components, or use a context. 
            // For this architecture, we rely on component mount lifecycle or manual refresh triggers.
            window.dispatchEvent(new Event('app-config-changed'));
        } catch (e) {
            console.error("Config Save Failed", e);
            alert("Ayarlar kaydedilemedi! Muhtemelen logo dosyası çok büyük (Max: 500KB) veya tarayıcı depolama alanı doldu.");
        }
    },

    resetConfig: () => {
        localStorage.removeItem(CONFIG_KEY);
        window.dispatchEvent(new Event('app-config-changed'));
    },

    // Helper to get specific exam date object
    getExamDate: (type: ExamType): Date => {
        const config = configService.getConfig();
        return new Date(config.examDates[type]);
    },
    
    getAppNameParts: (): { prefix: string, suffix: string } => {
        const config = configService.getConfig();
        const name = config.appName.trim();
        const parts = name.split(' ');
        if (parts.length > 1) {
            return { 
                prefix: parts.slice(0, -1).join(' '), 
                suffix: parts[parts.length - 1] 
            };
        }
        return { prefix: name, suffix: '' };
    }
};
