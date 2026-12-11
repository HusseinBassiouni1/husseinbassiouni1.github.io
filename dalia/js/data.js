/* All site content lives here. Text comes from Dalia's PDF portfolio. */
window.SITE = {
  name: "Dalia Mohamed",
  role: "Content Creator & Copywriter",
  email: "dalia.mohamedca1@gmail.com",
  phone: "+20 109 042 8575",
  whatsapp: "https://wa.me/201090428575",
  location: "Mansoura, Egypt",

  stats: [
    { n: 15, suffix: "+", label: "brands written for" },
    { n: 1.5, suffix: "M+", decimals: 1, label: "views on one campaign" },
    { n: 65.4, suffix: "K", decimals: 1, label: "content interactions" },
    { n: 2, suffix: "+", label: "years creating content" }
  ],

  brands: [
    { name: "Final", src: "img/logos2/01.webp" },
    { name: "Musawir", src: "img/logos/06.webp" },
    { name: "7Box", src: "img/sevenbox/01.webp" },
    { name: "Sushiway", src: "img/logos2/02.webp", wide: true },
    { name: "Hamza Karam Dental Clinic", src: "img/logos/02.webp" },
    { name: "KBS Korean Beauty", src: "img/logos/05.webp" },
    { name: "Shayeen", src: "img/logos/08.webp" },
    { name: "The Rock Home", src: "img/logos/07.webp" },
    { name: "GaragePlus", src: "img/logos/09.webp" },
    { name: "Hittin Tours & Travel", src: "img/logos/10.webp" },
    { name: "Techen", src: "img/logos/11.webp" },
    { name: "Eya Clean", src: "img/logos/12.webp", wide: true },
    { name: "Business Building", src: "img/logos/03.webp" }
  ],

  /* Copy samples: her own Arabic lines, with an English gloss */
  words: [
    { ar: "اشرب قهوتك وخلّ الباقي علينا", en: "Drink your coffee. Leave the rest to us.", brand: "Rental", img: "img/rental/06.webp" },
    { ar: "الحلم صار أقرب", en: "The dream just got closer.", brand: "Musawir", img: "img/musawir/02.webp" },
    { ar: "كومبو متكامل بسعرررر رهيييب", en: "A full combo, at a crazyyy price.", brand: "Sushiway", img: "img/sushiway/03.webp" },
    { ar: "مناسبتك بكرا؟ جهّزها اليوم مع رينتال", en: "Your event is tomorrow? Get it ready today.", brand: "Rental", img: "img/rental/02.webp" },
    { ar: "كل صورة عظيمة… وراها بداية بسيطة", en: "Every great photo started somewhere simple.", brand: "Musawir", img: "img/musawir/05.webp" },
    { ar: "خلّها على Yalla Plus", en: "Leave it to Yalla Plus.", brand: "Yalla Plus", img: "img/yallaplus/06.webp" },
    { ar: "الفن في اليوم الوطني له طعم ثاني", en: "Art on National Day hits different.", brand: "Final", img: "img/final/06.webp" },
    { ar: "رمضان بعدستك مع فاينل", en: "Ramadan, through your lens.", brand: "Final", img: "img/ramadan/01.webp" }
  ],

  reels: [
    { src: "img/drmai/04.webp", title: "Fitness & nutrition", client: "Dr. Mai Abdel Salam", url: "https://vt.tiktok.com/ZSpt7SLjn/", platform: "TikTok" },
    { src: "img/organic/02.webp", title: "Interior design, organic", client: "Etqan", url: "https://vt.tiktok.com/ZSpt7T5Xe/", platform: "TikTok" },
    { src: "img/scripts/01.webp", title: "SEO script", client: "Software company", url: "https://vt.tiktok.com/ZSp9815bV/", platform: "TikTok" },
    { src: "img/drmai/06.webp", title: "Fitness & nutrition", client: "Dr. Mai Abdel Salam", url: "https://vt.tiktok.com/ZSpt76VD4/", platform: "TikTok" },
    { src: "img/scripts/02.webp", title: "Interior design script", client: "Interior studio", url: "https://vt.tiktok.com/ZSp97gM79/", platform: "TikTok" },
    { src: "img/scripts/03.webp", title: "Software company script", client: "Business Building", url: "https://www.linkedin.com/posts/business-building_its-not-just-about-building-its-about-activity-7384547887650865152-ci2u", platform: "LinkedIn" },
    { src: "img/final/07.webp", title: "Reel concept & script", client: "Final", url: "https://www.instagram.com/reel/DNcyJyUJFhB/", platform: "Instagram" },
    { src: "img/final/08.webp", title: "Reel concept & script", client: "Final", url: "https://www.instagram.com/reel/DNnXhfmplXd/", platform: "Instagram" },
    { src: "img/final/09.webp", title: "Reel concept & script", client: "Final", url: "https://www.instagram.com/reel/DM7qF2dsQk_/", platform: "Instagram" }
  ],

  skills: [
    { icon: "pen", title: "Copywriting", text: "Persuasive copy that gets people to act: posts, ads, landing pages, Google Ads and websites." },
    { icon: "map", title: "Content strategy", text: "Plans that serve a goal, not just a calendar. Big idea, pillars, tone of voice." },
    { icon: "film", title: "Reels & scripts", text: "Hooks and short scripts written for the first three seconds." },
    { icon: "grid", title: "Social content", text: "Monthly plans, captions, stories and visual direction for each post." },
    { icon: "spark", title: "Creative thinking", text: "Fresh campaign ideas, like turning a rental brand into a Ramadan photo contest." },
    { icon: "chart", title: "Performance", text: "Reading the numbers every month and changing what doesn't work." }
  ],

  process: [
    { k: "01", t: "Research", d: "The brand, the audience, the market." },
    { k: "02", t: "Big idea", d: "One clear angle everything hangs on." },
    { k: "03", t: "Plan", d: "Pillars, calendar, formats." },
    { k: "04", t: "Write & create", d: "Copy, scripts, visual direction." },
    { k: "05", t: "Measure", d: "Read the results, then sharpen." }
  ]
};

/* Case studies. `facts` are short; `blocks` are the write-up, kept short. */
window.PROJECTS = [
  {
    slug: "rental",
    client: "Rental",
    title: "A platform people rent from, and earn on",
    sector: "Marketplace",
    market: "Saudi Arabia",
    period: "Aug 3–31",
    role: "Content strategy · Copy · Visual direction",
    cover: "img/rental/06.webp",
    accent: "#5f6b45",
    short: "A month of strategy and content for a Saudi rental platform: furniture, fashion, electronics and more.",
    blocks: [
      { label: "The brand", text: "Rental is a Saudi platform for renting almost anything, from furniture to electronics. People can also list their own products and earn extra income." },
      { label: "Big idea", text: "Position Rental as the platform that connects merchants with customers, and makes renting and booking simple." },
      { label: "Content direction", text: "Merchant acquisition · Revenue opportunities · Customer convenience · Education & tips · Booking conversion · Platform awareness." },
      { label: "Approach", text: "Storytelling plus conversion-focused copy: show the value, bring merchants in, and push customers to book." }
    ],
    gallery: [
      { src: "img/rental/06.webp" }, { src: "img/rental/02.webp" }, { src: "img/rental/04.webp" },
      { src: "img/rental/03.webp" }, { src: "img/rental/05.webp" }, { src: "img/rental/01.webp" },
      { label: "Concept & visual direction", src: "img/rental/07.webp" }, { src: "img/rental/08.webp" }, { src: "img/rental/09.webp" }
    ],
    links: [{ label: "See the page on Instagram", url: "https://www.instagram.com/rentall.sa" }]
  },
  {
    slug: "final",
    client: "Final",
    title: "The trusted place to rent a camera",
    sector: "Photography equipment rental",
    market: "Saudi Arabia",
    period: "Ongoing",
    role: "Content plan · Copy · Reel scripts",
    cover: "img/final/04.webp",
    accent: "#a0632b",
    short: "Offers, product showcases, National Day and reels for a photography rental brand.",
    blocks: [
      { label: "Big idea", text: "Promote Final's discount offer while positioning the brand as a trusted destination for photography equipment rentals." },
      { label: "Content direction", text: "Promotional & sales content · Product showcase · Social proof · Reels & interactive content · Occasion-based content." },
      { label: "Copy direction", text: "Friendly and professional. Show how Final helps people find the right gear, build trust, and keep the offer front and centre." },
      { label: "Saudi National Day", text: "A plan that mixed sales content with the nation's heritage and identity: promotional, educational and celebratory posts in one voice." }
    ],
    gallery: [
      { src: "img/final/01.webp" }, { src: "img/final/02.webp" }, { src: "img/final/03.webp" },
      { label: "Saudi National Day", src: "img/final/04.webp" }, { src: "img/final/05.webp" }, { src: "img/final/06.webp" },
      { label: "Reel concept & scriptwriting", src: "img/final/07.webp", url: "https://www.instagram.com/reel/DNcyJyUJFhB/" },
      { src: "img/final/08.webp", url: "https://www.instagram.com/reel/DNnXhfmplXd/" },
      { src: "img/final/09.webp", url: "https://www.instagram.com/reel/DM7qF2dsQk_/" }
    ],
    links: []
  },
  {
    slug: "ramadan",
    client: "Final",
    title: "Ramadan, through your lens",
    sector: "Campaign concept",
    market: "Saudi Arabia",
    period: "Ramadan",
    role: "Campaign idea · Copy",
    cover: "img/ramadan/01.webp",
    accent: "#8a4b22",
    short: "A rental brand became a photography contest, and the hashtag passed 100 posts.",
    results: [{ n: "100+", label: "posts on the hashtag" }, { n: "New", label: "audience reached" }],
    blocks: [
      { label: "The idea", text: "A Ramadan contest inviting people to capture and share moments that reflect the spirit of Ramadan, in photos or short videos." },
      { label: "Why it works", text: "Final rents cameras. Instead of selling them, the campaign gave photographers a reason to use them, and to tag the brand." },
      { label: "Results", text: "A clear rise in engagement and participation, driven by strong content. It attracted a new audience, showing the power of the idea and its motivational message." }
    ],
    gallery: [
      { src: "img/ramadan/01.webp" }, { src: "img/ramadan2/04.webp" },
      { label: "Creative execution", src: "img/ramadan2/01.webp", wide: true }, { src: "img/ramadan2/02.webp" }, { src: "img/ramadan2/03.webp" },
      { src: "img/ramadan2/05.webp", wide: true }
    ],
    links: []
  },
  {
    slug: "musawir",
    client: "Musawir",
    title: "Turning passion into a career",
    sector: "Platform for photographers",
    market: "Saudi Arabia",
    period: "Content plan",
    role: "Strategy · Copy",
    cover: "img/musawir/02.webp",
    accent: "#222222",
    short: "An emotional angle for a platform that connects photographers with clients.",
    blocks: [
      { label: "Insight", text: "Photographers want to turn their passion into a real career, build a presence, and attract clients who value their work." },
      { label: "Big idea", text: "Musawir as a partner in every photographer's journey: from the first shot to the first paying client." },
      { label: "Creative angle", text: "Emotional appeal. Talk to the dream, the recognition and the clients, not to the features." }
    ],
    gallery: [
      { src: "img/musawir/01.webp" }, { src: "img/musawir/02.webp" }, { src: "img/musawir/03.webp" },
      { src: "img/musawir/04.webp" }, { src: "img/musawir/05.webp" }, { src: "img/musawir/06.webp" }
    ],
    links: []
  },
  {
    slug: "yalla-plus",
    client: "Yalla Plus",
    title: "Making restaurant orders simple",
    sector: "Restaurant tech (B2B)",
    market: "Saudi Arabia",
    period: "Campaign",
    role: "Social plan · Copy",
    cover: "img/yallaplus/02.webp",
    accent: "#1f9d55",
    short: "A social plan that sells a digital ordering & payment service to restaurant owners.",
    blocks: [
      { label: "The brief", text: "Introduce a digital service that simplifies order and payment management for restaurants and food businesses." },
      { label: "Approach", text: "Clear, benefit-first messaging: faster orders, easier payments, smoother operations. Every post answers one owner's problem." }
    ],
    gallery: [
      { src: "img/yallaplus/01.webp" }, { src: "img/yallaplus/02.webp" }, { src: "img/yallaplus/03.webp" },
      { src: "img/yallaplus/04.webp" }, { src: "img/yallaplus/05.webp" }, { src: "img/yallaplus/06.webp" },
      { src: "img/yallaplus/07.webp" }
    ],
    links: []
  },
  {
    slug: "dr-mai",
    client: "Dr. Mai Abdel Salam",
    title: "A doctor's voice, warm and useful",
    sector: "Personal branding · Health",
    market: "Arabic audience",
    period: "Reels",
    role: "Research · Reel scripts",
    cover: "img/drmai/01.webp",
    accent: "#7a1f33",
    short: "Researched, friendly reels for a therapeutic nutrition specialist.",
    blocks: [
      { label: "The goal", text: "Valuable, informative content in a friendly, relatable tone, reflecting her vision and personal style." },
      { label: "The challenge", text: "Deep research in therapeutic nutrition, so every reel is accurate and truly useful, while staying warm and approachable." }
    ],
    gallery: [
      { src: "img/drmai/01.webp" },
      { label: "Reels · tap to watch", src: "img/drmai/04.webp", url: "https://vt.tiktok.com/ZSpt7SLjn/" },
      { src: "img/drmai/05.webp" },
      { src: "img/drmai/06.webp", url: "https://vt.tiktok.com/ZSpt76VD4/" }
    ],
    links: []
  },
  {
    slug: "food",
    client: "Sushiway & 7Box",
    title: "Content you can almost taste",
    sector: "Food & beverage",
    market: "Saudi Arabia",
    period: "Monthly plans",
    role: "Content calendar · Captions",
    cover: "img/sushiway/01.webp",
    accent: "#8cb33a",
    short: "Craving-first posts and captions for two Asian food brands.",
    blocks: [
      { label: "Sushiway", text: "A content calendar built on appetising product shots, sales-driven posts and interactive ideas that stimulate cravings and drive orders." },
      { label: "7Box", text: "A one-month plan for an Asian street food brand: post ideas and captions in the brand's tone, interactive Instagram stories, and a visually consistent calendar." }
    ],
    captions: [
      "شاركنا وجبتك المفضلة من سوشي واي 🍣😋 وش أكثر طبق ما تقدر تقاومه؟",
      "كل قطعة لها نكهة، وكل نكهة لها حكاية 🍣 عِش تجربة سوشي مختلفة، واكتشف نكهات تستاهل التجربة.",
      "كومبو متكامل بكل اللي تشتهيه، وبسعر رهيب 😋 تعال وجرب بنفسك."
    ],
    gallery: [
      { src: "img/sushiway/01.webp" }, { src: "img/sushiway/02.webp" }, { src: "img/sushiway/03.webp" }
    ],
    links: []
  },
  {
    slug: "results",
    client: "Instagram campaign",
    title: "1.5 million views, 594% more interactions",
    sector: "Performance case study",
    market: "Saudi Arabia",
    period: "Monthly reporting",
    role: "Content strategy · Performance",
    cover: "img/results/02.webp",
    accent: "#2a7f86",
    short: "What happened when the strategy, the voice and the visuals lined up.",
    results: [
      { n: "1.5M+", label: "views, +100%" },
      { n: "65.4K", label: "interactions, +594.8%" },
      { n: "4.7K", label: "link clicks" },
      { n: "+563.9%", label: "views in one August audit" }
    ],
    blocks: [
      { label: "The work", text: "A content approach that reflects the brand identity and matches what the audience and the market need. Built together with the other teams so message, visuals and identity stay consistent." },
      { label: "The numbers", text: "1.5M views across Instagram and Facebook, over 1M of them organic, with targeted paid ads on top. Interactions grew 594.8% to 65.4K." },
      { label: "August audit", text: "Views 304.2K (+563.9%) · Reach 142.8K (+1.6K%) · Interactions 4.1K (+333.4%) · Organic views 119.3K (+160.5%)." }
    ],
    gallery: [
      { src: "img/results/01.webp", wide: true }, { src: "img/results/02.webp", wide: true },
      { label: "August performance audit", src: "img/results/03.webp", wide: true }, { src: "img/results/06.webp", wide: true },
      { src: "img/results/04.webp", wide: true }, { src: "img/results/09.webp", wide: true },
      { src: "img/results/11.webp", wide: true }, { src: "img/results/13.webp", wide: true }
    ],
    links: []
  }
];
