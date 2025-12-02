import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';

type Dict = Record<string, string>;

const en: Dict = {
  dashboard: 'Dashboard',
  add: 'Add',
  settings: 'Settings',
  addItem: 'Add Item',
  foodName: 'Food Name',
  barcode: 'Barcode',
  scan: 'Scan',
  category: 'Category',
  quantity: 'Quantity',
  purchaseDate: 'Purchase Date',
  expiryDate: 'Expiry Date',
  notes: 'Notes',
  addButton: 'Add Item',
  cancel: 'Cancel',
  notifications: 'Notifications',
  enableNotifications: 'Enable Notifications',
  warningDays: 'Warning Days Before Expiry',
  warningHelp: 'Get notified this many days before items expire',
  defaults: 'Defaults',
  appearance: 'Appearance',
  language: 'Language',
  theme: 'Theme',
  defaultQuantity: 'Default Quantity',
  defaultQuantityHelp: 'Default quantity when adding new items',
  chooseScheme: 'Choose your preferred color scheme',
  chooseLanguage: 'Choose your preferred language',
  saveChanges: 'Save Changes',
  reset: 'Reset',
};

const it: Dict = {
  dashboard: 'Dashboard',
  add: 'Aggiungi',
  settings: 'Impostazioni',
  addItem: 'Aggiungi Articolo',
  foodName: 'Nome alimento',
  barcode: 'Barcode',
  scan: 'Scansiona',
  category: 'Categoria',
  quantity: 'Quantità',
  purchaseDate: 'Data acquisto',
  expiryDate: 'Data scadenza',
  notes: 'Note',
  addButton: 'Aggiungi',
  cancel: 'Annulla',
  notifications: 'Notifiche',
  enableNotifications: 'Abilita notifiche',
  warningDays: 'Giorni di preavviso prima della scadenza',
  warningHelp: 'Ricevi un avviso questo numero di giorni prima della scadenza',
  defaults: 'Predefiniti',
  appearance: 'Aspetto',
  language: 'Lingua',
  theme: 'Tema',
  defaultQuantity: 'Quantità predefinita',
  defaultQuantityHelp: 'Quantità predefinita quando aggiungi nuovi articoli',
  chooseScheme: 'Scegli il tema colore preferito',
  chooseLanguage: 'Scegli la lingua preferita',
  saveChanges: 'Salva',
  reset: 'Reimposta',
};

const de: Dict = {
  dashboard: 'Dashboard',
  add: 'Hinzufügen',
  settings: 'Einstellungen',
  addItem: 'Artikel hinzufügen',
  foodName: 'Lebensmittel',
  barcode: 'Barcode',
  scan: 'Scannen',
  category: 'Kategorie',
  quantity: 'Menge',
  purchaseDate: 'Kaufdatum',
  expiryDate: 'Ablaufdatum',
  notes: 'Notizen',
  addButton: 'Hinzufügen',
  cancel: 'Abbrechen',
  notifications: 'Benachrichtigungen',
  enableNotifications: 'Benachrichtigungen aktivieren',
  warningDays: 'Tage vor Ablauf',
  warningHelp: 'Benachrichtigung so viele Tage vor Ablauf erhalten',
  defaults: 'Standardwerte',
  appearance: 'Aussehen',
  language: 'Sprache',
  theme: 'Thema',
  defaultQuantity: 'Standardmenge',
  defaultQuantityHelp: 'Standardmenge beim Hinzufügen neuer Artikel',
  chooseScheme: 'Bevorzugtes Farbschema wählen',
  chooseLanguage: 'Bevorzugte Sprache wählen',
  saveChanges: 'Änderungen speichern',
  reset: 'Zurücksetzen',
};

const fr: Dict = {
  dashboard: 'Tableau de bord',
  add: 'Ajouter',
  settings: 'Paramètres',
  addItem: 'Ajouter un article',
  foodName: 'Nom de l\'aliment',
  barcode: 'Code-barres',
  scan: 'Scanner',
  category: 'Catégorie',
  quantity: 'Quantité',
  purchaseDate: 'Date d\'achat',
  expiryDate: 'Date d\'expiration',
  notes: 'Notes',
  addButton: 'Ajouter',
  cancel: 'Annuler',
  notifications: 'Notifications',
  enableNotifications: 'Activer les notifications',
  warningDays: 'Jours d\'alerte avant expiration',
  warningHelp: 'Recevoir une alerte ce nombre de jours avant l\'expiration',
  defaults: 'Valeurs par défaut',
  appearance: 'Apparence',
  language: 'Langue',
  theme: 'Thème',
  defaultQuantity: 'Quantité par défaut',
  defaultQuantityHelp: 'Quantité par défaut lors de l\'ajout d\'articles',
  chooseScheme: 'Choisissez votre thème de couleurs',
  chooseLanguage: 'Choisissez votre langue',
  saveChanges: 'Enregistrer',
  reset: 'Réinitialiser',
};

const es: Dict = {
  dashboard: 'Panel',
  add: 'Añadir',
  settings: 'Ajustes',
  addItem: 'Añadir artículo',
  foodName: 'Nombre del alimento',
  barcode: 'Código de barras',
  scan: 'Escanear',
  category: 'Categoría',
  quantity: 'Cantidad',
  purchaseDate: 'Fecha de compra',
  expiryDate: 'Fecha de caducidad',
  notes: 'Notas',
  addButton: 'Añadir',
  cancel: 'Cancelar',
  notifications: 'Notificaciones',
  enableNotifications: 'Activar notificaciones',
  warningDays: 'Días de aviso antes del vencimiento',
  warningHelp: 'Recibir aviso este número de días antes de la caducidad',
  defaults: 'Valores predeterminados',
  appearance: 'Apariencia',
  language: 'Idioma',
  theme: 'Tema',
  defaultQuantity: 'Cantidad predeterminada',
  defaultQuantityHelp: 'Cantidad predeterminada al añadir artículos',
  chooseScheme: 'Elige tu esquema de color',
  chooseLanguage: 'Elige tu idioma',
  saveChanges: 'Guardar',
  reset: 'Restablecer',
};

const dictionaries: Record<string, Dict> = { en, it, de, fr, es };

type I18nContextValue = {
  lang: string;
  setLang: (l: string) => void;
  t: (k: string) => string;
};

const I18nContext = createContext<I18nContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (k) => k,
});

export const I18nProvider: React.FC<{ initial?: string; children: React.ReactNode }> = ({ initial = 'en', children }) => {
  const [lang, setLang] = useState<string>(initial);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const dict = dictionaries[lang] || dictionaries.en;
  const value = useMemo<I18nContextValue>(() => ({ lang, setLang, t: (k: string) => dict[k] || k }), [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => useContext(I18nContext);


