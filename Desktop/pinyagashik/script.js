// Real-time exchange rates (fetched from API)
let exchangeRates = {};
let lastRatesUpdate = null;
const RATES_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// API URLs for fetching real exchange rates
const API_BASE_URL = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies';
const FALLBACK_API_URL = 'https://latest.currency-api.pages.dev/v1/currencies';

// Fetch real exchange rates from API
async function fetchExchangeRates() {
    try {
        // Try primary API first
        const response = await fetch(`${API_BASE_URL}/usd.json`);
        
        if (!response.ok) {
            throw new Error('Primary API failed');
        }
        
        const data = await response.json();
        
        if (data && data.usd) {
            // Convert API response to our exchangeRates format
            exchangeRates = {};
            
            // Add USD as base currency
            exchangeRates.USD = {};
            for (const [currency, rate] of Object.entries(data.usd)) {
                if (currency !== 'date') {
                    exchangeRates.USD[currency.toUpperCase()] = rate;
                }
            }
            
            // Add reverse rates and other currencies
            const currencies = Object.keys(exchangeRates.USD);
            
            for (const fromCurrency of currencies) {
                if (!exchangeRates[fromCurrency]) {
                    exchangeRates[fromCurrency] = {};
                }
                
                for (const toCurrency of currencies) {
                    if (fromCurrency === toCurrency) {
                        exchangeRates[fromCurrency][toCurrency] = 1;
                    } else if (fromCurrency === 'USD') {
                        // Already have USD rates
                        continue;
                    } else if (toCurrency === 'USD') {
                        // Calculate reverse rate
                        exchangeRates[fromCurrency][toCurrency] = 1 / exchangeRates.USD[fromCurrency];
                    } else {
                        // Calculate cross rate through USD
                        exchangeRates[fromCurrency][toCurrency] = exchangeRates.USD[toCurrency] / exchangeRates.USD[fromCurrency];
                    }
                }
            }
            
            lastRatesUpdate = new Date();
            console.log('Exchange rates updated successfully');
            return true;
        }
    } catch (error) {
        console.warn('Primary API failed, trying fallback:', error);
        
        try {
            // Try fallback API
            const response = await fetch(`${FALLBACK_API_URL}/usd.json`);
            
            if (!response.ok) {
                throw new Error('Fallback API failed');
            }
            
            const data = await response.json();
            
            if (data && data.usd) {
                // Process fallback data the same way
                exchangeRates = {};
                exchangeRates.USD = {};
                
                for (const [currency, rate] of Object.entries(data.usd)) {
                    if (currency !== 'date') {
                        exchangeRates.USD[currency.toUpperCase()] = rate;
                    }
                }
                
                // Add reverse rates and other currencies
                const currencies = Object.keys(exchangeRates.USD);
                
                for (const fromCurrency of currencies) {
                    if (!exchangeRates[fromCurrency]) {
                        exchangeRates[fromCurrency] = {};
                    }
                    
                    for (const toCurrency of currencies) {
                        if (fromCurrency === toCurrency) {
                            exchangeRates[fromCurrency][toCurrency] = 1;
                        } else if (fromCurrency === 'USD') {
                            continue;
                        } else if (toCurrency === 'USD') {
                            exchangeRates[fromCurrency][toCurrency] = 1 / exchangeRates.USD[fromCurrency];
                        } else {
                            exchangeRates[fromCurrency][toCurrency] = exchangeRates.USD[toCurrency] / exchangeRates.USD[fromCurrency];
                        }
                    }
                }
                
                lastRatesUpdate = new Date();
                console.log('Exchange rates updated via fallback API');
                return true;
            }
        } catch (fallbackError) {
            console.error('Both APIs failed:', fallbackError);
            return false;
        }
    }
    
    return false;
}

// Get exchange rates with caching
async function getExchangeRates() {
    // If we have recent rates, return them
    if (lastRatesUpdate && (new Date() - lastRatesUpdate) < RATES_CACHE_DURATION && Object.keys(exchangeRates).length > 0) {
        return exchangeRates;
    }
    
    // Otherwise fetch new rates
    const success = await fetchExchangeRates();
    
    if (!success) {
        // If API fails, use fallback rates
        console.warn('Using fallback exchange rates');
        return getFallbackRates();
    }
    
    return exchangeRates;
}

// Fallback rates if API fails
function getFallbackRates() {
    return {
        USD: { EUR: 0.8523, GBP: 0.7342, JPY: 110.45, AUD: 1.3523, CAD: 1.2543, CHF: 0.9123, CNY: 6.4523, INR: 74.23, MXN: 19.87, RWF: 1111, TZS: 2315, BIF: 2000, CDF: 1670, NGN: 740, USD: 1 },
        EUR: { USD: 1.1732, GBP: 0.8612, JPY: 129.67, AUD: 1.5876, CAD: 1.4723, CHF: 1.0708, CNY: 7.5765, INR: 87.12, MXN: 23.32, RWF: 1304, TZS: 2718, BIF: 2348, CDF: 1959, NGN: 868, EUR: 1 },
        GBP: { USD: 1.3624, EUR: 1.1612, JPY: 150.45, AUD: 1.8423, CAD: 1.7087, CHF: 1.2423, CNY: 8.7865, INR: 101.12, MXN: 27.06, RWF: 1513, TZS: 3158, BIF: 2727, CDF: 2275, NGN: 1008, GBP: 1 },
        JPY: { USD: 0.00905, EUR: 0.00771, GBP: 0.00665, AUD: 0.01225, CAD: 0.01136, CHF: 0.00826, CNY: 0.05845, INR: 0.6723, MXN: 0.1798, RWF: 10.06, TZS: 20.97, BIF: 18.11, CDF: 15.11, NGN: 6.70, JPY: 1 },
        AUD: { USD: 0.7395, EUR: 0.6298, GBP: 0.5427, JPY: 81.67, CAD: 0.9276, CHF: 0.6749, CNY: 4.7712, INR: 54.89, MXN: 14.69, RWF: 822, TZS: 1714, BIF: 1481, CDF: 1237, NGN: 547, AUD: 1 },
        CAD: { USD: 0.7972, EUR: 0.6793, GBP: 0.5854, JPY: 88.06, AUD: 1.0781, CHF: 0.7275, CNY: 5.1456, INR: 59.18, MXN: 15.84, RWF: 886, TZS: 1848, BIF: 1597, CDF: 1333, NGN: 590, CAD: 1 },
        CHF: { USD: 1.0963, EUR: 0.9339, GBP: 0.8049, JPY: 121.09, AUD: 1.4818, CAD: 1.3745, CNY: 7.0756, INR: 81.38, MXN: 21.78, RWF: 1218, TZS: 2539, BIF: 2195, CDF: 1832, NGN: 811, CHF: 1 },
        CNY: { USD: 0.1549, EUR: 0.1320, GBP: 0.1138, JPY: 17.11, AUD: 0.2096, CAD: 0.1943, CHF: 0.1413, INR: 11.50, MXN: 3.078, RWF: 172, TZS: 359, BIF: 310, CDF: 259, NGN: 115, CNY: 1 },
        INR: { USD: 0.01347, EUR: 0.01148, GBP: 0.00989, JPY: 1.487, AUD: 0.01822, CAD: 0.01689, CHF: 0.01228, CNY: 0.08696, MXN: 0.2676, RWF: 14.97, TZS: 31.22, BIF: 27.00, CDF: 22.52, NGN: 9.97, INR: 1 },
        MXN: { USD: 0.05033, EUR: 0.04288, GBP: 0.03695, JPY: 5.562, AUD: 0.06809, CAD: 0.06313, CHF: 0.04592, CNY: 0.3249, INR: 3.738, RWF: 55.9, TZS: 116.6, BIF: 100.8, CDF: 84.2, NGN: 37.3, MXN: 1 },
        RWF: { USD: 0.0009, EUR: 0.00077, GBP: 0.00066, JPY: 0.0994, AUD: 0.00122, CAD: 0.00113, CHF: 0.00082, CNY: 0.00581, INR: 0.0668, MXN: 0.0179, TZS: 5.5, BIF: 1.8, CDF: 1.5, NGN: 0.009, RWF: 1 },
        TZS: { USD: 0.00043, EUR: 0.00037, GBP: 0.00032, JPY: 0.0477, AUD: 0.00058, CAD: 0.00054, CHF: 0.00039, CNY: 0.00279, INR: 0.0320, MXN: 0.00858, RWF: 0.18, BIF: 0.33, CDF: 0.27, NGN: 0.0016, TZS: 1 },
        BIF: { USD: 0.0005, EUR: 0.00043, GBP: 0.00037, JPY: 0.0552, AUD: 0.00067, CAD: 0.00063, CHF: 0.00046, CNY: 0.00323, INR: 0.0370, MXN: 0.00992, RWF: 0.55, TZS: 3.0, CDF: 0.83, NGN: 0.005, BIF: 1 },
        CDF: { USD: 0.0006, EUR: 0.00051, GBP: 0.00044, JPY: 0.0662, AUD: 0.00081, CAD: 0.00075, CHF: 0.00055, CNY: 0.00386, INR: 0.0444, MXN: 0.0119, RWF: 0.67, TZS: 3.7, BIF: 1.2, NGN: 0.006, CDF: 1 },
        NGN: { USD: 0.00135, EUR: 0.00115, GBP: 0.00099, JPY: 0.149, AUD: 0.00183, CAD: 0.00169, CHF: 0.00123, CNY: 0.00870, INR: 0.100, MXN: 0.0268, RWF: 111, TZS: 611, BIF: 200, CDF: 167, NGN: 1 }
    };
}

// Conversion history
let conversionHistory = [
    {
        date: '2024-04-27 14:30',
        fromAmount: 100.00,
        fromCurrency: 'USD',
        toAmount: 85.23,
        toCurrency: 'EUR',
        rate: 0.8523
    },
    {
        date: '2024-04-27 13:15',
        fromAmount: 50.00,
        fromCurrency: 'GBP',
        toAmount: 68.12,
        toCurrency: 'USD',
        rate: 1.3624
    },
    {
        date: '2024-04-27 11:45',
        fromAmount: 1000.00,
        fromCurrency: 'JPY',
        toAmount: 9.05,
        toCurrency: 'USD',
        rate: 0.00905
    },
    {
        date: '2024-04-26 16:20',
        fromAmount: 200.00,
        fromCurrency: 'EUR',
        toAmount: 172.84,
        toCurrency: 'USD',
        rate: 1.1732
    }
];

// Language translations
const translations = {
    en: {
        nav: {
            home: 'Home',
            converter: 'Converter',
            details: 'Details',
            history: 'History',
            settings: 'Settings'
        },
        home: {
            title: 'MUBUGA CURRENCY EXCHANGE',
            subtitle: 'Convert currencies easily and track exchange rates in real-time.',
            features: {
                quickConvert: 'Quick Convert',
                quickConvertDesc: 'Convert between 150+ currencies instantly',
                liveRates: 'Live Rates',
                liveRatesDesc: 'Get real-time exchange rate updates',
                historyTracking: 'History Tracking',
                historyTrackingDesc: 'Keep track of your conversion history'
            },
            quickConvertSection: 'Quick Convert',
            amount: 'Amount',
            convert: 'Convert',
            to: 'to'
        },
        converter: {
            title: 'Currency Converter',
            subtitle: 'Convert between different currencies with real-time exchange rates.',
            amount: 'Amount',
            from: 'From',
            to: 'To',
            convert: 'Convert',
            result: 'Result',
            lastUpdated: 'Last Updated',
            exchangeRate: 'Exchange Rate',
            loading: 'Loading...'
        },
        details: {
            title: 'Exchange Rate Details',
            subtitle: 'View detailed information about currency exchange rates.',
            popularRates: 'Popular Exchange Rates',
            currencyPair: 'Currency Pair',
            exchangeRate: 'Exchange Rate',
            change24h: 'Change (24h)',
            lastUpdated: 'Last Updated',
            currencyInfo: 'Currency Information',
            symbol: 'Symbol',
            country: 'Country',
            code: 'Code',
            status: 'Status',
            majorReserve: 'Major Reserve Currency',
            marketOverview: 'Market Overview',
            totalCurrencies: 'Total Currencies',
            updateFrequency: 'Update Frequency',
            dataSource: 'Data Source',
            accuracy: 'Accuracy',
            every5minutes: 'Every 5 minutes',
            centralBanks: 'Central Banks'
        },
        history: {
            title: 'Conversion History',
            subtitle: 'Track your recent currency conversions.',
            clearHistory: 'Clear History',
            exportHistory: 'Export History',
            allCurrencies: 'All Currencies',
            statistics: 'Statistics',
            totalConversions: 'Total Conversions',
            mostUsedCurrency: 'Most Used Currency',
            averageAmount: 'Average Amount',
            thisMonth: 'This Month',
            completed: 'Completed'
        },
        settings: {
            title: 'Settings',
            subtitle: 'Customize your currency exchange experience.',
            defaultCurrencies: 'Default Currencies',
            defaultFrom: 'Default From Currency',
            defaultTo: 'Default To Currency',
            appearance: 'Appearance',
            theme: 'Theme',
            language: 'Language',
            selectLanguage: 'Select Language',
            saveSettings: 'Save Settings',
            resetToDefault: 'Reset to Default',
            light: 'Light',
            dark: 'Dark'
        },
        footer: '© 2026 Gelshom currency\'s exchange welcome'
    },
    rw: {
        nav: {
            home: 'Ahabanza',
            converter: 'Uhindura',
            details: 'Amenyamyerewe',
            history: 'Amateka',
            settings: 'Igenamiterere'
        },
        home: {
            title: 'Murakaza neza ku Ihuriro ry\'Amahindurangendo',
            subtitle: 'Hindura amahindurangendo byoroshye kandi ukurikire ibihinduka by\'umwanya wa vuba.',
            features: {
                quickConvert: 'Uhindura Uhagije',
                quickConvertDesc: 'Hindura hagati y\'amahindurangendo 150+ byihuse',
                liveRates: 'Imibare ihagaze',
                liveRatesDesc: 'Pola ibihinduka by\'umwanya wa vuba',
                historyTracking: 'Kurikira Amandiki',
                historyTrackingDesc: 'Kurikira amateka yo guhindura'
            },
            quickConvertSection: 'Uhindura Uhagije',
            amount: 'Igiteranyo',
            convert: 'Hindura',
            to: 'kuri'
        },
        converter: {
            title: 'Uhindura ry\'Amahindurangendo',
            subtitle: 'Hindura hagati y\'amahindurangendo atandukanye n\'ibihinduka by\'umwanya wa vuba.',
            amount: 'Igiteranyo',
            from: 'Uva',
            to: 'Ujya',
            convert: 'Hindura',
            result: 'Igisubizo',
            lastUpdated: 'Ihinduranyuma',
            exchangeRate: 'Umwanya w\'Hindura',
            loading: 'Ikirimo...'
        },
        details: {
            title: 'Amenyamyerewe y\'Umwanya w\'Hindura',
            subtitle: 'Reba amakuru y\'ibanze ku binyuranye n\'umwanya w\'hindura.',
            popularRates: 'Imibare ihagaze y\'Umwanya',
            currencyPair: 'Itsinda ry\'Amahindurangendo',
            exchangeRate: 'Umwanya w\'Hindura',
            change24h: 'Ibihinduka (24h)',
            lastUpdated: 'Ihinduranyuma',
            currencyInfo: 'Amakuru y\'Amahindurangendo',
            symbol: 'Ikimenyetso',
            country: 'Igihugu',
            code: 'Kode',
            status: 'Imimerere',
            majorReserve: 'Amahindurangendo yo mu Nkingi',
            marketOverview: 'Reba Isoko',
            totalCurrencies: 'Igiteranyo cy\'Amahindurangendo',
            updateFrequency: 'Ukugereranya',
            dataSource: 'Inkomoko y\'Ibyatanzwe',
            accuracy: 'Ukuri',
            every5minutes: 'Buri minota 5',
            centralBanks: 'Banki z\'Igihugu'
        },
        history: {
            title: 'Amandiki yo Guhindura',
            subtitle: 'Kurikira ahindura hahagaze.',
            clearHistory: 'Siba Amandiki',
            exportHistory: 'Tanga Amandiki',
            allCurrencies: 'Amahindurangendo Yose',
            statistics: 'Imibare',
            totalConversions: 'Igiteranyo cy\'Ahindura',
            mostUsedCurrency: 'Amahindurangendo Yakoreshejwe',
            averageAmount: 'Igiteranyo Cyihariye',
            thisMonth: 'Uyu Kwezi',
            completed: 'Byarangiye'
        },
        settings: {
            title: 'Igenamiterere',
            subtitle: 'Kongeramo imikorere yo guhindura amahindurangendo.',
            defaultCurrencies: 'Amahindurangendo Ahagaze',
            defaultFrom: 'Amahindurangendo Ahagaze Uva',
            defaultTo: 'Amahindurangendo Ahagaze Ujya',
            appearance: 'Imigaragarire',
            theme: 'Insanganyamatsiko',
            language: 'Ururimi',
            selectLanguage: 'Hitamo Ururimi',
            saveSettings: 'Bika Igenamiterere',
            resetToDefault: 'Subira ku Mburabuzi',
            light: 'Urumuri',
            dark: 'Umukara'
        },
        footer: '© 2024 Ihuriro ry\'Amahindurangendo. Uburenganzira bwose burarinzwe.'
    },
    fr: {
        nav: {
            home: 'Accueil',
            converter: 'Convertisseur',
            details: 'Détails',
            history: 'Historique',
            settings: 'Paramètres'
        },
        home: {
            title: 'Bienvenue sur Change de Devise',
            subtitle: 'Convertissez facilement les devises et suivez les taux de change en temps réel.',
            features: {
                quickConvert: 'Conversion Rapide',
                quickConvertDesc: 'Convertissez instantanément entre 150+ devises',
                liveRates: 'Taux en Direct',
                liveRatesDesc: 'Obtenez des mises à jour des taux de change en temps réel',
                historyTracking: 'Suivi de l\'Historique',
                historyTrackingDesc: 'Gardez trace de votre historique de conversion'
            },
            quickConvertSection: 'Conversion Rapide',
            amount: 'Montant',
            convert: 'Convertir',
            to: 'vers'
        },
        converter: {
            title: 'Convertisseur de Devise',
            subtitle: 'Convertissez entre différentes devises avec des taux de change en temps réel.',
            amount: 'Montant',
            from: 'De',
            to: 'Vers',
            convert: 'Convertir',
            result: 'Résultat',
            lastUpdated: 'Dernière Mise à Jour',
            exchangeRate: 'Taux de Change',
            loading: 'Chargement...'
        },
        details: {
            title: 'Détails des Taux de Change',
            subtitle: 'Affichez des informations détaillées sur les taux de change.',
            popularRates: 'Taux de Change Populaires',
            currencyPair: 'Paire de Devises',
            exchangeRate: 'Taux de Change',
            change24h: 'Changement (24h)',
            lastUpdated: 'Dernière Mise à Jour',
            currencyInfo: 'Informations sur la Devise',
            symbol: 'Symbole',
            country: 'Pays',
            code: 'Code',
            status: 'Statut',
            majorReserve: 'Devise de Réserve Majeure',
            marketOverview: 'Aperçu du Marché',
            totalCurrencies: 'Total des Devises',
            updateFrequency: 'Fréquence de Mise à Jour',
            dataSource: 'Source de Données',
            accuracy: 'Précision',
            every5minutes: 'Toutes les 5 minutes',
            centralBanks: 'Banques Centrales'
        },
        history: {
            title: 'Historique des Conversions',
            subtitle: 'Suivez vos conversions de devises récentes.',
            clearHistory: 'Effacer l\'Historique',
            exportHistory: 'Exporter l\'Historique',
            allCurrencies: 'Toutes les Devises',
            statistics: 'Statistiques',
            totalConversions: 'Total des Conversions',
            mostUsedCurrency: 'Devise la Plus Utilisée',
            averageAmount: 'Montant Moyen',
            thisMonth: 'Ce Mois',
            completed: 'Terminé'
        },
        settings: {
            title: 'Paramètres',
            subtitle: 'Personnalisez votre expérience de change de devise.',
            defaultCurrencies: 'Devises par Défaut',
            defaultFrom: 'Devise de Départ par Défaut',
            defaultTo: 'Devise d\'Arrivée par Défaut',
            appearance: 'Apparence',
            theme: 'Thème',
            language: 'Langue',
            selectLanguage: 'Sélectionner la Langue',
            saveSettings: 'Sauvegarder les Paramètres',
            resetToDefault: 'Réinitialiser par Défaut',
            light: 'Clair',
            dark: 'Sombre'
        },
        footer: '© 2024 Change de Devise. Tous droits réservés.'
    },
    sw: {
        nav: {
            home: 'Nyumbani',
            converter: 'Badilisha',
            details: 'Maelezo',
            history: 'Historia',
            settings: 'Mipangilio'
        },
        home: {
            title: 'Karibu kwa Kubadilisha Fedha',
            subtitle: 'Badilisha fedha kwa urahisi na fuatilia viwango vya ubadilishaji wa wakati halisi.',
            features: {
                quickConvert: 'Ubadilishaji wa Haraka',
                quickConvertDesc: 'Badilisha kati ya fedha 150+ papo hapo',
                liveRates: 'Viwango vya Moja kwa Moja',
                liveRatesDesc: 'Pata masasisho ya viwango vya ubadilishaji wa wakati halisi',
                historyTracking: 'Ufuatiliaji wa Historia',
                historyTrackingDesc: 'Fuatilia historia yako ya ubadilishaji'
            },
            quickConvertSection: 'Ubadilishaji wa Haraka',
            amount: 'Kiasi',
            convert: 'Badilisha',
            to: 'kwenda'
        },
        converter: {
            title: 'Badilisha Fedha',
            subtitle: 'Badilisha kati za fedha tofauti na viwango vya ubadilishaji wa wakati halisi.',
            amount: 'Kiasi',
            from: 'Kutoka',
            to: 'Kwenda',
            convert: 'Badilisha',
            result: 'Matokeo',
            lastUpdated: 'Imesasishwa Mwisho',
            exchangeRate: 'Kiwango cha Kubadilisha',
            loading: 'Inapakia...'
        },
        details: {
            title: 'Maelezo ya Viwango vya Kubadilisha',
            subtitle: 'Ona maelezo ya kina kuhusu viwango vya ubadilishaji wa fedha.',
            popularRates: 'Viwango vya Kubadilisha Maarufu',
            currencyPair: 'Jozi ya Fedha',
            exchangeRate: 'Kiwango cha Kubadilisha',
            change24h: 'Mabadiliko (24h)',
            lastUpdated: 'Imesasishwa Mwisho',
            currencyInfo: 'Maelezo ya Fedha',
            symbol: 'Alama',
            country: 'Nchi',
            code: 'Msimbo',
            status: 'Hali',
            majorReserve: 'Fedha ya Akiba Kuu',
            marketOverview: 'Muhtasari wa Soko',
            totalCurrencies: 'Jumla ya Fedha',
            updateFrequency: 'Masasisho ya Marudio',
            dataSource: 'Chanzo cha Data',
            accuracy: 'Usahihi',
            every5minutes: 'Kila dakika 5',
            centralBanks: 'Benki Kuu'
        },
        history: {
            title: 'Historia ya Ubadilishaji',
            subtitle: 'Fuatilia ubadilishaji wako wa hivi karibuni wa fedha.',
            clearHistory: 'Futa Historia',
            exportHistory: 'Toa Historia',
            allCurrencies: 'Fedha Zote',
            statistics: 'Takwimu',
            totalConversions: 'Jumla ya Ubadilishaji',
            mostUsedCurrency: 'Fedha Inayotumika Zaidi',
            averageAmount: 'Kiasi cha Wastani',
            thisMonth: 'Mwezi Huu',
            completed: 'Imekamilika'
        },
        settings: {
            title: 'Mipangilio',
            subtitle: 'Customize uzoefu wako wa kubadilisha fedha.',
            defaultCurrencies: 'Fedha za Chaguo-msingi',
            defaultFrom: 'Fedha ya Chaguo-msingi ya Kutoka',
            defaultTo: 'Fedha ya Chaguo-msingi ya Kwenda',
            appearance: 'Mwonekano',
            theme: 'Mandhari',
            language: 'Lugha',
            selectLanguage: 'Chagua Lugha',
            saveSettings: 'Hifadhi Mipangilio',
            resetToDefault: 'Rejesha kwa Chaguo-msingi',
            light: 'Mwanga',
            dark: 'Giza'
        },
        footer: '© 2024 Kubadilisha Fedha. Haki zote zimehifadhiwa.'
    }
};

// Settings
let settings = {
    defaultFrom: 'USD',
    defaultTo: 'EUR',
    decimalPlaces: 2,
    thousandSeparator: 'comma',
    autoUpdate: true,
    updateFrequency: 5,
    saveHistory: true,
    historyLimit: 50,
    rateAlerts: false,
    soundEffects: true,
    darkMode: false,
    language: 'en'
};

// Current language
let currentLanguage = 'en';

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadSettings();
    applyTheme();
    applyLanguage();
    updateLastUpdateTime();
    initializeConverter();
});

// Quick convert function for home page (async)
async function quickConvert() {
    const amount = parseFloat(document.getElementById('amount').value);
    const fromCurrency = document.getElementById('from-currency').value;
    const toCurrency = document.getElementById('to-currency').value;
    
    if (isNaN(amount) || amount <= 0) {
        document.getElementById('quick-result').innerHTML = 'Please enter a valid amount';
        return;
    }
    
    const result = await convertAmount(amount, fromCurrency, toCurrency);
    const rate = await getExchangeRate(fromCurrency, toCurrency);
    
    document.getElementById('quick-result').innerHTML = 
        `${amount.toFixed(2)} ${fromCurrency} = ${result.toFixed(2)} ${toCurrency}<br>
         <small>Rate: 1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency}</small>`;
}

// Main converter function (async)
async function convertCurrency() {
    const amount = parseFloat(document.getElementById('amount').value);
    const fromCurrency = document.getElementById('from-currency').value;
    const toCurrency = document.getElementById('to-currency').value;
    
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    const result = await convertAmount(amount, fromCurrency, toCurrency);
    const rate = await getExchangeRate(fromCurrency, toCurrency);
    
    // Update result display
    document.getElementById('result-amount').textContent = formatNumber(result);
    document.getElementById('result-currency').textContent = toCurrency;
    document.getElementById('rate-info').textContent = `1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency}`;
    
    // Add to history if enabled
    if (settings.saveHistory) {
        addToHistory(amount, fromCurrency, result, toCurrency, rate);
    }
    
    // Play sound effect if enabled
    if (settings.soundEffects) {
        playConvertSound();
    }
}

// Convert amount between currencies (async)
async function convertAmount(amount, fromCurrency, toCurrency) {
    if (fromCurrency === toCurrency) {
        return amount;
    }
    
    const rate = await getExchangeRate(fromCurrency, toCurrency);
    return amount * rate;
}

// Get exchange rate between two currencies (async)
async function getExchangeRate(fromCurrency, toCurrency) {
    if (fromCurrency === toCurrency) {
        return 1;
    }
    
    // Get current exchange rates
    const rates = await getExchangeRates();
    
    if (rates[fromCurrency] && rates[fromCurrency][toCurrency]) {
        return rates[fromCurrency][toCurrency];
    }
    
    // Try reverse rate if direct rate not found
    if (rates[toCurrency] && rates[toCurrency][fromCurrency]) {
        return 1 / rates[toCurrency][fromCurrency];
    }
    
    return 1; // Default fallback
}

// Swap currencies
function swapCurrencies() {
    const fromCurrency = document.getElementById('from-currency');
    const toCurrency = document.getElementById('to-currency');
    
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
}

// Format number with user preferences
function formatNumber(number) {
    const options = {
        minimumFractionDigits: settings.decimalPlaces,
        maximumFractionDigits: settings.decimalPlaces
    };
    
    let formatted = number.toLocaleString('en-US', options);
    
    // Apply thousand separator preference
    if (settings.thousandSeparator === 'space') {
        formatted = formatted.replace(/,/g, ' ');
    } else if (settings.thousandSeparator === 'period') {
        formatted = formatted.replace(/,/g, '.');
    } else if (settings.thousandSeparator === 'none') {
        formatted = formatted.replace(/,/g, '');
    }
    
    return formatted;
}

// Add conversion to history
function addToHistory(fromAmount, fromCurrency, toAmount, toCurrency, rate) {
    const now = new Date();
    const dateStr = now.toLocaleString('en-US', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit', 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    const conversion = {
        date: dateStr,
        fromAmount: fromAmount,
        fromCurrency: fromCurrency,
        toAmount: toAmount,
        toCurrency: toCurrency,
        rate: rate
    };
    
    conversionHistory.unshift(conversion);
    
    // Limit history size
    if (settings.historyLimit > 0 && conversionHistory.length > settings.historyLimit) {
        conversionHistory = conversionHistory.slice(0, settings.historyLimit);
    }
    
    saveHistory();
}

// Clear history
function clearHistory() {
    if (confirm('Are you sure you want to clear all conversion history?')) {
        conversionHistory = [];
        saveHistory();
        updateHistoryDisplay();
    }
}

// Export history
function exportHistory() {
    const csvContent = "Date,From Amount,From Currency,To Amount,To Currency,Rate\n" +
        conversionHistory.map(item => 
            `${item.date},${item.fromAmount},${item.fromCurrency},${item.toAmount},${item.toCurrency},${item.rate}`
        ).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'currency_conversion_history.csv';
    a.click();
    window.URL.revokeObjectURL(url);
}

// Filter history by currency
function filterHistory() {
    const filterCurrency = document.getElementById('filter-currency').value;
    updateHistoryDisplay(filterCurrency);
}

// Update history display
function updateHistoryDisplay(filterCurrency = 'all') {
    const historyList = document.getElementById('history-list');
    if (!historyList) return;
    
    let filteredHistory = conversionHistory;
    
    if (filterCurrency !== 'all') {
        filteredHistory = conversionHistory.filter(item => 
            item.fromCurrency === filterCurrency || item.toCurrency === filterCurrency
        );
    }
    
    historyList.innerHTML = filteredHistory.map(item => `
        <div class="history-item">
            <div class="history-header">
                <span class="date">${item.date}</span>
                <span class="status completed">Completed</span>
            </div>
            <div class="conversion-details">
                <div class="from-amount">
                    <span class="amount">${formatNumber(item.fromAmount)}</span>
                    <span class="currency">${item.fromCurrency}</span>
                </div>
                <div class="arrow">→</div>
                <div class="to-amount">
                    <span class="amount">${formatNumber(item.toAmount)}</span>
                    <span class="currency">${item.toCurrency}</span>
                </div>
            </div>
            <div class="exchange-info">
                <span class="rate">Rate: 1 ${item.fromCurrency} = ${item.rate.toFixed(4)} ${item.toCurrency}</span>
            </div>
        </div>
    `).join('');
    
    updateHistoryStats();
}

// Update history statistics
function updateHistoryStats() {
    const totalConversions = document.getElementById('total-conversions');
    const mostUsed = document.getElementById('most-used');
    const avgAmount = document.getElementById('avg-amount');
    const monthConversions = document.getElementById('month-conversions');
    
    if (totalConversions) {
        totalConversions.textContent = conversionHistory.length;
    }
    
    if (mostUsed) {
        const currencyCount = {};
        conversionHistory.forEach(item => {
            currencyCount[item.fromCurrency] = (currencyCount[item.fromCurrency] || 0) + 1;
            currencyCount[item.toCurrency] = (currencyCount[item.toCurrency] || 0) + 1;
        });
        
        const mostUsedCurrency = Object.keys(currencyCount).reduce((a, b) => 
            currencyCount[a] > currencyCount[b] ? a : b, 'USD'
        );
        mostUsed.textContent = mostUsedCurrency;
    }
    
    if (avgAmount) {
        const totalAmount = conversionHistory.reduce((sum, item) => sum + item.fromAmount, 0);
        const average = totalAmount / conversionHistory.length;
        avgAmount.textContent = formatNumber(average);
    }
    
    if (monthConversions) {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthCount = conversionHistory.filter(item => {
            const itemDate = new Date(item.date);
            return itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear;
        }).length;
        monthConversions.textContent = monthCount;
    }
}

// Save settings
function saveSettings() {
    const defaultFrom = document.getElementById('default-from');
    const defaultTo = document.getElementById('default-to');
    const decimalPlaces = document.getElementById('decimal-places');
    const thousandSeparator = document.getElementById('thousand-separator');
    const autoUpdate = document.getElementById('auto-update');
    const updateFrequency = document.getElementById('update-frequency');
    const saveHistory = document.getElementById('save-history');
    const historyLimit = document.getElementById('history-limit');
    const rateAlerts = document.getElementById('rate-alerts');
    const soundEffects = document.getElementById('sound-effects');
    const themeSwitch = document.getElementById('theme-switch');
    const languageSelect = document.getElementById('language-select');
    
    if (defaultFrom) settings.defaultFrom = defaultFrom.value;
    if (defaultTo) settings.defaultTo = defaultTo.value;
    if (decimalPlaces) settings.decimalPlaces = parseInt(decimalPlaces.value);
    if (thousandSeparator) settings.thousandSeparator = thousandSeparator.value;
    if (autoUpdate) settings.autoUpdate = autoUpdate.checked;
    if (updateFrequency) settings.updateFrequency = parseInt(updateFrequency.value);
    if (saveHistory) settings.saveHistory = saveHistory.checked;
    if (historyLimit) settings.historyLimit = parseInt(historyLimit.value);
    if (rateAlerts) settings.rateAlerts = rateAlerts.checked;
    if (soundEffects) settings.soundEffects = soundEffects.checked;
    if (themeSwitch) settings.darkMode = themeSwitch.checked;
    if (languageSelect) settings.language = languageSelect.value;
    
    localStorage.setItem('currencyExchangeSettings', JSON.stringify(settings));
    
    alert(translations[currentLanguage].settings.saveSettings + '!');
}

// Reset settings to default
function resetSettings() {
    const confirmMessage = 'Are you sure you want to reset all settings to default values?';
    if (confirm(confirmMessage)) {
        settings = {
            defaultFrom: 'USD',
            defaultTo: 'EUR',
            decimalPlaces: 2,
            thousandSeparator: 'comma',
            autoUpdate: true,
            updateFrequency: 5,
            saveHistory: true,
            historyLimit: 50,
            rateAlerts: false,
            soundEffects: true,
            darkMode: false,
            language: 'en'
        };
        
        currentLanguage = 'en';
        localStorage.setItem('currencyExchangeSettings', JSON.stringify(settings));
        loadSettings();
        applyTheme();
        applyLanguage();
        
        alert('Settings reset to default values!');
    }
}

// Load settings from localStorage
function loadSettings() {
    const savedSettings = localStorage.getItem('currencyExchangeSettings');
    if (savedSettings) {
        settings = JSON.parse(savedSettings);
    }
    
    // Set current language from settings
    currentLanguage = settings.language || 'en';
    
    // Apply settings to form elements
    const defaultFrom = document.getElementById('default-from');
    const defaultTo = document.getElementById('default-to');
    const decimalPlaces = document.getElementById('decimal-places');
    const thousandSeparator = document.getElementById('thousand-separator');
    const autoUpdate = document.getElementById('auto-update');
    const updateFrequency = document.getElementById('update-frequency');
    const saveHistory = document.getElementById('save-history');
    const historyLimit = document.getElementById('history-limit');
    const rateAlerts = document.getElementById('rate-alerts');
    const soundEffects = document.getElementById('sound-effects');
    const themeSwitch = document.getElementById('theme-switch');
    const languageSelect = document.getElementById('language-select');
    
    if (defaultFrom) defaultFrom.value = settings.defaultFrom;
    if (defaultTo) defaultTo.value = settings.defaultTo;
    if (decimalPlaces) decimalPlaces.value = settings.decimalPlaces;
    if (thousandSeparator) thousandSeparator.value = settings.thousandSeparator;
    if (autoUpdate) autoUpdate.checked = settings.autoUpdate;
    if (updateFrequency) updateFrequency.value = settings.updateFrequency;
    if (saveHistory) saveHistory.checked = settings.saveHistory;
    if (historyLimit) historyLimit.value = settings.historyLimit;
    if (rateAlerts) rateAlerts.checked = settings.rateAlerts;
    if (soundEffects) soundEffects.checked = settings.soundEffects;
    if (themeSwitch) themeSwitch.checked = settings.darkMode;
    if (languageSelect) languageSelect.value = currentLanguage;
}

// Save history to localStorage
function saveHistory() {
    localStorage.setItem('currencyExchangeHistory', JSON.stringify(conversionHistory));
}

// Load history from localStorage
function loadHistory() {
    const savedHistory = localStorage.getItem('currencyExchangeHistory');
    if (savedHistory) {
        conversionHistory = JSON.parse(savedHistory);
    }
}

// Update last update time
function updateLastUpdateTime() {
    const lastUpdated = document.getElementById('last-updated');
    const currentRate = document.getElementById('current-rate');
    
    if (lastUpdated) {
        const now = new Date();
        lastUpdated.textContent = now.toLocaleTimeString();
    }
    
    if (currentRate) {
        const rate = getExchangeRate('USD', 'EUR');
        currentRate.textContent = `1 USD = ${rate.toFixed(4)} EUR`;
    }
}

// Initialize converter with default values
function initializeConverter() {
    const fromCurrency = document.getElementById('from-currency');
    const toCurrency = document.getElementById('to-currency');
    
    if (fromCurrency && toCurrency) {
        fromCurrency.value = settings.defaultFrom;
        toCurrency.value = settings.defaultTo;
    }
    
    loadHistory();
    updateHistoryDisplay();
}

// Play conversion sound effect (mock implementation)
function playConvertSound() {
    // In a real implementation, you would play an actual sound file
    console.log('Playing conversion sound effect');
}

// Theme toggle function
function toggleTheme() {
    const themeSwitch = document.getElementById('theme-switch');
    settings.darkMode = themeSwitch.checked;
    applyTheme();
    saveSettings();
}

// Apply theme to the page
function applyTheme() {
    const body = document.body;
    const themeSwitch = document.getElementById('theme-switch');
    const themeLabel = document.querySelector('.theme-label');
    
    if (settings.darkMode) {
        body.classList.add('dark-mode');
        if (themeSwitch) themeSwitch.checked = true;
        if (themeLabel) themeLabel.textContent = translations[currentLanguage].settings.dark;
    } else {
        body.classList.remove('dark-mode');
        if (themeSwitch) themeSwitch.checked = false;
        if (themeLabel) themeLabel.textContent = translations[currentLanguage].settings.light;
    }
}

// Change language function
function changeLanguage() {
    const languageSelect = document.getElementById('language-select');
    currentLanguage = languageSelect.value;
    settings.language = currentLanguage;
    applyLanguage();
    saveSettings();
}

// Apply language to the page
function applyLanguage() {
    if (!translations[currentLanguage]) {
        currentLanguage = 'en';
    }
    
    // Update navigation
    updateNavigation();
    
    // Update page titles and content
    updatePageContent();
    
    // Update footer
    updateFooter();
    
    // Update settings page labels
    updateSettingsLabels();
}

// Update navigation menu
function updateNavigation() {
    const navLinks = document.querySelectorAll('nav ul li a');
    const navTexts = translations[currentLanguage].nav;
    
    if (navLinks.length >= 5) {
        navLinks[0].textContent = navTexts.home;
        navLinks[1].textContent = navTexts.converter;
        navLinks[2].textContent = navTexts.details;
        navLinks[3].textContent = navTexts.history;
        navLinks[4].textContent = navTexts.settings;
    }
}

// Update page content based on current page
function updatePageContent() {
    const currentPath = window.location.pathname;
    const pageName = currentPath.split('/').pop().replace('.html', '') || 'index';
    
    switch(pageName) {
        case 'index':
            updateHomePage();
            break;
        case 'converter':
            updateConverterPage();
            break;
        case 'details':
            updateDetailsPage();
            break;
        case 'history':
            updateHistoryPage();
            break;
        case 'settings':
            updateSettingsPage();
            break;
    }
}

// Update home page content
function updateHomePage() {
    const texts = translations[currentLanguage].home;
    
    const h2 = document.querySelector('main h2');
    const subtitle = document.querySelector('main p');
    
    if (h2) h2.textContent = texts.title;
    if (subtitle) subtitle.textContent = texts.subtitle;
    
    // Update feature cards
    const featureCards = document.querySelectorAll('.feature-card');
    if (featureCards.length >= 3) {
        featureCards[0].querySelector('h3').textContent = texts.features.quickConvert;
        featureCards[0].querySelector('p').textContent = texts.features.quickConvertDesc;
        
        featureCards[1].querySelector('h3').textContent = texts.features.liveRates;
        featureCards[1].querySelector('p').textContent = texts.features.liveRatesDesc;
        
        featureCards[2].querySelector('h3').textContent = texts.features.historyTracking;
        featureCards[2].querySelector('p').textContent = texts.features.historyTrackingDesc;
    }
    
    // Update quick convert section
    const quickConvertH3 = document.querySelector('.quick-convert h3');
    if (quickConvertH3) quickConvertH3.textContent = texts.quickConvertSection;
    
    const amountInput = document.getElementById('amount');
    if (amountInput) amountInput.placeholder = texts.amount;
    
    const convertButton = document.querySelector('.convert-form button');
    if (convertButton) convertButton.textContent = texts.convert;
    
    const toSpan = document.querySelector('.convert-form span');
    if (toSpan) toSpan.textContent = texts.to;
}

// Update converter page content
function updateConverterPage() {
    const texts = translations[currentLanguage].converter;
    
    const h2 = document.querySelector('main h2');
    const subtitle = document.querySelector('main p');
    
    if (h2) h2.textContent = texts.title;
    if (subtitle) subtitle.textContent = texts.subtitle;
    
    // Update form labels
    const amountLabel = document.querySelector('label[for="amount"]');
    const fromLabel = document.querySelector('label[for="from-currency"]');
    const toLabel = document.querySelector('label[for="to-currency"]');
    
    if (amountLabel) amountLabel.textContent = texts.amount;
    if (fromLabel) fromLabel.textContent = texts.from;
    if (toLabel) toLabel.textContent = texts.to;
    
    const convertButton = document.querySelector('.convert-btn');
    if (convertButton) convertButton.textContent = texts.convert;
    
    // Update result section
    const resultH3 = document.querySelector('#conversion-result h3');
    if (resultH3) resultH3.textContent = texts.result;
    
    const lastUpdated = document.getElementById('last-updated');
    const currentRate = document.getElementById('current-rate');
    
    if (lastUpdated) lastUpdated.textContent = texts.loading;
    if (currentRate) currentRate.textContent = texts.loading;
}

// Update details page content
function updateDetailsPage() {
    const texts = translations[currentLanguage].details;
    
    const h2 = document.querySelector('main h2');
    const subtitle = document.querySelector('main p');
    
    if (h2) h2.textContent = texts.title;
    if (subtitle) subtitle.textContent = texts.subtitle;
    
    // Update table headers
    const tableHeaders = document.querySelectorAll('table th');
    if (tableHeaders.length >= 4) {
        tableHeaders[0].textContent = texts.currencyPair;
        tableHeaders[1].textContent = texts.exchangeRate;
        tableHeaders[2].textContent = texts.change24h;
        tableHeaders[3].textContent = texts.lastUpdated;
    }
}

// Update history page content
function updateHistoryPage() {
    const texts = translations[currentLanguage].history;
    
    const h2 = document.querySelector('main h2');
    const subtitle = document.querySelector('main p');
    
    if (h2) h2.textContent = texts.title;
    if (subtitle) subtitle.textContent = texts.subtitle;
    
    // Update buttons
    const clearButton = document.querySelector('button[onclick="clearHistory()"]');
    const exportButton = document.querySelector('button[onclick="exportHistory()"]');
    
    if (clearButton) clearButton.textContent = texts.clearHistory;
    if (exportButton) exportButton.textContent = texts.exportHistory;
    
    // Update statistics
    const statsH3 = document.querySelector('.history-stats h3');
    if (statsH3) statsH3.textContent = texts.statistics;
}

// Update settings page content
function updateSettingsPage() {
    const texts = translations[currentLanguage].settings;
    
    const h2 = document.querySelector('main h2');
    const subtitle = document.querySelector('main p');
    
    if (h2) h2.textContent = texts.title;
    if (subtitle) subtitle.textContent = texts.subtitle;
    
    updateSettingsLabels();
}

// Update settings labels
function updateSettingsLabels() {
    const texts = translations[currentLanguage].settings;
    
    // Update section headers
    const sectionHeaders = document.querySelectorAll('.settings-group h3');
    if (sectionHeaders.length >= 3) {
        sectionHeaders[0].textContent = texts.defaultCurrencies;
        sectionHeaders[1].textContent = texts.appearance;
        sectionHeaders[2].textContent = texts.language;
    }
    
    // Update labels
    const defaultFromLabel = document.querySelector('label[for="default-from"]');
    const defaultToLabel = document.querySelector('label[for="default-to"]');
    const themeLabel = document.querySelector('label[for="theme-switch"]');
    const languageLabel = document.querySelector('label[for="language-select"]');
    
    if (defaultFromLabel) defaultFromLabel.textContent = texts.defaultFrom;
    if (defaultToLabel) defaultToLabel.textContent = texts.defaultTo;
    if (themeLabel) themeLabel.textContent = texts.theme;
    if (languageLabel) languageLabel.textContent = texts.selectLanguage;
    
    // Update buttons
    const saveButton = document.querySelector('.save-btn');
    const resetButton = document.querySelector('.reset-btn');
    
    if (saveButton) saveButton.textContent = texts.saveSettings;
    if (resetButton) resetButton.textContent = texts.resetToDefault;
    
    // Update theme label
    const themeSpan = document.querySelector('.theme-label');
    if (themeSpan) {
        themeSpan.textContent = settings.darkMode ? texts.dark : texts.light;
    }
}

// Update footer
function updateFooter() {
    const footer = document.querySelector('footer p');
    if (footer) {
        footer.textContent = translations[currentLanguage].footer;
    }
}

// Auto-update exchange rates
function startAutoUpdate() {
    if (settings.autoUpdate) {
        setInterval(() => {
            // In a real implementation, you would fetch new rates from an API
            console.log('Updating exchange rates...');
            updateLastUpdateTime();
        }, settings.updateFrequency * 60 * 1000);
    }
}

// Initialize auto-update
startAutoUpdate();
