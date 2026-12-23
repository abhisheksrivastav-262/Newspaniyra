import { Article, Author, CategoryType, EpaperEdition, FactCheckItem, LiveUpdate, MarketIndex, PhotoGallery, VideoItem, WeatherData, WebStory } from '../types';

export const mockAuthors: Author[] = [
  {
    id: 'auth-1',
    name: 'Vikramaditya Sharma',
    role: 'Chief Political Correspondent',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    bio: 'Covering Indian parliament, foreign diplomacy, and central government affairs for over 18 years.',
    twitter: '@vsharma_journal',
    email: 'vikram.s@indianrecord.com',
    location: 'New Delhi',
    articleCount: 142
  },
  {
    id: 'auth-2',
    name: 'Ananya Deshmukh',
    role: 'Senior Markets & Economy Editor',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    bio: 'Specializes in Reserve Bank policy, macroeconomic indicators, corporate earnings, and stock markets.',
    twitter: '@ananya_markets',
    email: 'ananya.d@indianrecord.com',
    location: 'Mumbai',
    articleCount: 98
  },
  {
    id: 'auth-3',
    name: 'Rohan Mehta',
    role: 'Tech & AI Lead Reporter',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    bio: 'Focuses on Indian tech startups, semiconductor policy, generative AI adoption, and cybersecurity.',
    twitter: '@rohantech_in',
    email: 'rohan.m@indianrecord.com',
    location: 'Bengaluru',
    articleCount: 115
  },
  {
    id: 'auth-4',
    name: 'Priya Sundaram',
    role: 'Cricket & Sports Bureau Chief',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    bio: 'Former national level athlete covering Indian cricket team tours, IPL, and Olympic sports.',
    twitter: '@priyasport_in',
    email: 'priya.s@indianrecord.com',
    location: 'Chennai',
    articleCount: 160
  },
  {
    id: 'auth-5',
    name: 'Karan Malhotra',
    role: 'Entertainment & Culture Critic',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    bio: 'Covers Hindi cinema, OTT releases, international film festivals, and pop culture trends.',
    twitter: '@karan_cinema',
    email: 'karan.m@indianrecord.com',
    location: 'Mumbai',
    articleCount: 88
  },
  {
    id: 'auth-6',
    name: 'Sunita Roy',
    role: 'World & Strategic Affairs Editor',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    bio: 'Specialist in Indo-Pacific geopolitics, global trade corridors, and UN summit analysis.',
    twitter: '@sunita_global',
    email: 'sunita.r@indianrecord.com',
    location: 'New Delhi',
    articleCount: 74
  },
  {
    id: 'auth-7',
    name: 'Dr. Harshvardhan Patel',
    role: 'Public Health & Science Analyst',
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80',
    bio: 'Epidemiologist and science writer focusing on healthcare infrastructure and space research.',
    twitter: '@harsh_science',
    email: 'harsh.p@indianrecord.com',
    location: 'Ahmedabad',
    articleCount: 62
  },
  {
    id: 'auth-8',
    name: 'Meera Iyer',
    role: 'Opinion & Editorial Page Director',
    avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=300&q=80',
    bio: 'Distinguished columnist writing on constitutional law, civil discourse, and societal evolution.',
    twitter: '@meera_columns',
    email: 'meera.i@indianrecord.com',
    location: 'New Delhi',
    articleCount: 110
  }
];

export const mockMarketIndices: MarketIndex[] = [
  { symbol: 'NIFTY50', name: 'NIFTY 50', value: 24852.40, change: 168.15, percentChange: 0.68, isPositive: true, high: 24890.10, low: 24710.00 },
  { symbol: 'SENSEX', name: 'BSE SENSEX', value: 81420.75, change: 502.30, percentChange: 0.62, isPositive: true, high: 81550.00, low: 80980.50 },
  { symbol: 'BANKNIFTY', name: 'BANK NIFTY', value: 51240.10, change: 230.80, percentChange: 0.45, isPositive: true, high: 51380.00, low: 51010.00 },
  { symbol: 'USDINR', name: 'USD / INR', value: 83.92, change: -0.04, percentChange: -0.05, isPositive: false, high: 83.98, low: 83.88 },
  { symbol: 'GOLD', name: 'GOLD (10g 24k)', value: 72450.00, change: 240.00, percentChange: 0.33, isPositive: true, high: 72600.00, low: 72200.00 }
];

export const mockWeatherData: WeatherData[] = [
  { city: 'New Delhi', temp: 28, condition: 'Partly Cloudy', high: 32, low: 24, humidity: 65, icon: 'cloud-sun' },
  { city: 'Mumbai', temp: 31, condition: 'Humid & Clear', high: 33, low: 27, humidity: 78, icon: 'sun' },
  { city: 'Bengaluru', temp: 24, condition: 'Pleasant Breeze', high: 27, low: 19, humidity: 58, icon: 'wind' },
  { city: 'Ahmedabad', temp: 32, condition: 'Sunny', high: 36, low: 26, humidity: 52, icon: 'sun' },
  { city: 'Kolkata', temp: 29, condition: 'Light Rain', high: 31, low: 25, humidity: 82, icon: 'cloud-rain' },
  { city: 'Chennai', temp: 30, condition: 'Scattered Clouds', high: 34, low: 26, humidity: 74, icon: 'cloud' }
];

const newsPaniyaraDesk: Author = {
  id: 'news-paniyara-desk',
  name: 'न्यूज़ पनियरा डेस्क',
  role: 'समाचार डेस्क',
  avatar: '/assets/news-paniyara-logo.webp',
  bio: 'स्रोतों से मिली जानकारी के आधार पर तैयार समाचार।',
  location: 'भारत',
};

export const mockArticles: Article[] = [
  {
    id: 'news-20261220-bangladesh-clashes',
    slug: 'bangladesh-clashes-five-dead-december-20-2026',
    title: 'बांग्लादेश में झड़पों में सात लोगों की मौत, 61 घायल',
    hindiTitle: 'बांग्लादेश में झड़पों में सात लोगों की मौत, 61 घायल',
    subheadline: 'एसोसिएटेड प्रेस के मुताबिक गোপालগঞ্জ और मदारीपुर जिलों में हुई झड़पों में 60 से अधिक लोग घायल हुए।',
    category: 'World',
    subcategory: 'South Asia',
    state: 'Bangladesh',
    city: 'Gopalganj',
    author: newsPaniyaraDesk,
    publishedAt: '2026-12-20T08:20:00Z',
    readTimeMinutes: 3,
    heroImage: '',
    imageCaption: '',
    isBreaking: true,
    isLeadHero: true,
    isTrending: false,
    tags: ['बांग्लादेश', 'दक्षिण एशिया', 'शेख हसीना'],
    viewsCount: 0,
    commentsCount: 0,
    sharesCount: 0,
    sourceName: 'Associated Press (AP)',
    sourceUrl: 'https://apnews.com/article/db8cfa6577cbd3b181e208b493a5ccf2',
    content: [
      'एसोसिएटेड प्रेस (AP) की 20 दिसंबर की रिपोर्ट के अनुसार, बांग्लादेश के गोपालগঞ্জ और मदारीपुर जिलों में पूर्व प्रधानमंत्री शेख हसीना के समर्थकों और सुरक्षा बलों के बीच झड़प हुई। रिपोर्ट में कम से कम सात लोगों की मौत और 61 लोगों के घायल होने की जानकारी दी गई है।',
      'रिपोर्ट के मुताबिक प्रदर्शनकारियों ने सड़कों को अवरुद्ध किया था। यह तनाव शेख हसीना की संभावित वापसी की चर्चा के बीच सामने आया। AP ने स्थानीय अखबार प्रथम आलो की रिपोर्ट के आधार पर घायलों और मृतकों की संख्या बताई है।',
      'यह विवरण AP की प्रकाशित रिपोर्ट का संक्षिप्त हिंदी सार है। घटनाक्रम बदल सकता है; नए आधिकारिक अपडेट मिलने पर जानकारी जाँची जानी चाहिए।',
    ],
  },
  {
    id: 'news-20261220-up-newborn-care',
    slug: 'varanasi-cholapur-kangaroo-mother-care-december-20-2026',
    title: 'वाराणसी के चोलापुर में नवजात की देखभाल में पिता बने सहारा',
    hindiTitle: 'वाराणसी के चोलापुर में नवजात की देखभाल में पिता बने सहारा',
    subheadline: 'अमर उजाला की रिपोर्ट के अनुसार, कम वजन से जन्मी बच्ची को स्वास्थ्य टीम के सहयोग से कंगारू मदर केयर दी गई और उसकी हालत में सुधार हुआ।',
    category: 'City News',
    subcategory: 'स्वास्थ्य',
    state: 'उत्तर प्रदेश',
    city: 'वाराणसी',
    author: newsPaniyaraDesk,
    publishedAt: '2026-12-20T06:26:00Z',
    readTimeMinutes: 3,
    heroImage: '',
    imageCaption: '',
    tags: ['उत्तर प्रदेश', 'वाराणसी', 'स्वास्थ्य', 'नवजात देखभाल'],
    viewsCount: 0,
    commentsCount: 0,
    sharesCount: 0,
    sourceName: 'अमर उजाला लाइव',
    sourceUrl: 'https://www.amarujala.com/live/uttar-pradesh/up-latest-and-breaking-news-today-in-hindi-live-up-ke-taaja-samachar-2026-12-20',
    content: [
      'अमर उजाला लाइव की 20 दिसंबर की रिपोर्ट के अनुसार, वाराणसी के चोलापुर में कम वजन से जन्मी बच्ची की देखभाल में उसके पिता ने कंगारू मदर केयर अपनाई। रिपोर्ट में कहा गया है कि मां बच्ची की देखभाल करने में असमर्थ थीं।',
      'स्वास्थ्यकर्मियों के प्रशिक्षण और सहयोग से बच्ची की स्थिति में सुधार हुआ। रिपोर्ट के मुताबिक, इस प्रयास को मेडिकल जर्नल द लैंसेट के 19 दिसंबर के विशेष अंक के कवर पर भी जगह मिली।',
      'यह समाचार अमर उजाला लाइव की प्रकाशित जानकारी का संक्षिप्त सार है।',
    ],
  },
  {
    id: 'news-20261220-magh-mela',
    slug: 'prayagraj-magh-mela-preparations-december-20-2026',
    title: 'प्रयागराज माघ मेले की तैयारियां तेज, खाक चौक में भूमि आवंटन शुरू',
    hindiTitle: 'प्रयागराज माघ मेले की तैयारियां तेज, खाक चौक में भूमि आवंटन शुरू',
    subheadline: 'अमर उजाला की 20 दिसंबर की लाइव रिपोर्ट के अनुसार खाक चौक में शिविरों के लिए भूमि आवंटन और पूजन शुरू हुआ; जलस्तर से निर्माण कार्य प्रभावित हैं।',
    category: 'City News',
    subcategory: 'उत्तर प्रदेश',
    state: 'उत्तर प्रदेश',
    city: 'प्रयागराज',
    author: newsPaniyaraDesk,
    publishedAt: '2026-12-20T08:29:00Z',
    readTimeMinutes: 2,
    heroImage: '',
    imageCaption: '',
    tags: ['उत्तर प्रदेश', 'प्रयागराज', 'माघ मेला'],
    viewsCount: 0,
    commentsCount: 0,
    sharesCount: 0,
    sourceName: 'अमर उजाला लाइव',
    sourceUrl: 'https://www.amarujala.com/uttar-pradesh/allahabad/magh-mela-2027-khak-chowk-land-allotment-ghat-construction-2026-12-20',
    content: [
      'अमर उजाला की 20 दिसंबर की लाइव रिपोर्ट के अनुसार प्रयागराज के खाक चौक में माघ मेले के लिए वैरागी संतों के शिविरों की भूमि आवंटन प्रक्रिया और पूजन शुरू हो गया है।',
      'रिपोर्ट में बताया गया कि गंगा के जलस्तर में उतार-चढ़ाव से घाट, सड़क और पीपा पुलों के निर्माण की गति प्रभावित हुई है।',
      'यह समाचार अमर उजाला लाइव की प्रकाशित जानकारी का संक्षिप्त सार है।',
    ],
  },
  {
    id: 'news-20261220-kanpur-centre-death',
    slug: 'kanpur-deaddiction-centre-death-investigation-december-20-2026',
    title: 'कानपुर नशामुक्ति केंद्र में भर्ती युवक की मौत, पुलिस जांच कर रही',
    hindiTitle: 'कानपुर नशामुक्ति केंद्र में भर्ती युवक की मौत, पुलिस जांच कर रही',
    subheadline: 'अमर उजाला की रिपोर्ट में परिजनों के आरोप और पुलिस जांच का जिक्र है; मौत के कारण की पुष्टि जांच के बाद होगी।',
    category: 'City News',
    subcategory: 'अपराध',
    state: 'उत्तर प्रदेश',
    city: 'कानपुर',
    author: newsPaniyaraDesk,
    publishedAt: '2026-12-20T08:28:00Z',
    readTimeMinutes: 2,
    heroImage: '',
    imageCaption: '',
    tags: ['उत्तर प्रदेश', 'कानपुर', 'पुलिस जांच'],
    viewsCount: 0,
    commentsCount: 0,
    sharesCount: 0,
    sourceName: 'अमर उजाला लाइव',
    sourceUrl: 'https://www.amarujala.com/uttar-pradesh/kanpur/crime/kanpur-man-sent-to-de-addiction-centre-to-quit-alcohol-dies-under-suspicious-circumstances-four-days-later-2026-12-20',
    content: [
      'अमर उजाला की 20 दिसंबर की रिपोर्ट के अनुसार, कानपुर के चकेरी क्षेत्र के एक नशामुक्ति केंद्र में भर्ती युवक की चार दिन बाद संदिग्ध परिस्थितियों में मौत हो गई।',
      'परिजनों ने शरीर पर चोट के निशान होने और केंद्र प्रबंधन की लापरवाही का आरोप लगाया है। ये आरोप हैं; पुलिस मामले की जांच कर रही है और मौत के कारण की पुष्टि जांच के बाद होगी।',
      'यह समाचार अमर उजाला लाइव की प्रकाशित जानकारी का संक्षिप्त सार है।',
    ],
  },
];

export const mockLiveUpdates: LiveUpdate[] = [
  {
    id: 'live-20261220-bangladesh',
    timestamp: '20 Dec 2026',
    timeAgo: 'आज',
    title: 'बांग्लादेश में झड़पों में सात लोगों की मौत, 61 घायल',
    body: 'AP की रिपोर्ट के अनुसार गोपालগঞ্জ और मदारीपुर में सुरक्षा बलों और शेख हसीना समर्थकों के बीच हुई झड़पों में सात लोगों की मौत हुई और 61 लोग घायल हुए।',
    isKeyDevelopment: true,
    authorName: 'न्यूज़ पनियरा डेस्क',
    category: 'World',
  },
  {
    id: 'live-20261220-up',
    timestamp: '11:56 AM IST',
    timeAgo: 'आज',
    title: 'चोलापुर में कम वजन की नवजात बच्ची को कंगारू मदर केयर से मदद',
    body: 'अमर उजाला लाइव की रिपोर्ट में स्वास्थ्य टीम के सहयोग से बच्ची की देखभाल और हालत में सुधार की जानकारी दी गई है।',
    isKeyDevelopment: false,
    authorName: 'न्यूज़ पनियरा डेस्क',
    category: 'City News',
  },
  {
    id: 'live-20261220-magh-mela',
    timestamp: '1:59 PM IST',
    timeAgo: 'आज',
    title: 'प्रयागराज माघ मेले के लिए खाक चौक में भूमि आवंटन शुरू',
    body: 'अमर उजाला के अनुसार खाक चौक में शिविरों के लिए आवंटन और पूजन शुरू हुआ।',
    isKeyDevelopment: false,
    authorName: 'न्यूज़ पनियरा डेस्क',
    category: 'City News',
  },
  {
    id: 'live-20261220-kanpur',
    timestamp: '1:58 PM IST',
    timeAgo: 'आज',
    title: 'कानपुर के नशामुक्ति केंद्र में भर्ती युवक की मौत, जांच जारी',
    body: 'अमर उजाला की रिपोर्ट में परिजनों के आरोप और पुलिस जांच की जानकारी दी गई है।',
    isKeyDevelopment: false,
    authorName: 'न्यूज़ पनियरा डेस्क',
    category: 'City News',
  },
];

export const mockVideoItems: VideoItem[] = [
  {
    id: 'vid-1',
    title: '[DEMO VIDEO] Inside India’s Next-Gen Semiconductor Fabrication Plant in Dholera',
    description: 'An exclusive walkthrough of the cleanroom infrastructure and silicon wafer fabrication machinery.',
    duration: '08:42',
    thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    category: 'Technology',
    publishedAt: '2 hours ago',
    authorName: 'Rohan Mehta',
    views: '124K'
  },
  {
    id: 'vid-2',
    title: '[DEMO VIDEO] Market Analysis: Why Banking Stocks are Leading the Financial Rally',
    description: 'Ananya Deshmukh breaks down Q1 corporate earnings, net interest margins, and NPAs.',
    duration: '05:15',
    thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    category: 'Business',
    publishedAt: '4 hours ago',
    authorName: 'Ananya Deshmukh',
    views: '88K'
  },
  {
    id: 'vid-3',
    title: '[DEMO VIDEO] Match Highlights: Day 5 Thriller at Narendra Modi Stadium',
    description: 'Watch all the key wickets and top batting shots from India’s series-deciding test victory.',
    duration: '11:20',
    thumbnail: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    category: 'Cricket',
    publishedAt: '1 hour ago',
    authorName: 'Priya Sundaram',
    views: '310K'
  }
];

export const mockPhotoGalleries: PhotoGallery[] = [
  {
    id: 'photo-1',
    title: '[DEMO GALLERY] In Pictures: Independence Celebrations & Illuminated Landmarks Across India',
    description: 'A stunning visual tour of historical monuments, civic buildings, and coastal promenades lit up in tri-color lights.',
    category: 'India',
    coverImage: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=1000&q=80',
    publishedAt: 'Yesterday',
    photographer: 'Editorial Photo Desk',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=1200&q=80',
        caption: 'The iconic Red Fort adorned in ceremonial decorations in New Delhi.',
        credit: 'The Indian Record / Photo Desk'
      },
      {
        url: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80',
        caption: 'Gateway of India reflecting brilliant sea lights along Mumbai harbor.',
        credit: 'The Indian Record / Photo Desk'
      },
      {
        url: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
        caption: 'Victoria Memorial illuminated under clear evening skies in Kolkata.',
        credit: 'The Indian Record / Photo Desk'
      }
    ]
  }
];

export const mockWebStories: WebStory[] = [
  {
    id: 'ws-1',
    title: 'Top 5 Vande Bharat Scenic Routes You Must Travel in 2026',
    category: 'Travel',
    coverImage: 'https://images.unsplash.com/photo-1515165562839-538804960ab4?auto=format&fit=crop&w=800&q=80',
    publishedAt: '3 hours ago',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1515165562839-538804960ab4?auto=format&fit=crop&w=800&q=80',
        headline: 'Mumbai to Goa Vande Bharat Express',
        caption: 'Passes through 92 tunnels and magnificent Konkan viaducts with breathtaking mountain views.'
      },
      {
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
        headline: 'Kalka to Shimla Heritage Rail',
        caption: 'Experience snow-capped Himalayan peaks and pine forests from glass-domed vistadome coaches.'
      }
    ]
  },
  {
    id: 'ws-2',
    title: '5 Indian AI Startups Making Waves Globally',
    category: 'Technology',
    coverImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    publishedAt: '5 hours ago',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
        headline: 'Indic Language Generative Voice Models',
        caption: 'Transforming rural healthcare access with instant dialect translation.'
      }
    ]
  }
];

export const mockFactChecks: FactCheckItem[] = [
  {
    id: 'fc-1',
    claim: 'Viral post claims that 2,000 rupee notes are being re-issued with microchips.',
    claimedBy: 'Social Media Forward',
    verdict: 'FALSE',
    explanation: 'The Reserve Bank of India has issued no such notification. Reverse image search shows digital mockups created by satirical accounts.',
    publishedAt: '2026-08-09',
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80',
    articleId: 'art-10'
  }
];

export const mockEpapers: EpaperEdition[] = [
  {
    id: 'ep-delhi-2026-08-10',
    date: '10 August 2026',
    editionName: 'New Delhi National Edition',
    totalPages: 16,
    pages: [
      { pageNumber: 1, title: 'Front Page - Digital Highway Roadmap', thumbnail: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80' },
      { pageNumber: 2, title: 'National Affairs & Parliament', thumbnail: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=600&q=80' },
      { pageNumber: 3, title: 'Economy & RBI Monetary Review', thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80' },
      { pageNumber: 4, title: 'Opinion & Editorial Columns', thumbnail: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80' },
      { pageNumber: 5, title: 'Sports & Ahmedabad Test Match', thumbnail: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=600&q=80' }
    ]
  }
];
