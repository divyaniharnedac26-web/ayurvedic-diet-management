-- Seed Prakriti questions
INSERT INTO assessment_questions (department, question_text, option_a, option_b, option_c, option_d, weight_a, weight_b, weight_c, weight_d) VALUES
('Prakriti',
 'How would you describe your natural body frame?',
 'Thin, tall, or lean (hard to gain weight)',
 'Medium, muscular, or athletic (easy to gain/lose weight)',
 'Broad, heavy, or large frame (gains weight easily)',
 'A mix of thin and medium frames',
 'dosha:vata', 'dosha:pitta', 'dosha:kapha', 'dosha:neutral'),

('Prakriti',
 'How does your skin naturally feel without any creams?',
 'Dry, rough, or gets cracked easily',
 'Normal, warm, or oily/prone to pimples',
 'Soft, thick, cool, and smooth',
 'Changes quickly with the weather',
 'dosha:vata', 'dosha:pitta', 'dosha:kapha', 'dosha:neutral'),

('Prakriti',
 'How do you usually handle stress or difficult situations?',
 'I get anxious, nervous, or start overthinking',
 'I get irritated, frustrated, or angry quickly',
 'I stay calm, relaxed, or quiet',
 'I get sad and just want to be left alone',
 'dosha:vata', 'dosha:pitta', 'dosha:kapha', 'dosha:neutral'),

('Prakriti',
 'How is your long-term memory generally?',
 'I learn things fast but forget them quickly',
 'I learn moderately fast and remember for a long time',
 'I take time to learn but never forget it',
 'My memory depends entirely on my mood',
 'dosha:vata', 'dosha:pitta', 'dosha:kapha', 'dosha:neutral');

-- Seed Vikriti questions
INSERT INTO assessment_questions (department, question_text, option_a, option_b, option_c, option_d, weight_a, weight_b, weight_c, weight_d) VALUES
('Vikriti',
 'How are you feeling physically right now compared to your usual self?',
 'Tired, restless, or feeling weak',
 'Hot, sweaty, or feeling active',
 'Lazy, heavy, or feeling sleepy',
 'Perfectl normal and stable',
 'dosha:vata', 'dosha:pitta', 'dosha:kapha', 'dosha:neutral'),

('Vikriti',
 'What is your current energy level during the day?',
 'Scattered or unfocused (ups and downs)',
 'Intense and high, but gets irritable easily',
 'Dull, low, or feeling heavy/sleepy',
 'Good, stable, and energetic all day',
 'dosha:vata', 'dosha:pitta', 'dosha:kapha', 'dosha:neutral'),

('Vikriti',
 'How has your sleep been over the past week?',
 'Light, broken, or hard to fall asleep',
 'Moderate, sound, but wake up feeling hot',
 'Deep, heavy, and long (hard to wake up)',
 'Balanced and perfectly refreshing',
 'dosha:vata', 'dosha:pitta', 'dosha:kapha', 'dosha:neutral'),

('Vikriti',
 'What has been your main emotional state over the last two weeks?',
 'Anxious, worried, or fearful',
 'Impatient, angry, or short-tempered',
 'Calm, attached, or overly content',
 'Sad, unmotivated, or flat',
 'dosha:vata', 'dosha:pitta', 'dosha:kapha', 'dosha:neutral');

-- Seed Agni questions
INSERT INTO assessment_questions (department, question_text, option_a, option_b, option_c, option_d, weight_a, weight_b, weight_c, weight_d) VALUES
('Agni',
 'How would you describe your hunger patterns?',
 'Irregular (unpredictable—sometimes very hungry, sometimes not)',
 'Intense (sharp—cannot tolerate delaying meals)',
 'Low or slow (can easily skip meals without trouble)',
 'Regular and predictable everyday',
 'agni:vishamagni', 'agni:tikshnagni', 'agni:mandagni', 'agni:samagni'),

('Agni',
 'How do you feel immediately after eating a full meal?',
 'Bloated, gassy, or uncomfortable',
 'Heavy but satisfied, sometimes with heartburn',
 'Super lazy, heavy, and very sleepy',
 'Light, comfortable, and energized',
 'agni:vishamagni', 'agni:tikshnagni', 'agni:mandagni', 'agni:samagni'),

('Agni',
 'Are you experiencing any of these issues currently?',
 'Gas, bloating, or stomach ache',
 'Acidity, burning sensation, or hot flashes',
 'Sluggish digestion, feeling full for hours',
 'No issues, my stomach feels fine',
 'agni:vishamagni', 'agni:tikshnagni', 'agni:mandagni', 'agni:samagni'),

('Agni',
 'How often do you have a bowel movement?',
 'Irregular or constipated (frequently skip days)',
 'Loose or frequent (multiple times a day)',
 'Regular but slow (once a day fixed time)',
 'Completely regular and smooth',
 'agni:vishamagni', 'agni:tikshnagni', 'agni:mandagni', 'agni:samagni');

-- Seed Clinical Exclusion questions
INSERT INTO assessment_questions (department, question_text, option_a, option_b, option_c, option_d, weight_a, weight_b, weight_c, weight_d) VALUES
('Clinical',
 'Do you have any diagnosed medical conditions?',
 'Diabetes or high blood sugar',
 'Thyroid imbalances (Hypo/Hyper)',
 'Blood Pressure (High or Low)',
 'No diagnosed medical conditions',
 'condition:diabetes', 'condition:thyroid', 'condition:blood_pressure', 'condition:none'),

('Clinical',
 'Do you have any known food allergies?',
 'Nuts or peanuts',
 'Dairy or milk products',
 'Wheat or gluten',
 'No food allergies',
 'allergy:nuts', 'allergy:dairy', 'allergy:gluten', 'allergy:none'),

('Clinical',
 'Do you experience any specific food intolerance?',
 'Lactose (milk makes my stomach upset)',
 'Gluten (wheat causes bloating or pain)',
 'Certain fruits or fructose',
 'No food intolerances',
 'intolerance:lactose', 'intolerance:gluten', 'intolerance:fructose', 'intolerance:none'),

('Clinical',
 'Are you currently recovering from any recent health event?',
 'Recovering from a recent surgery',
 'Recovering from a recent severe illness/fever',
 'Currently taking heavy daily medications/antibiotics',
 'No recent illness or active medication',
 'recovery:surgery', 'recovery:illness', 'recovery:medication', 'recovery:none');
