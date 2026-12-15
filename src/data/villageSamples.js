/**
 * Official target sample lists parsed from:
 * - Final Sample Aga Khan.xlsx (AKRSP: 20 Sample + 10 Control + 1 Extra village)
 * - Final_Villages_CFI_with_sample_size_updated.xlsx (Child Fund India: 32 villages across Raj, AP, Telangana)
 * - Goa_Selected_Gram_Panchayats_and_Municipal_Wards.xlsx (Swayampurna Goa: 50 Gram Panchayats + 5 Municipal Wards, 15 sample each)
 *
 * Includes exact KoboToolbox choice codes (both current string slugs and historic numeric codes for CFI).
 */

export const VILLAGE_SAMPLES = {
  akrsp: {
    form1VillageField: 'ident/B_VillageB_',
    form2VillageField: 'ident/id_place/B_VillageB_',
    groupByField: 'type', // 'Sample' | 'Control' | 'Extra'
    villages: [
      // 20 Sample (Programme) Villages — Total Target = 400
      { id: 'ratlipura', name: 'Ratlipura', district: 'Khargone', block: 'Zhirniya', cluster: 'Zhirniya', type: 'Sample', target: 13, pashuSakhi: { name: 'Shobha - Jagdish', phone: '9372139287' }, crp: { name: 'Sharda Chouhan', phone: '7974928266' }, codes: ['ratlipura'] },
      { id: 'balkhad', name: 'Balkhad', district: 'Khargone', block: 'Zhirniya', cluster: 'Zhirniya', type: 'Sample', target: 13, pashuSakhi: { name: 'Sukali - Versingh', phone: '6232693605' }, crp: { name: 'Gaytri', phone: '7224940350' }, codes: ['balkhad'] },
      { id: 'gaari', name: 'Gaari', district: 'Khargone', block: 'Bhagwanpura', cluster: 'Bistan', type: 'Sample', target: 15, pashuSakhi: { name: 'Saitul Bai Tomar', phone: '6262240904' }, crp: { name: 'Nisha Kaju', phone: '6269957514' }, codes: ['gaari'] },
      { id: 'mordad', name: 'Mordad', district: 'Khargone', block: 'Zhirniya-2', cluster: 'Bamnala', type: 'Sample', target: 18, pashuSakhi: { name: 'Anjali w/o Rahul', phone: '8815738895' }, crp: { name: 'Bhairam Jamre', phone: '9131629510' }, codes: ['mordad'] },
      { id: 'jamali', name: 'Jamali', district: 'Khargone', block: 'Zhirniya-2', cluster: 'Bamnala', type: 'Sample', target: 17, pashuSakhi: { name: 'Ramiya w/o Shantiram', phone: '6263326617' }, crp: { name: 'Bhairam Jamre', phone: '9131629510' }, codes: ['jamali'] },
      { id: 'jamdhad', name: 'Jamdhad', district: 'Khandwa', block: 'Khalwa', cluster: 'Khalwa', type: 'Sample', target: 18, pashuSakhi: { name: 'Munni Radheshyam', phone: '9754961055' }, crp: { name: 'Sunil Patil', phone: '6261777897' }, codes: ['jamdhad'] },
      { id: 'patalada', name: 'Patalada', district: 'Khandwa', block: 'Khalwa', cluster: 'Khalwa', type: 'Sample', target: 13, pashuSakhi: { name: 'Gyanwati Oswal', phone: '8889596079' }, crp: { name: 'Ajay Yadav', phone: '9406606512' }, codes: ['patalada'] },
      { id: 'nankheda', name: 'Nankheda', district: 'Khandwa', block: 'Pandhana', cluster: 'Pandhana', type: 'Sample', target: 15, pashuSakhi: { name: 'Durga Bai - Mukesh', phone: '8103013894' }, crp: { name: 'Ajay Mahajan', phone: '7440958384' }, codes: ['nankheda'] },
      { id: 'jamniya', name: 'Jamniya', district: 'Burhanpur', block: 'Khaknar-2', cluster: 'Khaknar', type: 'Sample', target: 10, pashuSakhi: { name: 'Barki Gorelal', phone: '8305771637' }, crp: { name: 'Rahul Tanwar', phone: '8965841941' }, codes: ['jamniya'] },
      { id: 'khadki', name: 'Khadki', district: 'Burhanpur', block: 'Khaknar-1', cluster: 'Dedtalai', type: 'Sample', target: 17, pashuSakhi: { name: 'Rahishabe', phone: '9398886332' }, crp: { name: 'Ramdas Parsram', phone: '9098398685' }, codes: ['khadki'] },
      { id: 'mondra', name: 'Mondra', district: 'Burhanpur', block: 'Khaknar-1', cluster: 'Dedtalai', type: 'Sample', target: 12, pashuSakhi: { name: 'Ramrati Mangilal', phone: '9329739263' }, crp: { name: 'Durgesh Yadav', phone: '7828471436' }, codes: ['mondra'] },
      { id: 'niwali_bujurg', name: 'Niwali Bujurg', district: 'Barwani', block: 'Niwali', cluster: 'Niwali', type: 'Sample', target: 23, pi: { name: 'Anil Chouhan', phone: '7692010008' }, pashuSakhi: { name: 'Sumitra didi', phone: '8815231807' }, crp: { name: 'Kailash', phone: '7974877334' }, codes: ['niwali_bujurg', 'niwali bujurg'] },
      { id: 'wajhar', name: 'Wajhar', district: 'Barwani', block: 'Niwali', cluster: 'Niwali', type: 'Sample', target: 19, pashuSakhi: { name: 'Sageeta dilip', phone: '9977166505' }, crp: { name: 'Deepak', phone: '8516848187' }, codes: ['wajhar'] },
      { id: 'budhgaon', name: 'Budhgaon', district: 'Barwani', block: 'Niwali', cluster: 'Niwali', type: 'Sample', target: 18, pashuSakhi: { name: 'Sangeeta Bhata', phone: '9165238801' }, crp: { name: 'Sandeep Arya', phone: '7067987734' }, codes: ['budhgaon'] },
      { id: 'dudhkheda', name: 'Dudhkheda', district: 'Barwani', block: 'Sendhwa', cluster: 'Balwadi', type: 'Sample', target: 32, pi: { name: 'Samarth Jat', phone: '9926440184' }, pashuSakhi: [{ name: 'Iju Vinod', phone: '6232327952' }, { name: 'Mangla Suma', phone: '9179639482' }], crp: { name: 'Suma', phone: '9179639482' }, codes: ['dudhkheda'] },
      { id: 'dhamniya', name: 'Dhamniya', district: 'Barwani', block: 'Sendhwa', cluster: 'Balwadi', type: 'Sample', target: 26, pashuSakhi: { name: 'Aruna Suresh', phone: '7772848715' }, crp: { name: 'Deva Arya', phone: '9165290522' }, codes: ['dhamniya'] },
      { id: 'sukhpuri', name: 'Sukhpuri', district: 'Barwani', block: 'Barwani', cluster: 'Palsud', type: 'Sample', target: 28, pi: { name: 'Bhagirath Chouhan', phone: '8435456996' }, pashuSakhi: { name: 'Sweta didi', phone: '8461018010' }, crp: { name: 'Rahul Jamre', phone: '9329592286' }, codes: ['sukhpuri'] },
      { id: 'panchpula_dakshin', name: 'Panchpula Dakshin', district: 'Barwani', block: 'Barwani', cluster: 'Palsud', type: 'Sample', target: 28, pashuSakhi: { name: 'Lalita didi', phone: '6262205489' }, crp: { name: 'Tarachand Rathor', phone: '9981960264' }, codes: ['panchpula_dakshin', 'panchpula dakshin'] },
      { id: 'tarapur', name: 'Tarapur', district: 'Dhar', block: 'Dharampuri', cluster: 'Dharampuri', type: 'Sample', target: 43, pi: { name: 'Hemant Khernar', phone: '9407498575' }, pashuSakhi: { name: 'Ramkunwar Kansingh', phone: '9174517065' }, crp: { name: 'Pawan Sanwre', phone: '9179189849' }, codes: ['tarapur'] },
      { id: 'anuppura_bahadra', name: 'Anuppura Bahadra', district: 'Dhar', block: 'Dharampuri', cluster: 'Dharampuri', type: 'Sample', target: 22, pashuSakhi: { name: 'Sangeeta Jagdish', phone: '7805971933' }, crp: { name: 'Pinki Sisodiya', phone: '8966079862' }, codes: ['anuppura_bahadra', 'anuppura bahadra'] },

      // 10 Control (Non-programme) Villages — Total Target = 200
      { id: 'bercha', name: 'Bercha', district: 'Khargone', block: 'Zhirniya', cluster: 'Zhirniya', type: 'Control', target: 20, pashuSakhi: null, crp: null, codes: ['bercha'] },
      { id: 'bamnala', name: 'Bamnala', district: 'Khargone', block: 'Zhirniya-2', cluster: 'Bamnala', type: 'Control', target: 20, pashuSakhi: null, crp: null, codes: ['bamnala'] },
      { id: 'langoti', name: 'Langoti', district: 'Khandwa', block: 'Khalwa', cluster: 'Khalwa', type: 'Control', target: 20, pashuSakhi: null, crp: null, codes: ['langati', 'langoti'] },
      { id: 'gobriya', name: 'Gobriya', district: 'Khandwa', block: 'Pandhana', cluster: 'Pandhana', type: 'Control', target: 20, pashuSakhi: null, crp: null, codes: ['gobriya'] },
      { id: 'temi', name: 'Temi', district: 'Burhanpur', block: 'Khaknar-1', cluster: 'Dedtalai', type: 'Control', target: 20, pashuSakhi: null, crp: { name: 'AKRSP PI Deepika', phone: '7089308150' }, codes: ['temi'] },
      { id: 'guljwari', name: 'Guljwari', district: 'Barwani', block: 'Niwali', cluster: 'Niwali', type: 'Control', target: 20, pashuSakhi: null, crp: null, codes: ['guljwari', 'fooljuwari'] },
      { id: 'deoli', name: 'Deoli', district: 'Barwani', block: 'Sendhwa', cluster: 'Balwadi', type: 'Control', target: 20, pashuSakhi: null, crp: null, codes: ['deoli', 'devli'] },
      { id: 'chikliya', name: 'Chikliya', district: 'Barwani', block: 'Barwani', cluster: 'Palsud', type: 'Control', target: 20, pashuSakhi: null, crp: null, codes: ['chikliya'] },
      { id: 'balwari', name: 'Balwari', district: 'Dhar', block: 'Dharampuri', cluster: 'Dharampuri', type: 'Control', target: 20, pashuSakhi: null, crp: null, codes: ['balwari'] },
      { id: 'mondla', name: 'Mondla', district: 'Dhar', block: 'Dharampuri', cluster: 'Dharampuri', type: 'Control', target: 20, pashuSakhi: null, crp: null, codes: ['mondla'] },

      // Extra Villages (from field & contact lists)
      { id: 'pipri', name: 'Pipri', district: 'Burhanpur', block: 'Khaknar-1', cluster: 'Dedtalai', type: 'Extra', target: 0, pashuSakhi: null, crp: null, codes: ['pipri', 'peepri'] },
      { id: 'rajmali', name: 'Rajmali', district: 'Barwani', block: 'Niwali', cluster: 'Niwali', type: 'Extra', target: 0, pashuSakhi: { name: 'Priyanka Dilip', phone: '8109770413', note: 'Dropout' }, crp: { name: 'Ravindra', phone: '8889212975' }, codes: ['rajmali'] },
      { id: 'raychuli', name: 'Raychuli', district: 'Barwani', block: 'Barwani', cluster: 'Palsud', type: 'Extra', target: 0, pashuSakhi: { name: 'Urmila Kamal', phone: '7987230540', note: 'Dropout' }, crp: { name: 'Sunil Kharte', phone: '9399944174' }, codes: ['raychuli'] },
      { id: 'mehgaon', name: 'Mehgaon', district: 'Dhar', block: 'Dharampuri', cluster: 'Dharampuri', type: 'Extra', target: 0, pashuSakhi: { name: 'Sunita Santosh', phone: '9685558098', note: 'Dropout' }, crp: null, codes: ['mehgaon'] },
    ],
  },

  cfi: {
    form1VillageField: 'g_id/g_loc/village',
    form2VillageField: 'g_id/g_loc/village',
    groupByField: 'state', // 'Rajasthan' | 'Andhra Pradesh' | 'Telangana'
    villages: [
      // Rajasthan — Barmer (Bayatu & Shiv)
      { id: 'bhimda', name: 'Bhimda', state: 'Rajasthan', district: 'Barmer', block: 'Bayatu', target: 27, codes: ['bhimda', '1020101'] },
      { id: 'chokhala', name: 'Chokhala', state: 'Rajasthan', district: 'Barmer', block: 'Bayatu', target: 27, codes: ['chokhala', '1020102'] },
      { id: 'harupaniyo_ki_dhani', name: 'Harupaniyo ki Dhani', state: 'Rajasthan', district: 'Barmer', block: 'Bayatu', target: 27, codes: ['harupaniyo_ki_dhani', '1020103'] },
      { id: 'hudo_ki_dhani', name: 'Hudo ki Dhani', state: 'Rajasthan', district: 'Barmer', block: 'Bayatu', target: 27, codes: ['hudo_ki_dhani', '1020104'] },
      { id: 'khanji_ka_tala', name: 'Khanji ka Tala', state: 'Rajasthan', district: 'Barmer', block: 'Bayatu', target: 27, codes: ['khanji_ka_tala', '1020105'] },
      { id: 'uda_ram_ki_dhani', name: 'Uda Ram ki Dhani', state: 'Rajasthan', district: 'Barmer', block: 'Bayatu', target: 26, codes: ['uda_ram_ki_dhani', '1020106'] },
      { id: 'muleniyo_ki_dhani', name: 'Muleniyo ki Dhani', state: 'Rajasthan', district: 'Barmer', block: 'Bayatu', target: 27, codes: ['muleniyo_ki_dhani', '1020107'] },
      { id: 'navaldev_ki_chhatari', name: 'Navaldev ki Chhatari', state: 'Rajasthan', district: 'Barmer', block: 'Bayatu', target: 27, codes: ['navaldev_ki_chhatari', '1020108'] },
      { id: 'ratnali_nadi', name: 'Ratnali Nadi', state: 'Rajasthan', district: 'Barmer', block: 'Bayatu', target: 26, codes: ['ratnali_nadi', '1020109'] },
      { id: 'khrya_tala', name: 'Khrya Tala', state: 'Rajasthan', district: 'Barmer', block: 'Bayatu', target: 26, codes: ['khrya_tala', '1020110'] },
      { id: 'nagarda', name: 'Nagarda', state: 'Rajasthan', district: 'Barmer', block: 'Shiv', target: 27, codes: ['nagarda', '1020201'] },

      // Rajasthan — Jaisalmer
      { id: 'loharwas', name: 'Loharwas', state: 'Rajasthan', district: 'Jaisalmer', block: 'Jaisalmer', target: 27, codes: ['loharwas', '1010101'] },
      { id: 'bashan_peer', name: 'Bashan Peer', state: 'Rajasthan', district: 'Jaisalmer', block: 'Jaisalmer', target: 27, codes: ['bashan_peer', '1010102'] },
      { id: 'dabla', name: 'Dabla', state: 'Rajasthan', district: 'Jaisalmer', block: 'Jaisalmer', target: 27, codes: ['dabla', '1010103'] },
      { id: 'digadi', name: 'Digadi', state: 'Rajasthan', district: 'Jaisalmer', block: 'Jaisalmer', target: 26, codes: ['digadi', '1010104'] },
      { id: 'moda', name: 'Moda', state: 'Rajasthan', district: 'Jaisalmer', block: 'Fatehgarh', target: 27, codes: ['moda', '1010201'] },
      { id: 'tejmalta', name: 'Tejmalta', state: 'Rajasthan', district: 'Jaisalmer', block: 'Fatehgarh', target: 27, codes: ['tejmalta', '1010202'] },
      { id: 'poonam_nagar', name: 'Poonam Nagar', state: 'Rajasthan', district: 'Jaisalmer', block: 'Fatehgarh', target: 27, codes: ['poonam_nagar', '1010203'] },
      { id: 'kodiyasar', name: 'Kodiyasar', state: 'Rajasthan', district: 'Jaisalmer', block: 'Fatehgarh', target: 26, codes: ['kodiyasar', '1010204'] },
      { id: 'askandara', name: 'Askandara', state: 'Rajasthan', district: 'Jaisalmer', block: 'Pokhran & Nachna', target: 27, codes: ['askandara', '1010301'] },
      { id: 'bardana', name: 'Bardana', state: 'Rajasthan', district: 'Jaisalmer', block: 'Pokhran & Nachna', target: 27, codes: ['bardana', '1010302'] },
      { id: 'tota', name: 'Tota', state: 'Rajasthan', district: 'Jaisalmer', block: 'Pokhran & Nachna', target: 26, codes: ['tota', '1010303'] },

      // Andhra Pradesh
      { id: 'kapavaram', name: 'Kapavaram', state: 'Andhra Pradesh', district: 'East Godavari (ASR)', block: 'Yetapaka', target: 25, codes: ['kapavaram', '3010101'] },
      { id: 'nellipaka', name: 'Nellipaka', state: 'Andhra Pradesh', district: 'East Godavari (ASR)', block: 'Yetapaka', target: 25, isClc: true, codes: ['nellipaka', '3010102'] },
      { id: 'chodavaram', name: 'Chodavaram', state: 'Andhra Pradesh', district: 'East Godavari (ASR)', block: 'Yetapaka', target: 25, codes: ['chodavaram', '3010103'] },
      { id: 'kammarigudem', name: 'Kammarigudem', state: 'Andhra Pradesh', district: 'West Godavari (Eluru)', block: 'Kukunuru', target: 25, codes: ['kammarigudem', '3020101'] },
      { id: 'rajeevnagaram', name: 'Rajeevnagaram', state: 'Andhra Pradesh', district: 'West Godavari (Eluru)', block: 'Kukunuru', target: 25, isClc: true, codes: ['rajeevnagaram', '3020102'] },
      { id: 'banjaragudem', name: 'Banjaragudem', state: 'Andhra Pradesh', district: 'West Godavari (Eluru)', block: 'Kukunuru', target: 25, codes: ['banjaragudem', '3020103'] },

      // Telangana
      { id: 'venkatapuram', name: 'Venkatapuram', state: 'Telangana', district: 'Jayashankar Bhupalapalli (Mulugu)', block: 'Venkatapuram / Wazedu', target: 25, isClc: true, codes: ['venkatapuram', '2010101'] },
      { id: 'wazedu', name: 'Wazedu', state: 'Telangana', district: 'Jayashankar Bhupalapalli (Mulugu)', block: 'Venkatapuram / Wazedu', target: 25, codes: ['wazedu', '2010102'] },
      { id: 'dharmavaram', name: 'Dharmavaram', state: 'Telangana', district: 'Jayashankar Bhupalapalli (Mulugu)', block: 'Venkatapuram / Wazedu', target: 25, codes: ['dharmavaram', '2010103'] },
      { id: 'peruru', name: 'Peruru', state: 'Telangana', district: 'Jayashankar Bhupalapalli (Mulugu)', block: 'Venkatapuram / Wazedu', target: 25, codes: ['peruru', '2010104'] },
    ],
  },

  swayampurna_goa: {
    form1VillageField: 'main_survey/sec_a/local_body_name',
    form2VillageField: 'main_survey/sec_a/local_body_name',
    groupByField: 'type', // 'Gram Panchayat' | 'Municipal Council'
    entityLabel: 'Local Body',
    entityPlural: 'Local Bodies',
    dynamicFromSubmissions: true,
    defaultTarget: 15,
    typeField: 'main_survey/sec_a/local_body_type',
    typeLabels: { '1': 'Gram Panchayat', '2': 'Municipal Council' },
    villages: [],
  },

  agnat_c3: {
    form1VillageField: 'school_id',
    form2VillageField: 'school_id',
    genderField: 'D2', // '1' = Girl, '2' = Boy
    showGenderAgeQuotas: true,
    groupByField: 'type', // 'Co-ed' | 'Boys only' | 'Girls only'
    entityLabel: 'School',
    entityPlural: 'Schools',
    villages: [
      // East Singhbhum (S01–S10 / E01–E10) — Total Target = 800
      { id: 'E01', name: 'S01 (E01) — Model School Chakulia', state: 'Jharkhand', district: 'East Singhbhum', block: 'Urban', type: 'Co-ed', target: 80, targetBoys10_14: 20, targetBoys15_18: 26, targetGirls10_14: 17, targetGirls15_18: 17, codes: ['E01', 'S01'] },
      { id: 'E02', name: "S02 (E02) — Upgraded +2 School People's Academy New Baradwari", state: 'Jharkhand', district: 'East Singhbhum', block: 'Urban', type: 'Co-ed', target: 80, targetBoys10_14: 20, targetBoys15_18: 26, targetGirls10_14: 17, targetGirls15_18: 17, codes: ['E02', 'S02'] },
      { id: 'E03', name: 'S03 (E03) — Upgraded +2 School Tata Workers Union Kadma', state: 'Jharkhand', district: 'East Singhbhum', block: 'Urban', type: 'Co-ed', target: 80, targetBoys10_14: 20, targetBoys15_18: 26, targetGirls10_14: 17, targetGirls15_18: 17, codes: ['E03', 'S03'] },
      { id: 'E04', name: 'S04 (E04) — Model School Dhalbhumgarh', state: 'Jharkhand', district: 'East Singhbhum', block: 'Rural', type: 'Co-ed', target: 80, targetBoys10_14: 20, targetBoys15_18: 26, targetGirls10_14: 17, targetGirls15_18: 17, codes: ['E04', 'S04'] },
      { id: 'E05', name: 'S05 (E05) — Model School Dumaria', state: 'Jharkhand', district: 'East Singhbhum', block: 'Rural', type: 'Co-ed', target: 80, targetBoys10_14: 20, targetBoys15_18: 26, targetGirls10_14: 17, targetGirls15_18: 17, codes: ['E05', 'S05'] },
      { id: 'E06', name: 'S06 (E06) — Model School Ghatshila', state: 'Jharkhand', district: 'East Singhbhum', block: 'Rural', type: 'Co-ed', target: 80, targetBoys10_14: 20, targetBoys15_18: 25, targetGirls10_14: 18, targetGirls15_18: 17, codes: ['E06', 'S06'] },
      { id: 'E07', name: 'S07 (E07) — Upg Govt +2S Adivasi Sitaramdera', state: 'Jharkhand', district: 'East Singhbhum', block: 'Urban', type: 'Co-ed', target: 80, targetBoys10_14: 20, targetBoys15_18: 25, targetGirls10_14: 17, targetGirls15_18: 18, codes: ['E07', 'S07'] },
      { id: 'E08', name: 'S08 (E08) — Netaji Subhash Chandra Bose Avasiya Vidyalaya Lakhaidih Dumaria', state: 'Jharkhand', district: 'East Singhbhum', block: 'Rural', type: 'Boys only', target: 80, targetBoys10_14: 60, targetBoys15_18: 20, targetGirls10_14: 0, targetGirls15_18: 0, codes: ['E08', 'S08'] },
      { id: 'E09', name: 'S09 (E09) — Upgraded +2 Jamshedpur Balika Vidyalay Sakchi', state: 'Jharkhand', district: 'East Singhbhum', block: 'Urban', type: 'Girls only', target: 80, targetBoys10_14: 0, targetBoys15_18: 0, targetGirls10_14: 40, targetGirls15_18: 40, codes: ['E09', 'S09'] },
      { id: 'E10', name: 'S10 (E10) — J B A V Gurabanda', state: 'Jharkhand', district: 'East Singhbhum', block: 'Rural', type: 'Girls only', target: 80, targetBoys10_14: 0, targetBoys15_18: 0, targetGirls10_14: 40, targetGirls15_18: 40, codes: ['E10', 'S10'] },

      // Dumka (S11–S20 / D01–D10) — Total Target = 800
      { id: 'D01', name: 'S11 (D01) — RA +2 H.S. Jarmundi', state: 'Jharkhand', district: 'Dumka', block: 'Urban', type: 'Co-ed', target: 80, targetBoys10_14: 11, targetBoys15_18: 29, targetGirls10_14: 19, targetGirls15_18: 21, codes: ['D01', 'S11'] },
      { id: 'D02', name: 'S12 (D02) — +2 Zila HS, Dumka', state: 'Jharkhand', district: 'Dumka', block: 'Urban', type: 'Co-ed', target: 80, targetBoys10_14: 11, targetBoys15_18: 29, targetGirls10_14: 19, targetGirls15_18: 21, codes: ['D02', 'S12'] },
      { id: 'D03', name: 'S13 (D03) — H.S. Karharbil', state: 'Jharkhand', district: 'Dumka', block: 'Urban', type: 'Co-ed', target: 80, targetBoys10_14: 25, targetBoys15_18: 15, targetGirls10_14: 25, targetGirls15_18: 15, codes: ['D03', 'S13'] },
      { id: 'D04', name: 'S14 (D04) — Upgrade +2 Govt H.S. Chapakandar', state: 'Jharkhand', district: 'Dumka', block: 'Rural', type: 'Co-ed', target: 80, targetBoys10_14: 11, targetBoys15_18: 29, targetGirls10_14: 19, targetGirls15_18: 21, codes: ['D04', 'S14'] },
      { id: 'D05', name: 'S15 (D05) — Upgrade +2 Govt H.S. Kundapahari', state: 'Jharkhand', district: 'Dumka', block: 'Rural', type: 'Co-ed', target: 80, targetBoys10_14: 11, targetBoys15_18: 29, targetGirls10_14: 19, targetGirls15_18: 21, codes: ['D05', 'S15'] },
      { id: 'D06', name: 'S16 (D06) — Govt +2 H.S. Haripur', state: 'Jharkhand', district: 'Dumka', block: 'Rural', type: 'Co-ed', target: 80, targetBoys10_14: 11, targetBoys15_18: 29, targetGirls10_14: 19, targetGirls15_18: 21, codes: ['D06', 'S16'] },
      { id: 'D07', name: 'S17 (D07) — Netaji Subhash Chandra Bose Avasiya Vidyalay', state: 'Jharkhand', district: 'Dumka', block: 'Rural', type: 'Boys only', target: 80, targetBoys10_14: 80, targetBoys15_18: 0, targetGirls10_14: 0, targetGirls15_18: 0, codes: ['D07', 'S17'] },
      { id: 'D08', name: 'S18 (D08) — Santhal Awasiya Vidyalay Masalia', state: 'Jharkhand', district: 'Dumka', block: 'Rural', type: 'Boys only', target: 80, targetBoys10_14: 40, targetBoys15_18: 40, targetGirls10_14: 0, targetGirls15_18: 0, codes: ['D08', 'S18'] },
      { id: 'D09', name: 'S19 (D09) — +2 Kanya H.S. Dumka', state: 'Jharkhand', district: 'Dumka', block: 'Urban', type: 'Girls only', target: 80, targetBoys10_14: 0, targetBoys15_18: 0, targetGirls10_14: 40, targetGirls15_18: 40, codes: ['D09', 'S19'] },
      { id: 'D10', name: 'S20 (D10) — KGBV Kathikund', state: 'Jharkhand', district: 'Dumka', block: 'Rural', type: 'Girls only', target: 80, targetBoys10_14: 0, targetBoys15_18: 0, targetGirls10_14: 40, targetGirls15_18: 40, codes: ['D10', 'S20'] },
    ],
  },
};
