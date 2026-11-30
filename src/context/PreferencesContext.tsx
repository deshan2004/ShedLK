import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppLanguage = 'en' | 'si' | 'ta';

const FAVORITES_KEY = 'shedlk_favorite_stations';
const LANGUAGE_KEY = 'shedlk_language';

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    tagline: 'Fuel Availability & Queue Tracker',
    searchPlaceholder: 'Search station or area (e.g. Kandy, Malabe)',
    nearbyStations: 'Nearby stations',
    updatedLive: 'Updated live',
    nearestFirst: 'Nearest first',
    sortedByDistance: 'Sorted by distance',
    map: 'Map',
    list: 'List',
    navigate: 'Navigate',
    updateStatus: 'Update Status',
    savedOnly: 'Saved',
    todaysPrices: "Today's Fuel Prices (LKR/L)",
    languageTitle: 'App Language',
  },
  si: {
    tagline: 'ඉන්ධන තොග සහ පෝලිම් තත්ත්වය',
    searchPlaceholder: 'Station නම හෝ නගරය සොයන්න (උදා: Kandy)',
    nearbyStations: 'අවට ඉන්ධන හල්',
    updatedLive: 'සජීවීව යාවත්කාලීන වේ',
    nearestFirst: 'ළඟම ඒවා මුලින්',
    sortedByDistance: 'දුර අනුව පෙළගස්වා ඇත',
    map: 'සිතියම',
    list: 'ලැයිස්තුව',
    navigate: 'මාර්ගය',
    updateStatus: 'තත්ත්වය දන්වන්න',
    savedOnly: 'සුරැකි',
    todaysPrices: 'අද ඉන්ධන මිල (රු./ලීටර)',
    languageTitle: 'භාෂාව (Language)',
  },
  ta: {
    tagline: 'எரிபொருள் இருப்பு & வரிசை நிலை',
    searchPlaceholder: 'நிலையம் அல்லது நகரத்தைத் தேடுங்கள்',
    nearbyStations: 'அருகிலுள்ள நிலையங்கள்',
    updatedLive: 'நேரலை புதுப்பிப்பு',
    nearestFirst: 'அருகிலுள்ளவை முதலில்',
    sortedByDistance: 'தூரத்தின் அடிப்படையில்',
    map: 'வரைபடம்',
    list: 'பட்டியல்',
    navigate: 'வழிகாட்டி',
    updateStatus: 'நிலை புதுப்பிக்க',
    savedOnly: 'சேமித்தவை',
    todaysPrices: 'இன்றைய எரிபொருள் விலை (ரூ./லீ)',
    languageTitle: 'மொழி (Language)',
  },
};

export const SRI_LANKA_FUEL_PRICES: { label: string; price: string }[] = [
  { label: '92 Oct', price: 'Rs. 311' },
  { label: '95 Oct', price: 'Rs. 377' },
  { label: 'Diesel', price: 'Rs. 283' },
  { label: 'Super D', price: 'Rs. 331' },
  { label: 'Kero', price: 'Rs. 183' },
];

interface PreferencesContextValue {
  favoriteIds: string[];
  isFavorite: (stationId: string) => boolean;
  toggleFavorite: (stationId: string) => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: string) => string;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  favoriteIds: [],
  isFavorite: () => false,
  toggleFavorite: () => {},
  language: 'en',
  setLanguage: () => {},
  t: (key) => key,
});

export function PreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [language, setLanguageState] = useState<AppLanguage>('en');

  useEffect(() => {
    (async () => {
      try {
        const [favRaw, langRaw] = await Promise.all([
          AsyncStorage.getItem(FAVORITES_KEY),
          AsyncStorage.getItem(LANGUAGE_KEY),
        ]);
        if (favRaw) setFavoriteIds(JSON.parse(favRaw));
        if (langRaw === 'en' || langRaw === 'si' || langRaw === 'ta') {
          setLanguageState(langRaw);
        }
      } catch {
        // Ignore storage read errors in corrupted simulators
      }
    })();
  }, []);

  const toggleFavorite = useCallback((stationId: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(stationId)
        ? prev.filter((id) => id !== stationId)
        : [...prev, stationId];
      AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (stationId: string) => favoriteIds.includes(stationId),
    [favoriteIds]
  );

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    AsyncStorage.setItem(LANGUAGE_KEY, lang).catch(() => {});
  }, []);

  const t = useCallback(
    (key: string) => TRANSLATIONS[language][key] ?? TRANSLATIONS.en[key] ?? key,
    [language]
  );

  return (
    <PreferencesContext.Provider
      value={{
        favoriteIds,
        isFavorite,
        toggleFavorite,
        language,
        setLanguage,
        t,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
