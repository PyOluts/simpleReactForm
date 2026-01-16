import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Импорты твоих JSON файлов
import en from './locales/en.json';
import ru from './locales/ru.json';
import uk from './locales/uk.json';

i18n
  // Подключаем плагины
  .use(LanguageDetector)
  .use(initReactI18next)
  // Инициализация
  .init({
    resources: {
      en: { translation: en },
      ru: { translation: ru },
      uk: { translation: uk }
    },
    fallbackLng: 'en', // Язык по умолчанию, если не определился
    debug: true,       // Полезно при разработке (вижно логи в консоли)
    
    interpolation: {
      escapeValue: false // React сам экранирует XSS
    }
  });

export default i18n;