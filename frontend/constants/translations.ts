// Translation system for the app

export type Language = 'ar' | 'en' | 'fr';

export const translations = {
  ar: {
    // App Name
    appName: 'سلة التجار',
    
    // Auth
    welcome: 'مرحباً بك',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    phone: 'رقم الهاتف',
    email: 'البريد الإلكتروني',
    fullName: 'الاسم الكامل',
    password: 'كلمة المرور',
    iAmMerchant: 'أنا تاجر',
    iAmCustomer: 'أنا عميل',
    
    // Tabs
    home: 'الرئيسية',
    categories: 'الأقسام',
    wallet: 'المحفظة',
    profile: 'الملف الشخصي',
    
    // Merchant
    merchantDashboard: 'لوحة التاجر',
    addProduct: 'إضافة منتج',
    myProducts: 'منتجاتي',
    orders: 'الطلبات',
    
    // Customer
    cart: 'السلة',
    checkout: 'الدفع',
    search: 'بحث',
    
    // Product
    productName: 'اسم المنتج',
    price: 'السعر',
    description: 'الوصف',
    category: 'الفئة',
    quantity: 'الكمية',
    addToCart: 'أضف للسلة',
    
    // Categories
    food: 'طعام',
    electronicsNew: 'إلكترونيات جديدة',
    electronicsUsed: 'إلكترونيات مستعملة',
    home: 'منتجات منزلية',
    
    // Common
    save: 'حفظ',
    cancel: 'إلغاء',
    delete: 'حذف',
    edit: 'تعديل',
    confirm: 'تأكيد',
    back: 'رجوع',
    next: 'التالي',
    submit: 'إرسال',
    loading: 'جاري التحميل...',
    success: 'تم بنجاح',
    error: 'خطأ',
    
    // Settings
    settings: 'الإعدادات',
    language: 'اللغة',
    darkMode: 'الوضع الداكن',
    notifications: 'الإشعارات',
    help: 'المساعدة',
    logout: 'تسجيل الخروج',
    
    // Wallet
    balance: 'الرصيد',
    deposit: 'إيداع',
    withdraw: 'سحب',
    transactions: 'المعاملات',
    
    // Contact
    contactPhone: '48994848',
  },
  
  en: {
    // App Name
    appName: 'Merchants Basket',
    
    // Auth
    welcome: 'Welcome',
    login: 'Login',
    register: 'Sign Up',
    phone: 'Phone Number',
    email: 'Email',
    fullName: 'Full Name',
    password: 'Password',
    iAmMerchant: 'I am a Merchant',
    iAmCustomer: 'I am a Customer',
    
    // Tabs
    home: 'Home',
    categories: 'Categories',
    wallet: 'Wallet',
    profile: 'Profile',
    
    // Merchant
    merchantDashboard: 'Merchant Dashboard',
    addProduct: 'Add Product',
    myProducts: 'My Products',
    orders: 'Orders',
    
    // Customer
    cart: 'Cart',
    checkout: 'Checkout',
    search: 'Search',
    
    // Product
    productName: 'Product Name',
    price: 'Price',
    description: 'Description',
    category: 'Category',
    quantity: 'Quantity',
    addToCart: 'Add to Cart',
    
    // Categories
    food: 'Food',
    electronicsNew: 'New Electronics',
    electronicsUsed: 'Used Electronics',
    home: 'Home Products',
    
    // Common
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    confirm: 'Confirm',
    back: 'Back',
    next: 'Next',
    submit: 'Submit',
    loading: 'Loading...',
    success: 'Success',
    error: 'Error',
    
    // Settings
    settings: 'Settings',
    language: 'Language',
    darkMode: 'Dark Mode',
    notifications: 'Notifications',
    help: 'Help',
    logout: 'Logout',
    
    // Wallet
    balance: 'Balance',
    deposit: 'Deposit',
    withdraw: 'Withdraw',
    transactions: 'Transactions',
    
    // Contact
    contactPhone: '48994848',
  },
  
  fr: {
    // App Name
    appName: 'Panier des Marchands',
    
    // Auth
    welcome: 'Bienvenue',
    login: 'Connexion',
    register: 'S\'inscrire',
    phone: 'Numéro de téléphone',
    email: 'Email',
    fullName: 'Nom complet',
    password: 'Mot de passe',
    iAmMerchant: 'Je suis un commerçant',
    iAmCustomer: 'Je suis un client',
    
    // Tabs
    home: 'Accueil',
    categories: 'Catégories',
    wallet: 'Portefeuille',
    profile: 'Profil',
    
    // Merchant
    merchantDashboard: 'Tableau de bord marchand',
    addProduct: 'Ajouter un produit',
    myProducts: 'Mes produits',
    orders: 'Commandes',
    
    // Customer
    cart: 'Panier',
    checkout: 'Paiement',
    search: 'Rechercher',
    
    // Product
    productName: 'Nom du produit',
    price: 'Prix',
    description: 'Description',
    category: 'Catégorie',
    quantity: 'Quantité',
    addToCart: 'Ajouter au panier',
    
    // Categories
    food: 'Nourriture',
    electronicsNew: 'Électronique neuf',
    electronicsUsed: 'Électronique d\'occasion',
    home: 'Produits ménagers',
    
    // Common
    save: 'Sauvegarder',
    cancel: 'Annuler',
    delete: 'Supprimer',
    edit: 'Modifier',
    confirm: 'Confirmer',
    back: 'Retour',
    next: 'Suivant',
    submit: 'Envoyer',
    loading: 'Chargement...',
    success: 'Succès',
    error: 'Erreur',
    
    // Settings
    settings: 'Paramètres',
    language: 'Langue',
    darkMode: 'Mode sombre',
    notifications: 'Notifications',
    help: 'Aide',
    logout: 'Déconnexion',
    
    // Wallet
    balance: 'Solde',
    deposit: 'Dépôt',
    withdraw: 'Retrait',
    transactions: 'Transactions',
    
    // Contact
    contactPhone: '48994848',
  },
};

export const getTranslation = (lang: Language, key: keyof typeof translations.ar): string => {
  return translations[lang][key] || translations['ar'][key];
};