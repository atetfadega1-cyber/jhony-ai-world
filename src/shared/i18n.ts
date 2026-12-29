import type { SupportedLanguage } from './types';

export interface Translations {
  brand: string;
  nav: {
    studio: string;
    library: string;
    pricing: string;
    telegram: string;
    dashboard: string;
    images: string;
    videos: string;
    stories: string;
  };
  actions: {
    signIn: string;
    register: string;
    signOut: string;
    openStudio: string;
    explorePreview: string;
    generate: string;
    generating: string;
    saveToLibrary: string;
    download: string;
    copy: string;
    copied: string;
    delete: string;
    favorite: string;
    choosePlan: string;
    upgrade: string;
    generateCode: string;
    close: string;
    cancel: string;
    createAccount: string;
    continueGoogle: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    statsCredits: string;
    statsLanguages: string;
    statsFormats: string;
    statsBot: string;
  };
  landing: {
    featuredTitle: string;
    featuredSubtitle: string;
    studiosTitle: string;
    studiosSubtitle: string;
    botTitle: string;
    botSubtitle: string;
    pricingTitle: string;
    pricingSubtitle: string;
    monthly: string;
    annual: string;
    saveUpTo: string;
    footerTagline: string;
  };
  dashboard: {
    welcome: string;
    previewBanner: string;
    creditsAvailable: string;
    activePlan: string;
    savedCreations: string;
    telegramStatus: string;
    linked: string;
    notLinked: string;
    quickCreate: string;
    recentLibrary: string;
    viewAll: string;
  };
  storyStudio: {
    title: string;
    subtitle: string;
    formatLabel: string;
    languageLabel: string;
    genreLabel: string;
    toneLabel: string;
    scenesLabel: string;
    promptLabel: string;
    promptPlaceholder: string;
    creditCost: string;
    resultEmpty: string;
    characters: string;
    scenes: string;
    rawScript: string;
  };
  imageStudio: {
    title: string;
    subtitle: string;
    promptLabel: string;
    promptPlaceholder: string;
    aspectLabel: string;
    styleLabel: string;
    creditCost: string;
    resultEmpty: string;
  };
  videoStudio: {
    title: string;
    subtitle: string;
    promptLabel: string;
    promptPlaceholder: string;
    aspectLabel: string;
    durationLabel: string;
    resolutionLabel: string;
    creditCost: string;
    resultEmpty: string;
  };
  library: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allTypes: string;
    allLanguages: string;
    favoritesOnly: string;
    emptyTitle: string;
    emptyAction: string;
    sourceWeb: string;
    sourceTelegram: string;
  };
  pricing: {
    title: string;
    subtitle: string;
    creditPacksTitle: string;
    creditPacksSubtitle: string;
    paymentTitle: string;
    paymentSubtitle: string;
    perMonth: string;
    creditsPerMonth: string;
    currentPlan: string;
    proceedCheckout: string;
  };
  telegram: {
    title: string;
    subtitle: string;
    step1: string;
    step2: string;
    step3: string;
    yourCode: string;
    noCode: string;
    expiresIn: string;
    commandLabel: string;
    commandsTitle: string;
  };
  auth: {
    loginTitle: string;
    registerTitle: string;
    subtitle: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    switchToRegister: string;
    switchToLogin: string;
    orDivider: string;
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, Translations> = {
  en: {
    brand: 'JHONY AI WORLD',
    nav: {
      studio: 'Studio',
      library: 'Library',
      pricing: 'Pricing',
      telegram: 'Telegram',
      dashboard: 'Dashboard',
      images: 'Images',
      videos: 'Videos',
      stories: 'Scripts & Film',
    },
    actions: {
      signIn: 'Sign In',
      register: 'Create Account',
      signOut: 'Sign Out',
      openStudio: 'Open Studio',
      explorePreview: 'Explore Studio',
      generate: 'Generate',
      generating: 'Generating...',
      saveToLibrary: 'Save to Library',
      download: 'Download',
      copy: 'Copy',
      copied: 'Copied',
      delete: 'Delete',
      favorite: 'Favorite',
      choosePlan: 'Select Plan',
      upgrade: 'Upgrade',
      generateCode: 'Generate Link Code',
      close: 'Close',
      cancel: 'Cancel',
      createAccount: 'Create Account',
      continueGoogle: 'Continue with Google',
    },
    hero: {
      eyebrow: 'Tigrinya · Amharic · English',
      title: 'Direct cinema, scripts, and stories in your language',
      subtitle:
        'Create AI images, videos, screenplays, action scenes, movies, series, and dramas — synced seamlessly between web and @JhonyAIWorldBot.',
      primaryCta: 'Open Creative Studio',
      secondaryCta: 'View Plans',
      statsCredits: 'Starter Credits',
      statsLanguages: 'Languages',
      statsFormats: 'Creative Formats',
      statsBot: 'Shared Telegram Sync',
    },
    landing: {
      featuredTitle: 'Crafted across film and drama formats',
      featuredSubtitle:
        'Production-grade visuals, action choreography, and multilingual screenplays built inside one shared library.',
      studiosTitle: 'Every production tool in one studio',
      studiosSubtitle:
        'From a first scene idea to full movie outlines, series pilots, visual frames, and video clips.',
      botTitle: 'One account on web and Telegram',
      botSubtitle:
        'Connect @JhonyAIWorldBot with a one-time code to share your exact credits, Library, and subscription plan everywhere.',
      pricingTitle: 'Simple credit plans for every creator',
      pricingSubtitle:
        'Start with 120 free credits. Upgrade monthly or add credit packs via Stripe, Chapa, Telebirr, or CBE Birr.',
      monthly: 'Monthly',
      annual: 'Annual',
      saveUpTo: 'Save up to 23%',
      footerTagline: 'Multilingual AI cinema studio synced with @JhonyAIWorldBot.',
    },
    dashboard: {
      welcome: 'Welcome back',
      previewBanner: 'Guest preview mode — sign in to sync credits, Library, and @JhonyAIWorldBot to Firebase.',
      creditsAvailable: 'Credits Available',
      activePlan: 'Active Plan',
      savedCreations: 'Library Items',
      telegramStatus: 'Telegram Bot',
      linked: 'Connected',
      notLinked: 'Not linked',
      quickCreate: 'Start a new creation',
      recentLibrary: 'Recent Library creations',
      viewAll: 'Open Library',
    },
    storyStudio: {
      title: 'Scripts, Scenes & Cinema Studio',
      subtitle: 'Write structured screenplays, action scenes, movies, series, and dramas in Tigrinya, Amharic, or English.',
      formatLabel: 'Format',
      languageLabel: 'Output Language',
      genreLabel: 'Genre',
      toneLabel: 'Tone',
      scenesLabel: 'Scenes',
      promptLabel: 'Story or scene idea',
      promptPlaceholder: 'Describe your characters, setting, conflict, or key action beat...',
      creditCost: 'Credit cost',
      resultEmpty: 'Your formatted screenplay, characters, and scene directions will appear here.',
      characters: 'Characters',
      scenes: 'Scenes',
      rawScript: 'Full Script',
    },
    imageStudio: {
      title: 'AI Image Studio',
      subtitle: 'Generate cinematic posters, keyframes, storyboards, and character concepts.',
      promptLabel: 'Visual prompt',
      promptPlaceholder: 'Describe the subject, camera angle, lighting, and atmosphere...',
      aspectLabel: 'Aspect ratio',
      styleLabel: 'Visual style',
      creditCost: 'Credit cost',
      resultEmpty: 'Your generated visual frame will appear here ready to save and download.',
    },
    videoStudio: {
      title: 'AI Video Studio',
      subtitle: 'Turn prompts into cinematic video sequences with configurable aspect ratio, length, and resolution.',
      promptLabel: 'Video scene prompt',
      promptPlaceholder: 'Describe camera motion, action, setting, and lighting transition...',
      aspectLabel: 'Aspect ratio',
      durationLabel: 'Duration',
      resolutionLabel: 'Resolution',
      creditCost: 'Credit cost',
      resultEmpty: 'Your generated video clip will render here ready to preview and download.',
    },
    library: {
      title: 'Personal Library',
      subtitle: 'All images, videos, scripts, action scenes, movies, series, and dramas synced across web and Telegram.',
      searchPlaceholder: 'Search by title, prompt, or format...',
      allTypes: 'All Formats',
      allLanguages: 'All Languages',
      favoritesOnly: 'Favorites',
      emptyTitle: 'No matching creations yet',
      emptyAction: 'Create your first script',
      sourceWeb: 'Web Studio',
      sourceTelegram: 'Telegram',
    },
    pricing: {
      title: 'Plans & Credits',
      subtitle: 'Flexible plans for solo storytellers, independent filmmakers, and full studios.',
      creditPacksTitle: 'One-time credit packs',
      creditPacksSubtitle: 'Add extra credits anytime without changing your monthly plan.',
      paymentTitle: 'Complete payment setup',
      paymentSubtitle: 'Choose your preferred gateway. Live keys are configured securely on the server.',
      perMonth: '/ month',
      creditsPerMonth: 'credits / month',
      currentPlan: 'Current Plan',
      proceedCheckout: 'Continue to Checkout',
    },
    telegram: {
      title: 'Telegram Bot Sync',
      subtitle: 'Connect @JhonyAIWorldBot so both web and Telegram share your users, credits, Library, and plans.',
      step1: 'Generate a one-time link code below.',
      step2: 'Open @JhonyAIWorldBot in Telegram.',
      step3: 'Send the /link command with your code.',
      yourCode: 'Active link code',
      noCode: 'No active code generated yet',
      expiresIn: 'Expires in 15 minutes',
      commandLabel: 'Bot command',
      commandsTitle: 'Shared bot commands',
    },
    auth: {
      loginTitle: 'Sign in to JHONY AI WORLD',
      registerTitle: 'Create your creator account',
      subtitle: 'Sync your credits, Library, subscription plan, and Telegram bot across devices.',
      nameLabel: 'Full name',
      emailLabel: 'Email address',
      passwordLabel: 'Password',
      switchToRegister: 'Need an account? Create one',
      switchToLogin: 'Already have an account? Sign in',
      orDivider: 'or',
    },
  },
  ti: {
    brand: 'JHONY AI WORLD',
    nav: {
      studio: 'ስቱድዮ',
      library: 'ላይብረሪ',
      pricing: 'ዋጋታት',
      telegram: 'ቴሌግራም',
      dashboard: 'ዳሽቦርድ',
      images: 'ስእልታት',
      videos: 'ቪድዮታት',
      stories: 'ስክሪፕትን ፊልምን',
    },
    actions: {
      signIn: 'እቶ',
      register: 'ኣካውንት ክፈት',
      signOut: 'ውጻእ',
      openStudio: 'ስቱድዮ ክፈት',
      explorePreview: 'ስቱድዮ ርአ',
      generate: 'ፍጠር',
      generating: 'ይፍጠር ኣሎ...',
      saveToLibrary: 'ኣብ ላይብረሪ ዓቅብ',
      download: 'ኣውርድ',
      copy: 'ቅዳሕ',
      copied: 'ተቐዲሑ',
      delete: 'ሰርዝ',
      favorite: 'ምሩጽ',
      choosePlan: 'መደብ ምረጽ',
      upgrade: 'ኣማሓይሽ',
      generateCode: 'መራኸቢ ኮድ ፍጠር',
      close: 'ዕጸው',
      cancel: 'ሰርዝ',
      createAccount: 'ኣካውንት ክፈት',
      continueGoogle: 'ብ Google ቀጽል',
    },
    hero: {
      eyebrow: 'ትግርኛ · አማርኛ · English',
      title: 'ብቋንቋኻ ሲነማ፣ ስክሪፕትን ታሪኻትን ፍጠር',
      subtitle:
        'ብ AI ስእልታት፣ ቪድዮታት፣ ስክሪፕታት፣ ናይ ኣክሽን ትርኢታት፣ ፊልምታት፣ ተኸታታሊ ድራማታትን ፍጠር — ምስ ዌብን @JhonyAIWorldBot ን ብሓባር ይተኣሳሰር።',
      primaryCta: 'ስቱድዮ ክፈት',
      secondaryCta: 'ዋጋታት ርአ',
      statsCredits: 'መጀመርታ ክሬዲት',
      statsLanguages: 'ቋንቋታት',
      statsFormats: 'ዓይነታት ስራሕ',
      statsBot: 'ናይ ቴሌግራም ምትእስሳር',
    },
    landing: {
      featuredTitle: 'ብዝተፈላለየ ናይ ፊልምን ድራማን ቅርጺ',
      featuredSubtitle: 'ልዑል ጽሬት ዘለዎም ምስልታት፣ ናይ ኣክሽን ትርኢታትን ብብዙሕ ቋንቋ ዝተዳለዉ ስክሪፕታትን።',
      studiosTitle: 'ኩሉ ናይ ምፍጣር መሳርሒ ኣብ ሓደ ቦታ',
      studiosSubtitle: 'ካብ ቀዳማይ ሓሳብ ትርኢት ክሳብ ምሉእ ፊልም፣ ተኸታታሊ ድራማ፣ ስእልን ቪድዮን።',
      botTitle: 'ሓደ ኣካውንት ኣብ ዌብን ቴሌግራምን',
      botSubtitle: '@JhonyAIWorldBot ብሓደ ኮድ ኣተኣሳሲርካ ክሬዲትካ፣ ላይብረሪኻን መደብካን ብሓባር ተጠቐም።',
      pricingTitle: 'ንኹሉ ፈጣሪ ዝሰማማዕ ቀሊል ዋጋ',
      pricingSubtitle: 'ብ 120 ነጻ ክሬዲት ጀምር። ብ Stripe፣ Chapa፣ Telebirr ወይ CBE Birr ኣማሓይሽ።',
      monthly: 'ወርሓዊ',
      annual: 'ዓመታዊ',
      saveUpTo: 'ክሳብ 23% ዕቋር',
      footerTagline: 'ብብዙሕ ቋንቋ ዝሰርሕ AI ሲነማ ስቱድዮ ምስ @JhonyAIWorldBot።',
    },
    dashboard: {
      welcome: 'እንቋዕ ብደሓን መጻእካ',
      previewBanner: 'ቅድመ-ርእይቶ — ክሬዲትካን ላይብረሪኻን ኣብ Firebase ንምዕቃብ እቶ።',
      creditsAvailable: 'ዘሎ ክሬዲት',
      activePlan: 'ዘሎ መደብ',
      savedCreations: 'ኣብ ላይብረሪ',
      telegramStatus: 'ቴሌግራም ቦት',
      linked: 'ተኣሳሲሩ',
      notLinked: 'ኣይተኣሳሰረን',
      quickCreate: 'ሓድሽ ስራሕ ጀምር',
      recentLibrary: 'ቀረባ ዝተፈጥሩ ስራሓት',
      viewAll: 'ላይብረሪ ርአ',
    },
    storyStudio: {
      title: 'ናይ ስክሪፕትን ፊልምን ስቱድዮ',
      subtitle: 'ብትግርኛ፣ አማርኛ ወይ English ስክሪፕት፣ ናይ ኣክሽን ትርኢት፣ ፊልም፣ ሲሪዝን ድራማን ጽሓፍ።',
      formatLabel: 'ዓይነት ስራሕ',
      languageLabel: 'ቋንቋ',
      genreLabel: 'ዛንታ ዓይነት',
      toneLabel: 'ስምዒት',
      scenesLabel: 'ትርኢታት',
      promptLabel: 'ሓሳብ ታሪኽ ወይ ትርኢት',
      promptPlaceholder: 'ገጸ-ባህርያትካ፣ ቦታን ፍጻመን ግለጽ...',
      creditCost: 'ዋጋ ክሬዲት',
      resultEmpty: 'ዝተዳለወ ስክሪፕትካ፣ ገጸ-ባህርያትን ትርኢታትን ኣብዚ ክረኣዩ እዮም።',
      characters: 'ገጸ-ባህርያት',
      scenes: 'ትርኢታት',
      rawScript: 'ምሉእ ስክሪፕት',
    },
    imageStudio: {
      title: 'AI ስእሊ ስቱድዮ',
      subtitle: 'ሲነማዊ ፖስተራት፣ ፍሬማት፣ ስቶሪቦርድን ምስልታትን ፍጠር።',
      promptLabel: 'ናይ ስእሊ መግለጺ',
      promptPlaceholder: 'ትሕዝቶ፣ ብርሃንን ናይ ካሜራ ኣንግልን ግለጽ...',
      aspectLabel: 'መጠን ገጽ',
      styleLabel: 'ቅዲ ስእሊ',
      creditCost: 'ዋጋ ክሬዲት',
      resultEmpty: 'ዝተፈጥረ ስእሊ ኣብዚ ክረአ እዩ።',
    },
    videoStudio: {
      title: 'AI ቪድዮ ስቱድዮ',
      subtitle: 'ካብ ሓሳብካ ሲነማዊ ቪድዮ ፍጠር።',
      promptLabel: 'ናይ ቪድዮ መግለጺ',
      promptPlaceholder: 'ምንቅስቓስ ካሜራ፣ ፍጻመን ብርሃንን ግለጽ...',
      aspectLabel: 'መጠን ገጽ',
      durationLabel: 'ንውሓት',
      resolutionLabel: 'ጽሬት',
      creditCost: 'ዋጋ ክሬዲት',
      resultEmpty: 'ዝተፈጥረ ቪድዮ ኣብዚ ክረአ እዩ።',
    },
    library: {
      title: 'ውልቃዊ ላይብረሪ',
      subtitle: 'ካብ ዌብን ቴሌግራምን ዝተዓቀቡ ኩሎም ስራሓትካ።',
      searchPlaceholder: 'ብኣርእስቲ ወይ ሓሳብ ድለ...',
      allTypes: 'ኩሉ ዓይነት',
      allLanguages: 'ኩሉ ቋንቋ',
      favoritesOnly: 'ምሩጻት ጥራይ',
      emptyTitle: 'ዝተረኽበ ስራሕ የለን',
      emptyAction: 'ቀዳማይ ስክሪፕት ፍጠር',
      sourceWeb: 'ዌብ ስቱድዮ',
      sourceTelegram: 'ቴሌግራም',
    },
    pricing: {
      title: 'መደባትን ክሬዲትን',
      subtitle: 'ንጸሓፍቲ፣ ዳይሬክተራትን ስቱድዮታትን ዝተዳለወ መደባት።',
      creditPacksTitle: 'ተወሳኺ ክሬዲት',
      creditPacksSubtitle: 'መደብካ ከይቀየርካ ተወሳኺ ክሬዲት ግዛእ።',
      paymentTitle: 'ክፍሊት ምድላው',
      paymentSubtitle: 'ዝመረጽካዮ መገዲ ክፍሊት ምረጽ።',
      perMonth: '/ ወርሒ',
      creditsPerMonth: 'ክሬዲት / ወርሒ',
      currentPlan: 'ዘሎካ መደብ',
      proceedCheckout: 'ናብ ክፍሊት ቀጽል',
    },
    telegram: {
      title: 'ምትእስሳር ቴሌግራም ቦት',
      subtitle: '@JhonyAIWorldBot ኣተኣሳሲርካ ክሬዲትካን ላይብረሪኻን ብሓባር ተጠቐም።',
      step1: 'ኣብ ታሕቲ መራኸቢ ኮድ ፍጠር።',
      step2: 'ኣብ ቴሌግራም @JhonyAIWorldBot ክፈት።',
      step3: 'ነቲ /link ኮድ ልኣኽ።',
      yourCode: 'መራኸቢ ኮድ',
      noCode: 'ኮድ ኣይተፈጥረን',
      expiresIn: 'ኣብ 15 ደቒቕ ይውዳእ',
      commandLabel: 'ናይ ቦት ትእዛዝ',
      commandsTitle: 'ናይ ቦት ትእዛዛት',
    },
    auth: {
      loginTitle: 'ናብ JHONY AI WORLD እቶ',
      registerTitle: 'ሓድሽ ኣካውንት ክፈት',
      subtitle: 'ክሬዲትካ፣ ላይብረሪኻን ቴሌግራም ቦትካን ብሓባር ዓቅብ።',
      nameLabel: 'ምሉእ ስም',
      emailLabel: 'ኢመይል',
      passwordLabel: 'መሕለፊ ቃል',
      switchToRegister: 'ኣካውንት የብልካን? ክፈት',
      switchToLogin: 'ኣካውንት ኣለካ? እቶ',
      orDivider: 'ወይ',
    },
  },
  am: {
    brand: 'JHONY AI WORLD',
    nav: {
      studio: 'ስቱዲዮ',
      library: 'ላይብረሪ',
      pricing: 'ዋጋዎች',
      telegram: 'ቴሌግራም',
      dashboard: 'ዳሽቦርድ',
      images: 'ምስሎች',
      videos: 'ቪዲዮዎች',
      stories: 'ስክሪፕት እና ፊልም',
    },
    actions: {
      signIn: 'ግባ',
      register: 'መለያ ፍጠር',
      signOut: 'ውጣ',
      openStudio: 'ስቱዲዮ ክፈት',
      explorePreview: 'ስቱዲዮ ተመልከት',
      generate: 'ፍጠር',
      generating: 'በመፍጠር ላይ...',
      saveToLibrary: 'ላይብረሪ ውስጥ አስቀምጥ',
      download: 'አውርድ',
      copy: 'ቅዳ',
      copied: 'ተቀድቷል',
      delete: 'ሰርዝ',
      favorite: 'ተወዳጅ',
      choosePlan: 'እቅድ ምረጥ',
      upgrade: 'አሻሽል',
      generateCode: 'የማገናኛ ኮድ ፍጠር',
      close: 'ዝጋ',
      cancel: 'ሰርዝ',
      createAccount: 'መለያ ፍጠር',
      continueGoogle: 'በ Google ቀጥል',
    },
    hero: {
      eyebrow: 'ትግርኛ · አማርኛ · English',
      title: 'ሲኒማ፣ ስክሪፕት እና ታሪኮችን በቋንቋህ ፍጠር',
      subtitle:
        'በ AI ምስሎችን፣ ቪዲዮዎችን፣ ስክሪፕቶችን፣ የአክሽን ትዕይንቶችን፣ ፊልሞችን፣ ተከታታይ ድራማዎችን እና ታሪኮችን ፍጠር — ከዌብ እና @JhonyAIWorldBot ጋር ይገናኛል።',
      primaryCta: 'ስቱዲዮ ክፈት',
      secondaryCta: 'ዋጋዎችን እይ',
      statsCredits: 'መነሻ ክሬዲት',
      statsLanguages: 'ቋንቋዎች',
      statsFormats: 'የስራ አይነቶች',
      statsBot: 'የቴሌግራም ማመሳሰል',
    },
    landing: {
      featuredTitle: 'በተለያዩ የፊልምና ድራማ ቅርጾች',
      featuredSubtitle: 'ከፍተኛ ጥራት ያላቸው ምስሎች፣ የአክሽን ትዕይንቶች እና በብዙ ቋንቋ የተዘጋጁ ስክሪፕቶች።',
      studiosTitle: 'ሁሉም የመፍጠሪያ መሳሪያዎች በአንድ ቦታ',
      studiosSubtitle: 'ከመጀመሪያ ሀሳብ እስከ ሙሉ ፊልም፣ ተከታታይ ድራማ፣ ምስል እና ቪዲዮ።',
      botTitle: 'አንድ መለያ በዌብ እና በቴሌግራም',
      botSubtitle: '@JhonyAIWorldBot ን በአንድ ኮድ አገናኝተህ ክሬዲትህን፣ ላይብረሪህን እና እቅድህን በጋራ ተጠቀም።',
      pricingTitle: 'ለእያንዳንዱ ፈጣሪ ቀላል ዋጋ',
      pricingSubtitle: 'በ 120 ነጻ ክሬዲት ጀምር። በ Stripe፣ Chapa፣ Telebirr ወይም CBE Birr አሻሽል።',
      monthly: 'ወርሃዊ',
      annual: 'አመታዊ',
      saveUpTo: 'እስከ 23% ይቆጥቡ',
      footerTagline: 'በብዙ ቋንቋ የሚሰራ የ AI ሲኒማ ስቱዲዮ ከ @JhonyAIWorldBot ጋር።',
    },
    dashboard: {
      welcome: 'እንኳን ደህና መጡ',
      previewBanner: 'ቅድመ-እይታ — ክሬዲት እና ላይብረሪን Firebase ላይ ለማስቀመጥ ይግቡ።',
      creditsAvailable: 'ያለ ክሬዲት',
      activePlan: 'አሁን ያለ እቅድ',
      savedCreations: 'የላይብረሪ ስራዎች',
      telegramStatus: 'ቴሌግራም ቦት',
      linked: 'ተገናኝቷል',
      notLinked: 'አልተገናኘም',
      quickCreate: 'አዲስ ስራ ጀምር',
      recentLibrary: 'የቅርብ ጊዜ ስራዎች',
      viewAll: 'ላይብረሪ ክፈት',
    },
    storyStudio: {
      title: 'የስክሪፕት እና ፊልም ስቱዲዮ',
      subtitle: 'በትግርኛ፣ አማርኛ ወይም English ስክሪፕት፣ የአክሽን ትዕይንት፣ ፊልም፣ ሲሪዝ እና ድራማ ጻፍ።',
      formatLabel: 'የስራ አይነት',
      languageLabel: 'ቋንቋ',
      genreLabel: 'ዘውግ',
      toneLabel: 'ስሜት',
      scenesLabel: 'ትዕይንቶች',
      promptLabel: 'የታሪክ ወይም ትዕይንት ሀሳብ',
      promptPlaceholder: 'ገጸ-ባህሪያትን፣ ቦታውን እና ድርጊቱን ግለጽ...',
      creditCost: 'የክሬዲት ዋጋ',
      resultEmpty: 'የተዘጋጀው ስክሪፕት፣ ገጸ-ባህሪያት እና ትዕይንቶች እዚህ ይታያሉ።',
      characters: 'ገጸ-ባህሪያት',
      scenes: 'ትዕይንቶች',
      rawScript: 'ሙሉ ስክሪፕት',
    },
    imageStudio: {
      title: 'AI ምስል ስቱዲዮ',
      subtitle: 'ሲኒማዊ ፖስተሮች፣ ፍሬሞች እና ስቶሪቦርዶችን ፍጠር።',
      promptLabel: 'የምስል መግለጫ',
      promptPlaceholder: 'ርዕሰ ጉዳዩን፣ ብርሃኑን እና የካሜራ አንግልን ግለጽ...',
      aspectLabel: 'መጠን',
      styleLabel: 'ቅጥ',
      creditCost: 'የክሬዲት ዋጋ',
      resultEmpty: 'የተፈጠረው ምስል እዚህ ይታያል።',
    },
    videoStudio: {
      title: 'AI ቪዲዮ ስቱዲዮ',
      subtitle: 'ከጽሁፍ ሀሳብህ ሲኒማዊ ቪዲዮ ፍጠር።',
      promptLabel: 'የቪዲዮ መግለጫ',
      promptPlaceholder: 'የካሜራ እንቅስቃሴን፣ ድርጊትን እና ብርሃንን ግለጽ...',
      aspectLabel: 'መጠን',
      durationLabel: 'ርዝመት',
      resolutionLabel: 'ጥራት',
      creditCost: 'የክሬዲት ዋጋ',
      resultEmpty: 'የተፈጠረው ቪዲዮ እዚህ ይታያል።',
    },
    library: {
      title: 'የግል ላይብረሪ',
      subtitle: 'ከዌብ እና ቴሌግራም የተቀመጡ ሁሉም ስራዎች።',
      searchPlaceholder: 'በርዕስ ወይም ሀሳብ ፈልግ...',
      allTypes: 'ሁሉም አይነቶች',
      allLanguages: 'ሁሉም ቋንቋዎች',
      favoritesOnly: 'ተወዳጆች ብቻ',
      emptyTitle: 'ምንም ስራ አልተገኘም',
      emptyAction: 'የመጀመሪያ ስክሪፕት ፍጠር',
      sourceWeb: 'ዌብ ስቱዲዮ',
      sourceTelegram: 'ቴሌግራም',
    },
    pricing: {
      title: 'እቅዶች እና ክሬዲት',
      subtitle: 'ለጸሀፊዎች፣ ዳይሬክተሮች እና ስቱዲዮዎች የተዘጋጁ እቅዶች።',
      creditPacksTitle: 'ተጨማሪ ክሬዲት ጥቅሎች',
      creditPacksSubtitle: 'ወርሃዊ እቅድህን ሳትቀይር ተጨማሪ ክሬዲት ግዛ።',
      paymentTitle: 'ክፍያ ማዘጋጀት',
      paymentSubtitle: 'የምትፈልገውን የክፍያ መንገድ ምረጥ።',
      perMonth: '/ ወር',
      creditsPerMonth: 'ክሬዲት / ወር',
      currentPlan: 'አሁን ያለ እቅድ',
      proceedCheckout: 'ወደ ክፍያ ቀጥል',
    },
    telegram: {
      title: 'የቴሌግራም ቦት ማገናኛ',
      subtitle: '@JhonyAIWorldBot ን አገናኝተህ ክሬዲትህን እና ላይብረሪህን በጋራ ተጠቀም።',
      step1: 'ከታች የማገናኛ ኮድ ፍጠር።',
      step2: 'ቴሌግራም ላይ @JhonyAIWorldBot ክፈት።',
      step3: '/link ትዕዛዝን ከኮዱ ጋር ላክ።',
      yourCode: 'የማገናኛ ኮድ',
      noCode: 'ኮድ አልተፈጠረም',
      expiresIn: 'በ 15 ደቂቃ ያበቃል',
      commandLabel: 'የቦት ትዕዛዝ',
      commandsTitle: 'የጋራ የቦት ትዕዛዞች',
    },
    auth: {
      loginTitle: 'ወደ JHONY AI WORLD ግባ',
      registerTitle: 'አዲስ መለያ ፍጠር',
      subtitle: 'ክሬዲትህን፣ ላይብረሪህን እና የቴሌግራም ቦትህን አመሳስል።',
      nameLabel: 'ሙሉ ስም',
      emailLabel: 'ኢሜይል',
      passwordLabel: 'የይለፍ ቃል',
      switchToRegister: 'መለያ የለህም? ፍጠር',
      switchToLogin: 'መለያ አለህ? ግባ',
      orDivider: 'ወይም',
    },
  },
};

export function getCopy(lang: SupportedLanguage): Translations {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.en;
}
