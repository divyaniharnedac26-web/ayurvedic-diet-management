export type DietType = 'veg' | 'nonveg'

export type QuizQuestion = {
  category: string
  question: string
  helper: string
  options: { label: string; detail: string; dosha: 'vata' | 'pitta' | 'kapha' }[]
}

export const quizQuestions: QuizQuestion[] = [
  // Prakriti
  {
    category: 'Prakriti (Birth Constitution)',
    question: 'How would you describe your natural body frame?',
    helper: 'Prakriti reflects your baseline structural tendencies.',
    options: [
      { label: 'Thin, tall, or lean (hard to gain weight)', detail: 'Option A', dosha: 'vata' },
      { label: 'Medium, muscular, or athletic (easy to gain/lose weight)', detail: 'Option B', dosha: 'pitta' },
      { label: 'Broad, heavy, or large frame (gains weight easily)', detail: 'Option C', dosha: 'kapha' },
      { label: 'A mix of thin and medium frames', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: 'Prakriti (Birth Constitution)',
    question: 'How does your skin naturally feel without any creams?',
    helper: 'Skin characteristics display constitutional element levels.',
    options: [
      { label: 'Dry, rough, or gets cracked easily', detail: 'Option A', dosha: 'vata' },
      { label: 'Normal, warm, or oily/prone to pimples', detail: 'Option B', dosha: 'pitta' },
      { label: 'Soft, thick, cool, and smooth', detail: 'Option C', dosha: 'kapha' },
      { label: 'Changes quickly with the weather', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: 'Prakriti (Birth Constitution)',
    question: 'How do you usually handle stress or difficult situations?',
    helper: 'Stress responses indicate baseline nervous system tendencies.',
    options: [
      { label: 'I get anxious, nervous, or start overthinking', detail: 'Option A', dosha: 'vata' },
      { label: 'I get irritated, frustrated, or angry quickly', detail: 'Option B', dosha: 'pitta' },
      { label: 'I stay calm, relaxed, or quiet', detail: 'Option C', dosha: 'kapha' },
      { label: 'I get sad and just want to be left alone', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: 'Prakriti (Birth Constitution)',
    question: 'How is your long-term memory generally?',
    helper: 'Retention speeds point directly to Prakriti subtypes.',
    options: [
      { label: 'I learn things fast but forget them quickly', detail: 'Option A', dosha: 'vata' },
      { label: 'I learn moderately fast and remember for a long time', detail: 'Option B', dosha: 'pitta' },
      { label: 'I take time to learn but never forget it', detail: 'Option C', dosha: 'kapha' },
      { label: 'My memory depends entirely on my mood', detail: 'Option D', dosha: 'pitta' },
    ],
  },

  // Vikriti
  {
    category: "Vikriti (Today's Imbalance)",
    question: 'How are you feeling physically right now compared to your usual self?',
    helper: 'Vikriti shows current metabolic disruptions.',
    options: [
      { label: 'Tired, restless, or feeling weak', detail: 'Option A', dosha: 'vata' },
      { label: 'Hot, sweaty, or feeling active', detail: 'Option B', dosha: 'pitta' },
      { label: 'Lazy, heavy, or feeling sleepy', detail: 'Option C', dosha: 'kapha' },
      { label: 'Perfectl normal and stable', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: "Vikriti (Today's Imbalance)",
    question: 'What is your current energy level during the day?',
    helper: 'Vitality peaks indicate your daily stability level.',
    options: [
      { label: 'Scattered or unfocused (ups and downs)', detail: 'Option A', dosha: 'vata' },
      { label: 'Intense and high, but gets irritable easily', detail: 'Option B', dosha: 'pitta' },
      { label: 'Dull, low, or feeling heavy/sleepy', detail: 'Option C', dosha: 'kapha' },
      { label: 'Good, stable, and energetic all day', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: "Vikriti (Today's Imbalance)",
    question: 'How has your sleep been over the past week?',
    helper: 'Sleep interruptions reflect current nervous tension.',
    options: [
      { label: 'Light, broken, or hard to fall asleep', detail: 'Option A', dosha: 'vata' },
      { label: 'Moderate, sound, but wake up feeling hot', detail: 'Option B', dosha: 'pitta' },
      { label: 'Deep, heavy, and long (hard to wake up)', detail: 'Option C', dosha: 'kapha' },
      { label: 'Balanced and perfectly refreshing', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: "Vikriti (Today's Imbalance)",
    question: 'What has been your main emotional state over the last two weeks?',
    helper: 'Emotional currents trace to current doshic aggravation.',
    options: [
      { label: 'Anxious, worried, or fearful', detail: 'Option A', dosha: 'vata' },
      { label: 'Impatient, angry, or short-tempered', detail: 'Option B', dosha: 'pitta' },
      { label: 'Calm, attached, or overly content', detail: 'Option C', dosha: 'kapha' },
      { label: 'Sad, unmotivated, or flat', detail: 'Option D', dosha: 'pitta' },
    ],
  },

  // Agni
  {
    category: 'Agni (Digestive Fire)',
    question: 'How would you describe your hunger patterns?',
    helper: 'Metabolic rates reveal digestive fire strength.',
    options: [
      { label: 'Irregular (unpredictable—sometimes very hungry, sometimes not)', detail: 'Option A', dosha: 'vata' },
      { label: 'Intense (sharp—cannot tolerate delaying meals)', detail: 'Option B', dosha: 'pitta' },
      { label: 'Low or slow (can easily skip meals without trouble)', detail: 'Option C', dosha: 'kapha' },
      { label: 'Regular and predictable everyday', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: 'Agni (Digestive Fire)',
    question: 'How do you feel immediately after eating a full meal?',
    helper: 'Post-meal responses indicate digestive performance.',
    options: [
      { label: 'Bloated, gassy, or uncomfortable', detail: 'Option A', dosha: 'vata' },
      { label: 'Heavy but satisfied, sometimes with heartburn', detail: 'Option B', dosha: 'pitta' },
      { label: 'Super lazy, heavy, and very sleepy', detail: 'Option C', dosha: 'kapha' },
      { label: 'Light, comfortable, and energized', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: 'Agni (Digestive Fire)',
    question: 'Are you experiencing any of these issues currently?',
    helper: 'Chronic digestive disturbances point to specific Agni imbalances.',
    options: [
      { label: 'Gas, bloating, or stomach ache', detail: 'Option A', dosha: 'vata' },
      { label: 'Acidity, burning sensation, or hot flashes', detail: 'Option B', dosha: 'pitta' },
      { label: 'Sluggish digestion, feeling full for hours', detail: 'Option C', dosha: 'kapha' },
      { label: 'No issues, my stomach feels fine', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: 'Agni (Digestive Fire)',
    question: 'How often do you have a bowel movement?',
    helper: 'Elimination patterns reveal colon hydration and tone.',
    options: [
      { label: 'Irregular or constipated (frequently skip days)', detail: 'Option A', dosha: 'vata' },
      { label: 'Loose or frequent (multiple times a day)', detail: 'Option B', dosha: 'pitta' },
      { label: 'Regular but slow (once a day fixed time)', detail: 'Option C', dosha: 'kapha' },
      { label: 'Completely regular and smooth', detail: 'Option D', dosha: 'pitta' },
    ],
  },

  // Clinical Exclusion
  {
    category: 'Clinical Exclusion',
    question: 'Do you have any diagnosed medical conditions?',
    helper: 'Diagnosed conditions dictate special recipe filtrations.',
    options: [
      { label: 'Diabetes or high blood sugar', detail: 'Option A', dosha: 'vata' },
      { label: 'Thyroid imbalances (Hypo/Hyper)', detail: 'Option B', dosha: 'pitta' },
      { label: 'Blood Pressure (High or Low)', detail: 'Option C', dosha: 'kapha' },
      { label: 'No diagnosed medical conditions', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: 'Clinical Exclusion',
    question: 'Do you have any known food allergies?',
    helper: 'Known allergens must be strictly removed.',
    options: [
      { label: 'Nuts or peanuts', detail: 'Option A', dosha: 'vata' },
      { label: 'Dairy or milk products', detail: 'Option B', dosha: 'pitta' },
      { label: 'Wheat or gluten', detail: 'Option C', dosha: 'kapha' },
      { label: 'No food allergies', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: 'Clinical Exclusion',
    question: 'Do you experience any specific food intolerance?',
    helper: 'Intolerances must be flagged for secondary adjustments.',
    options: [
      { label: 'Lactose (milk makes my stomach upset)', detail: 'Option A', dosha: 'vata' },
      { label: 'Gluten (wheat causes bloating or pain)', detail: 'Option B', dosha: 'pitta' },
      { label: 'Certain fruits or fructose', detail: 'Option C', dosha: 'kapha' },
      { label: 'No food intolerances', detail: 'Option D', dosha: 'pitta' },
    ],
  },
  {
    category: 'Clinical Exclusion',
    question: 'Are you currently recovering from any recent health event?',
    helper: 'Recent health trauma dictates specific metabolic rest conditions.',
    options: [
      { label: 'Recovering from a recent surgery', detail: 'Option A', dosha: 'vata' },
      { label: 'Recovering from a recent severe illness/fever', detail: 'Option B', dosha: 'pitta' },
      { label: 'Currently taking heavy daily medications/antibiotics', detail: 'Option C', dosha: 'kapha' },
      { label: 'No recent illness or active medication', detail: 'Option D', dosha: 'pitta' },
    ],
  },
]

export type Recipe = {
  id: string
  title: string
  meal: 'Breakfast' | 'Lunch' | 'Dinner' | 'Teas & Elixirs'
  dosha: string
  time: string
  diet: DietType
  image: string
  summary: string
  ingredients: string[]
  steps: string[]
  benefits?: string[]
  nutrition?: { calories: number; protein: number; fat: number; carbohydrates: number } | null
  substitutions?: { original: string; substitute: string; reason: string }[]
  risks?: string[]
  references?: { book: string; chapter: string; page: number }[]
}


export const doshaRadarData = [
  { dosha: 'Vata', value: 42, ideal: 33 },
  { dosha: 'Pitta', value: 36, ideal: 33 },
  { dosha: 'Kapha', value: 22, ideal: 34 },
]

export const foodsToFavor = [
  'Warm, moist, well-cooked grains — rice, oats, wheat',
  'Cow ghee and cold-pressed sesame oil',
  'Sweet seasonal fruit: ripe mango, banana, stewed apple',
  'Cooked root vegetables with warming spices',
  'Split moong dal and thin lentil soups',
  'Soaked almonds, dates and figs',
]

export const foodsToAvoid = [
  'Cold, raw salads and iced beverages',
  'Dry crackers, popcorn and packaged snacks',
  'Excess caffeine and fermented drinks',
  'Heavy dairy such as aged cheese late at night',
  'Deep-fried foods and reheated leftovers',
  'Very spicy chillies during warm seasons',
]

export const dinacharya = [
  { time: '6:00 AM', title: 'Wake before sunrise', detail: 'Warm water with ginger, tongue scraping, elimination' },
  { time: '6:30 AM', title: 'Abhyanga & movement', detail: 'Sesame oil self-massage, 20 min gentle yoga' },
  { time: '7:15 AM', title: 'Pranayama & meditation', detail: 'Nadi Shodhana followed by 10 min stillness' },
  { time: '8:00 AM', title: 'Light warm breakfast', detail: 'Spiced porridge or stewed fruit' },
  { time: '12:30 PM', title: 'Primary meal of the day', detail: 'Largest meal while Agni peaks at midday' },
  { time: '3:30 PM', title: 'CCF tea break', detail: 'Digestive tea, short walk, avoid napping' },
  { time: '6:00 PM', title: 'Sunset wind-down', detail: 'Gentle stretching, screens dimmed' },
  { time: '7:00 PM', title: 'Light supper', detail: 'Soupy, warm and easily digestible' },
  { time: '9:00 PM', title: 'Golden milk ritual', detail: 'Turmeric moon milk, foot massage' },
  { time: '10:00 PM', title: 'Sleep during Kapha hours', detail: 'Lights out for deep restorative Nidra' },
]

export const herbs = [
  { name: 'Ashwagandha', use: 'Grounds Vata, rebuilds Ojas', dose: '1/2 tsp in warm milk at night' },
  { name: 'Triphala', use: 'Gentle elimination and Ama clearing', dose: '1 tsp steeped in water before bed' },
  { name: 'Brahmi', use: 'Calms an overactive mind', dose: '1/4 tsp with ghee in the morning' },
  { name: 'Shatavari', use: 'Cools Pitta, nourishes tissues', dose: '1/2 tsp in milk mid-morning' },
  { name: 'Trikatu', use: 'Rekindles a sluggish Agni', dose: '1 pinch with honey before meals' },
  { name: 'Tulsi', use: 'Clears Kapha from the channels', dose: 'Fresh leaf infusion twice daily' },
]

export type DoshaProfile = {
  key: 'vata' | 'pitta' | 'kapha'
  name: string
  elements: string
  description: string
  traits: string[]
}

export const doshaProfiles: DoshaProfile[] = [
  {
    key: 'vata',
    name: 'Vata',
    elements: 'Air + Space',
    description:
      'Vata governs all movement in the body and mind — breath, circulation, and the flow of thoughts. When balanced, Vata types are creative, lively, and quick. When aggravated, they feel anxious, restless, and depleted.',
    traits: ['Light, thin frame', 'Quick, energetic, creative', 'Dry skin & hair', 'Variable appetite & digestion'],
  },
  {
    key: 'pitta',
    name: 'Pitta',
    elements: 'Fire + Water',
    description:
      'Pitta governs digestion, metabolism, and transformation. When balanced, Pitta types are sharp, focused, and warm leaders. When aggravated, they become irritable, overheated, and overly intense.',
    traits: ['Medium, muscular build', 'Sharp intellect & focus', 'Warm body, strong appetite', 'Prone to heat & irritation'],
  },
  {
    key: 'kapha',
    name: 'Kapha',
    elements: 'Earth + Water',
    description:
      'Kapha governs structure, stability, and lubrication. When balanced, Kapha types are calm, loving, and strong. When aggravated, they feel sluggish, heavy, and resistant to change.',
    traits: ['Solid, sturdy frame', 'Calm, steady, nurturing', 'Smooth, oily skin', 'Slow but steady digestion'],
  },
]

export const heroCarouselSlides = [
  {
    image: 'https://images.unsplash.com/photo-1506368249639-73a05d6f6488?auto=format&fit=crop&w=1600&q=80',
    eyebrow: 'Rooted in tradition',
    title: 'Fresh herbs & spices, chosen with intention',
    body: 'Every recommendation begins with whole, seasonal ingredients — the same building blocks Ayurveda has trusted for millennia.',
  },
  {
    image: 'https://images.unsplash.com/photo-1459933083533-46381576caa9?auto=format&fit=crop&w=1600&q=80',
    eyebrow: 'Nourishment, warmed',
    title: 'Golden khichdi and moon milk, made for your Agni',
    body: 'Warm, grounding meals calibrated to your digestive fire — comforting food that also happens to be medicine.',
  },
  {
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1600&q=80',
    eyebrow: 'Stillness & rhythm',
    title: 'A daily rhythm that brings your body back to balance',
    body: 'Meditation, breath and gentle movement woven through the day — the quiet counterpart to every meal we suggest.',
  },
]

export type DoshaDetail = {
  key: 'vata' | 'pitta' | 'kapha'
  heroImage: string
  essence: string
  balanced: string[]
  unbalanced: string[]
  flavorsToFavor: string[]
  foodsToFavor: string[]
  foodsToAvoid: string[]
  dailyHabits: string[]
}

export const doshaDetails: DoshaDetail[] = [
  {
    key: 'vata',
    heroImage: 'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?auto=format&fit=crop&w=1600&q=80',
    essence:
      'Vata is built from Ether and Air — the subtle force behind every movement in the body and mind, from your breath and blood flow to the pace of your thoughts. It is the first dosha to move out of balance and often the root of the other two.',
    balanced: [
      'Creative, quick-thinking and enthusiastic',
      'Regular digestion and comfortable elimination',
      'Restful, uninterrupted sleep',
      'Supple skin, warm hands and feet',
    ],
    unbalanced: [
      'Anxious, scattered or racing thoughts',
      'Gas, bloating and irregular appetite',
      'Light, easily disturbed sleep',
      'Dry skin, cold hands and feet, cracking joints',
    ],
    flavorsToFavor: ['Sweet', 'Sour', 'Salty'],
    foodsToFavor: [
      'Warm, moist, well-cooked grains — rice, oats, wheat',
      'Cow ghee and cold-pressed sesame oil',
      'Sweet seasonal fruit: ripe mango, banana, stewed apple',
      'Cooked root vegetables with warming spices',
    ],
    foodsToAvoid: [
      'Cold, raw salads and iced beverages',
      'Dry crackers, popcorn and packaged snacks',
      'Excess caffeine and carbonated drinks',
      'Skipping meals or eating on the run',
    ],
    dailyHabits: [
      'Keep a steady wake, meal and sleep schedule every day',
      'Warm oil (Abhyanga) self-massage before bathing',
      'Favor gentle, grounding movement over intense cardio',
      'Wind down early with dim light and a warm drink',
    ],
  },
  {
    key: 'pitta',
    heroImage: 'https://images.unsplash.com/photo-1596663651065-2610b2bee786?auto=format&fit=crop&w=1600&q=80',
    essence:
      'Pitta is built from Fire and Water — the force of transformation that governs digestion, metabolism and mental focus. It gives Pitta types their sharp intellect, strong appetite and natural drive.',
    balanced: [
      'Sharp, focused and confident decision-making',
      'Strong, reliable digestion and steady appetite',
      'Warm but comfortable body temperature',
      'Clear, healthy skin with a natural glow',
    ],
    unbalanced: [
      'Irritable, critical or quick to anger',
      'Acidity, heartburn or loose stools',
      'Overheating, excessive sweating',
      'Skin rashes, acne or inflammation',
    ],
    flavorsToFavor: ['Sweet', 'Bitter', 'Astringent'],
    foodsToFavor: [
      'Cooling foods: cucumber, coconut, melon, leafy greens',
      'Sweet, ripe fruits rather than sour or fermented ones',
      'Mint, coriander and fennel to soothe digestive heat',
      'Moderate portions of ghee and coconut oil',
    ],
    foodsToAvoid: [
      'Excess chili, garlic and fried, oily food',
      'Alcohol, vinegar and fermented condiments',
      'Red meat and excess salt',
      'Eating late at night or skipping meals when hungry',
    ],
    dailyHabits: [
      'Eat the main meal at midday while digestive fire peaks',
      'Take a cooling walk in nature rather than midday sun',
      'Practice calming breathwork to soften intensity and drive',
      'Avoid overscheduling; build in genuine downtime',
    ],
  },
  {
    key: 'kapha',
    heroImage: 'https://images.unsplash.com/photo-1495461199391-8c39ab674295?auto=format&fit=crop&w=1600&q=80',
    essence:
      'Kapha is built from Earth and Water — the force of structure, lubrication and stability. It gives the body its strength and endurance, and the mind its calm, loving steadiness.',
    balanced: [
      'Calm, loving, and emotionally steady',
      'Strong immunity and physical endurance',
      'Smooth, well-hydrated skin',
      'Deep, satisfying sleep in a reasonable amount of time',
    ],
    unbalanced: [
      'Lethargic, unmotivated or resistant to change',
      'Slow digestion, weight gain, water retention',
      'Congestion, excess mucus or heaviness',
      'Oversleeping and grogginess on waking',
    ],
    flavorsToFavor: ['Pungent', 'Bitter', 'Astringent'],
    foodsToFavor: [
      'Warming spices: ginger, black pepper, turmeric, mustard seed',
      'Light, dry cooking methods — steaming, roasting, grilling',
      'Legumes and bitter leafy greens',
      'Honey in moderation instead of heavier sweeteners',
    ],
    foodsToAvoid: [
      'Heavy dairy such as cold milk, cheese and ice cream',
      'Deep-fried, oily or overly sweet food',
      'Excess bread, red meat and cold or leftover food',
      'Large portions and eating past fullness',
    ],
    dailyHabits: [
      'Wake early, before the heavy Kapha hours of the morning',
      'Prioritize vigorous daily movement or exercise',
      'Favor dry brush massage over heavy oil application',
      'Keep meals lighter in the evening and avoid daytime naps',
    ],
  },
]

export const adherenceDay = [
  { label: '6 AM', digestion: 62, energy: 55 },
  { label: '9 AM', digestion: 74, energy: 70 },
  { label: '12 PM', digestion: 86, energy: 82 },
  { label: '3 PM', digestion: 78, energy: 68 },
  { label: '6 PM', digestion: 84, energy: 74 },
  { label: '9 PM', digestion: 90, energy: 66 },
]

export const adherenceWeek = [
  { label: 'Mon', digestion: 68, energy: 61 },
  { label: 'Tue', digestion: 72, energy: 66 },
  { label: 'Wed', digestion: 79, energy: 70 },
  { label: 'Thu', digestion: 74, energy: 72 },
  { label: 'Fri', digestion: 83, energy: 78 },
  { label: 'Sat', digestion: 88, energy: 84 },
  { label: 'Sun', digestion: 91, energy: 87 },
]

export const adherenceMonth = [
  { label: 'Week 1', digestion: 64, energy: 58 },
  { label: 'Week 2', digestion: 73, energy: 68 },
  { label: 'Week 3', digestion: 82, energy: 76 },
  { label: 'Week 4', digestion: 89, energy: 85 },
]

export const complianceWeek = [
  { label: 'Mon', breakfast: 100, lunch: 80, dinner: 60 },
  { label: 'Tue', breakfast: 100, lunch: 100, dinner: 80 },
  { label: 'Wed', breakfast: 80, lunch: 100, dinner: 100 },
  { label: 'Thu', breakfast: 100, lunch: 60, dinner: 80 },
  { label: 'Fri', breakfast: 100, lunch: 100, dinner: 100 },
  { label: 'Sat', breakfast: 60, lunch: 100, dinner: 80 },
  { label: 'Sun', breakfast: 100, lunch: 100, dinner: 100 },
]

export const complianceMonth = [
  { label: 'Week 1', breakfast: 71, lunch: 66, dinner: 54 },
  { label: 'Week 2', breakfast: 84, lunch: 79, dinner: 68 },
  { label: 'Week 3', breakfast: 91, lunch: 86, dinner: 80 },
  { label: 'Week 4', breakfast: 96, lunch: 92, dinner: 88 },
]

export const complianceDay = [{ label: 'Today', breakfast: 100, lunch: 90, dinner: 70 }]

export const vitalityWeek = [
  { label: 'Mon', weight: 64.8, vitality: 62 },
  { label: 'Tue', weight: 64.6, vitality: 65 },
  { label: 'Wed', weight: 64.5, vitality: 69 },
  { label: 'Thu', weight: 64.3, vitality: 72 },
  { label: 'Fri', weight: 64.2, vitality: 76 },
  { label: 'Sat', weight: 64.0, vitality: 81 },
  { label: 'Sun', weight: 63.9, vitality: 85 },
]

export const vitalityMonth = [
  { label: 'Week 1', weight: 65.4, vitality: 58 },
  { label: 'Week 2', weight: 64.9, vitality: 67 },
  { label: 'Week 3', weight: 64.4, vitality: 76 },
  { label: 'Week 4', weight: 63.9, vitality: 85 },
]

export const vitalityDay = [
  { label: '6 AM', weight: 64.1, vitality: 60 },
  { label: '12 PM', weight: 64.0, vitality: 78 },
  { label: '6 PM', weight: 63.9, vitality: 82 },
  { label: '10 PM', weight: 63.9, vitality: 71 },
]

export const seasonByMonth = [
  'Shishira (Late Winter)',
  'Shishira (Late Winter)',
  'Vasanta (Spring)',
  'Vasanta (Spring)',
  'Grishma (Summer)',
  'Grishma (Summer)',
  'Varsha (Monsoon)',
  'Varsha (Monsoon)',
  'Sharad (Autumn)',
  'Sharad (Autumn)',
  'Hemanta (Early Winter)',
  'Hemanta (Early Winter)',
]

export const locationData: Record<string, Record<string, string[]>> = {
  India: {
    Maharashtra: ['Mumbai', 'Pune', 'Nashik', 'Nagpur'],
    Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru'],
    Kerala: ['Kochi', 'Thiruvananthapuram', 'Kozhikode'],
    Delhi: ['New Delhi', 'Dwarka', 'Rohini'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai'],
  },
  'United States': {
    California: ['San Francisco', 'Los Angeles', 'San Diego'],
    'New York': ['New York City', 'Buffalo', 'Rochester'],
    Texas: ['Austin', 'Houston', 'Dallas'],
  },
  'United Kingdom': {
    England: ['London', 'Manchester', 'Bristol'],
    Scotland: ['Edinburgh', 'Glasgow'],
  },
}
