import React, { createContext, useContext, useMemo, useState } from 'react';
import { I18nManager } from 'react-native';
import {
  CONTACTS,
  COUNTRIES,
  CURRENT_USER,
  DEMO_VERIFICATION_CODE,
  INITIAL_CHATS,
  SHARED_MEDIA,
} from '../data/mockTelegramData';
import { createTheme } from '../theme/tokens';

const AppContext = createContext(null);

const FALLBACK_COUNTRIES = [
  { name: 'Palestine', code: 'PS', dialCode: '+970' },
];

const FALLBACK_USER = {
  id: 'me',
  name: 'Rawan Albreem',
  phone: '+970 0567328855',
  username: '@rawan_dev',
};

const FALLBACK_THEME = {
  mode: 'light',
  colors: {
    background: '#FFFFFF',
    surface: '#F4F6F8',
    surfaceElevated: '#FFFFFF',
    primary: '#24A1DE',
    textPrimary: '#111827',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    danger: '#EF4444',
  },
  fontSize: {
    hero: 28,
    title: 24,
    body: 15,
  },
};

const DARK_COLORS = {
  background: '#0F172A',
  surface: '#1E293B',
  surfaceElevated: '#172033',
  primary: '#38BDF8',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  border: '#334155',
  danger: '#F87171',
};

const SCALE_PRESETS = {
  small: 0.9,
  medium: 1,
  large: 1.15,
};

const ACCENT_COLORS = {
  blue: '#24A1DE',
  teal: '#0D9488',
  purple: '#7C3AED',
  amber: '#D97706',
};

const TRANSLATIONS = {
  en: {
    settings: 'Settings',
    profile: 'Profile',
    preferences: 'Preferences',
    pushNotifications: 'Push Notifications',
    pushNotificationsSub: 'Receive alerts for new messages and mentions',
    inAppSounds: 'In-App Sounds',
    inAppSoundsSub: 'Play tone when sending messages',
    autoDownload: 'Auto-Download Media',
    autoDownloadSub: 'Preload photos in chats and channels',
    darkMode: 'Dark Mode',
    darkModeSub: 'Switch between light and dark surfaces',
    language: 'Language',
    languageSub: 'Tap to switch display language',
    accountInfo: 'Account & Info',
    privacySecurity: 'Privacy & Security',
    helpAbout: 'Help & About',
    darkEnabled: 'Dark theme enabled.',
    lightEnabled: 'Light theme enabled.',
    langArabic: 'Display language set to Arabic.',
    langEnglish: 'Display language set to English.',
  },
  ar: {
    settings: 'الإعدادات',
    profile: 'الملف الشخصي',
    preferences: 'التفضيلات',
    pushNotifications: 'الإشعارات الفورية',
    pushNotificationsSub: 'استقبال تنبيهات الرسائل الجديدة والإشارات',
    inAppSounds: 'أصوات التطبيق',
    inAppSoundsSub: 'تشغيل صوت عند إرسال الرسائل',
    autoDownload: 'التنزيل التلقائي للوسائط',
    autoDownloadSub: 'تحميل الصور مسبقاً في المحادثات والقنوات',
    darkMode: 'الوضع الليلي',
    darkModeSub: 'التبديل بين الأسطح الفاتحة والداكنة',
    language: 'اللغة',
    languageSub: 'اضغط للتبديل بين العربية والإنجليزية',
    accountInfo: 'الحساب والمعلومات',
    privacySecurity: 'الخصوصية والأمان',
    helpAbout: 'المساعدة وحول التطبيق',
    darkEnabled: 'تم تفعيل الوضع الليلي.',
    lightEnabled: 'تم تفعيل الوضع الفاتح.',
    langArabic: 'تم تغيير لغة التطبيق إلى العربية.',
    langEnglish: 'تم تغيير لغة التطبيق إلى الإنجليزية.',
  },
};

export function AppProvider({ children }) {
  const safeCountries =
    Array.isArray(COUNTRIES) && COUNTRIES.length > 0 ? COUNTRIES : FALLBACK_COUNTRIES;
  const safeUser = CURRENT_USER || FALLBACK_USER;
  const safeContacts = Array.isArray(CONTACTS) ? CONTACTS : [];
  const safeChats = Array.isArray(INITIAL_CHATS) ? INITIAL_CHATS : [];
  const safeMedia = SHARED_MEDIA || {};

  const [screenStack, setScreenStack] = useState([
    { name: 'Welcome', params: {} },
  ]);
  const [historyStack, setHistoryStack] = useState([]);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(safeCountries[0]);
  const [phoneInput, setPhoneInput] = useState('');
  const [pendingPhone, setPendingPhone] = useState('');
  const [userProfile, setUserProfile] = useState(safeUser);

  const [contacts, setContacts] = useState(safeContacts);
  const [chats, setChats] = useState(safeChats);
  const [activeChatId, setActiveChatId] = useState(safeChats[0]?.id || 'c1');
  const [selectedContactId, setSelectedContactId] = useState(safeContacts[0]?.id || 'u1');
  const [activeMediaTab, setActiveMediaTab] = useState('photos');
  const [selectedGroupMemberIds, setSelectedGroupMemberIds] = useState([]);

  const [language, setLanguageState] = useState('en');

  const [appearance, setAppearance] = useState({
    mode: 'light',
    accentKey: 'blue',
    textSizeKey: 'medium',
  });

  const [textScale, setTextScaleState] = useState(1);

  const [privacySettings, setPrivacySettings] = useState({
    lastSeen: 'Everyone',
    phoneVisibility: 'My Contacts',
    profilePhotoVisibility: 'Everyone',
    passcodeLock: false,
  });

  const [notificationSettings, setNotificationSettings] = useState({
    messageAlerts: true,
    groupAlerts: true,
    channelAlerts: false,
    soundEnabled: true,
    vibrateEnabled: true,
  });

  const [dataSettings, setDataSettings] = useState({
    autoDownloadPhotos: true,
    autoDownloadVideos: false,
    cacheSizeMb: 148,
  });

  const currentRoute = screenStack[screenStack.length - 1] || {
    name: 'Welcome',
    params: {},
  };
  const currentScreen = currentRoute.name;
  const routeParams = currentRoute.params || {};

  const isDark = appearance?.mode === 'dark';
  const isRTL = language === 'ar';
  const accentKey = ACCENT_COLORS[appearance?.accentKey] ? appearance.accentKey : 'blue';
  const textSizeKey =
    textScale <= 0.92 ? 'small' : textScale >= 1.12 ? 'large' : 'medium';

  const theme = useMemo(() => {
    let built = null;
    try {
      built = typeof createTheme === 'function' ? createTheme(appearance) : null;
    } catch {
      built = null;
    }

    const baseColors = {
      ...FALLBACK_THEME.colors,
      ...(built?.colors && typeof built.colors === 'object' ? built.colors : {}),
    };

    const selectedAccent = ACCENT_COLORS[accentKey] || baseColors.primary;

    const resolvedColors = isDark
      ? {
          ...baseColors,
          ...DARK_COLORS,
          primary: selectedAccent,
        }
      : {
          ...baseColors,
          primary: selectedAccent,
        };

    const scaledFontSize = {
      hero: Math.round((FALLBACK_THEME.fontSize.hero || 28) * textScale),
      title: Math.round((FALLBACK_THEME.fontSize.title || 24) * textScale),
      body: Math.round((FALLBACK_THEME.fontSize.body || 15) * textScale),
    };

    return {
      ...FALLBACK_THEME,
      ...(built && typeof built === 'object' ? built : {}),
      mode: isDark ? 'dark' : 'light',
      colors: resolvedColors,
      fontSize: scaledFontSize,
    };
  }, [appearance, isDark, accentKey, textScale]);

  function setThemeMode(nextMode) {
    const normalized = nextMode === 'dark' ? 'dark' : 'light';
    setAppearance((prev) => ({
      ...prev,
      mode: normalized,
    }));
  }

  function setAccentKey(nextAccent) {
    const normalized = ACCENT_COLORS[nextAccent] ? nextAccent : 'blue';
    setAppearance((prev) => ({
      ...prev,
      accentKey: normalized,
    }));
  }

  function setTextScale(nextScale) {
    const numeric = Number(nextScale);
    if (!Number.isFinite(numeric)) return;
    const clamped = Math.min(1.5, Math.max(0.85, Math.round(numeric * 20) / 20));
    setTextScaleState(clamped);
    const nextKey =
      clamped <= 0.92 ? 'small' : clamped >= 1.12 ? 'large' : 'medium';
    setAppearance((prev) => ({
      ...prev,
      textSizeKey: nextKey,
    }));
  }

  function setTextSizeKey(nextSize) {
    if (typeof nextSize === 'number') {
      setTextScale(nextSize);
      return;
    }
    setTextScale(SCALE_PRESETS[nextSize] || 1);
  }

  function setLanguage(nextLang) {
    const normalized = nextLang === 'ar' ? 'ar' : 'en';
    setLanguageState(normalized);

    const shouldBeRTL = normalized === 'ar';
    if (I18nManager.isRTL !== shouldBeRTL) {
      try {
        I18nManager.allowRTL(shouldBeRTL);
        I18nManager.forceRTL(shouldBeRTL);
      } catch {
        // Ignore on web environments
      }
    }

    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dir = shouldBeRTL ? 'rtl' : 'ltr';
      document.documentElement.lang = normalized;
    }
  }

  function t(key) {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;
  }

  function navigateTo(screenName, params = {}) {
    if (params?.chatId) setActiveChatId(params.chatId);
    if (params?.contactId) setSelectedContactId(params.contactId);
    if (params?.mediaTab) setActiveMediaTab(params.mediaTab);

    setHistoryStack((prev) => [...prev, currentScreen]);
    setScreenStack((prev) => [...prev, { name: screenName, params }]);
  }

  function goBack() {
    setHistoryStack((prev) => {
      if (prev.length === 0) {
        const fallbackScreen = isAuthenticated ? 'ChatList' : 'Welcome';
        setScreenStack([{ name: fallbackScreen, params: {} }]);
        return [];
      }
      const nextStack = [...prev];
      nextStack.pop();
      setScreenStack((stack) => (stack.length > 1 ? stack.slice(0, -1) : stack));
      return nextStack;
    });
  }

  function sendMessage(chatId, text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return;

    const newMsg = {
      id: `m-${Date.now()}`,
      senderId: userProfile?.id || 'me',
      senderName: userProfile?.name || 'You',
      senderColor: theme.colors.primary,
      dateGroup: 'Today',
      text: trimmed,
      time: 'Just now',
      outgoing: true,
      read: true,
    };

    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.id !== chatId) return chat;
        const currentList = Array.isArray(chat.messages) ? chat.messages : [];
        return {
          ...chat,
          lastMessage: trimmed,
          timestamp: 'Just now',
          messages: [...currentList, newMsg],
        };
      })
    );
  }

  function createGroupChat({ title, description, memberIds = [] }) {
    const cleanTitle = String(title || '').trim() || 'New Study Group';
    const newGroup = {
      id: `g-${Date.now()}`,
      type: 'group',
      title: cleanTitle,
      description:
        String(description || '').trim() || 'Group created in Telegram UI prototype.',
      memberIds: ['me', ...memberIds],
      adminId: 'me',
      avatarColor: theme.colors.primary,
      lastMessage: 'Group created.',
      timestamp: 'Just now',
      unreadCount: 0,
      pinned: false,
      muted: false,
      messages: [
        {
          id: `gm-${Date.now()}`,
          senderId: 'me',
          senderName: userProfile?.name || 'You',
          senderColor: theme.colors.primary,
          dateGroup: 'Today',
          text: `Created group "${cleanTitle}".`,
          time: 'Just now',
          outgoing: true,
        },
      ],
    };

    setChats((prev) => [newGroup, ...prev]);
    setActiveChatId(newGroup.id);
    navigateTo('GroupChat', { chatId: newGroup.id });
  }

  function createChannel({ title, description, publicLink }) {
    const cleanTitle = String(title || '').trim() || 'New Channel';
    const newChannel = {
      id: `ch-${Date.now()}`,
      type: 'channel',
      title: cleanTitle,
      description:
        String(description || '').trim() || 'Updates and announcements channel.',
      publicLink: String(publicLink || '').trim() || 'https://t.me/demo_channel',
      subscribers: 1,
      notificationsEnabled: true,
      avatarColor: '#8E5BF5',
      lastMessage: 'Channel created.',
      timestamp: 'Just now',
      unreadCount: 0,
      pinned: false,
      muted: false,
      posts: [
        {
          id: `p-${Date.now()}`,
          type: 'text',
          text: String(description || '').trim() || 'Welcome to our new channel!',
          time: 'Just now',
          views: '1',
          reactions: { '👍': 1 },
        },
      ],
    };

    setChats((prev) => [newChannel, ...prev]);
    setActiveChatId(newChannel.id);
    navigateTo('ChannelView', { chatId: newChannel.id });
  }

  const value = {
    currentScreen,
    routeParams,
    navigateTo,
    goBack,
    theme,
    themeMode: appearance.mode,
    setThemeMode,
    accentKey,
    setAccentKey,
    textSizeKey,
    setTextSizeKey,
    textScale,
    setTextScale,
    isDark,
    language,
    setLanguage,
    isRTL,
    t,
    appearance,
    setAppearance,
    isAuthenticated,
    setIsAuthenticated,
    countries: safeCountries,
    selectedCountry,
    setSelectedCountry,
    phoneInput,
    setPhoneInput,
    pendingPhone,
    setPendingPhone,
    demoCode: DEMO_VERIFICATION_CODE || '12345',
    userProfile,
    setUserProfile,
    contacts,
    setContacts,
    chats,
    setChats,
    activeChatId,
    setActiveChatId,
    selectedContactId,
    setSelectedContactId,
    activeMediaTab,
    setActiveMediaTab,
    sharedMedia: safeMedia,
    selectedGroupMemberIds,
    setSelectedGroupMemberIds,
    selectedMembers: selectedGroupMemberIds,
    setSelectedMembers: setSelectedGroupMemberIds,
    privacySettings,
    setPrivacySettings,
    notificationSettings,
    setNotificationSettings,
    dataSettings,
    setDataSettings,
    sendMessage,
    createGroupChat,
    createChannel,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}