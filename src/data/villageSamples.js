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
    groupByField: 'type', // 'Gram Panchayat' | 'Municipal Council Ward'
    villages: [
      // 55 Selected Locations (50 Gram Panchayats + 5 Municipal Council Wards) — 15 sample each = 825 total
      {"id":"guirim","name":"Guirim","district":"North Goa","block":"Bardez","type":"Gram Panchayat","target":15,"codes":["village panchayat guirim","guirim","village_panchayat_guirim","guirim panchayat","vp guirim","gp guirim"]},
      {"id":"bastora","name":"Bastora","district":"North Goa","block":"Bardez","type":"Gram Panchayat","target":15,"codes":["village panchayat bastora","bastora","village_panchayat_bastora","bastora panchayat","vp bastora","gp bastora"]},
      {"id":"parra","name":"Parra","district":"North Goa","block":"Bardez","type":"Gram Panchayat","target":15,"codes":["village panchayat parra","parra","village_panchayat_parra","parra panchayat","vp parra","gp parra"]},
      {"id":"verla_canca","name":"Verla Canca","district":"North Goa","block":"Bardez","type":"Gram Panchayat","target":15,"codes":["village panchayat verla canca","verla canca","village_panchayat_verla_canca","verla_canca","verla canca panchayat","vp verla canca","gp verla canca"]},
      {"id":"ucassaim_paliem_punola","name":"Ucassaim-Paliem-Punola","district":"North Goa","block":"Bardez","type":"Gram Panchayat","target":15,"codes":["village panchayat ucassaim-paliem-punola","ucassaim-paliem-punola","village_panchayat_ucassaim_paliem_punola","ucassaim_paliem_punola","ucassaim-paliem-punola panchayat","vp ucassaim-paliem-punola","gp ucassaim-paliem-punola","ucassaim","paliem","punola"]},
      {"id":"moira","name":"Moira","district":"North Goa","block":"Bardez","type":"Gram Panchayat","target":15,"codes":["village panchayat moira","moira","village_panchayat_moira","moira panchayat","vp moira","gp moira"]},
      {"id":"nachinola","name":"Nachinola","district":"North Goa","block":"Bardez","type":"Gram Panchayat","target":15,"codes":["village panchayat nachinola","nachinola","village_panchayat_nachinola","nachinola panchayat","vp nachinola","gp nachinola"]},
      {"id":"assagao","name":"Assagao","district":"North Goa","block":"Bardez","type":"Gram Panchayat","target":15,"codes":["village panchayat assagao","assagao","village_panchayat_assagao","assagao panchayat","vp assagao","gp assagao"]},
      {"id":"thivim","name":"Thivim","district":"North Goa","block":"Bardez","type":"Gram Panchayat","target":15,"codes":["village panchayat thivim","thivim","village_panchayat_thivim","thivim panchayat","vp thivim","gp thivim"]},
      {"id":"sangolda","name":"Sangolda","district":"North Goa","block":"Bardez","type":"Gram Panchayat","target":15,"codes":["village panchayat sangolda","sangolda","village_panchayat_sangolda","sangolda panchayat","vp sangolda","gp sangolda"]},
      {"id":"mapusa_municipal_council_ward_7_duler","name":"Mapusa Municipal Council — Ward 7 (Duler)","district":"North Goa","block":"Bardez","type":"Municipal Council Ward","target":15,"codes":["mapusa municipal council — ward 7 (duler)","mapusa_municipal_council_ward_7_duler","mapusa","mapusa municipal council","mapusa municipality","duler"]},
      {"id":"tuem","name":"Tuem","district":"North Goa","block":"Pernem","type":"Gram Panchayat","target":15,"codes":["village panchayat tuem","tuem","village_panchayat_tuem","tuem panchayat","vp tuem","gp tuem"]},
      {"id":"virnoda","name":"Virnoda","district":"North Goa","block":"Pernem","type":"Gram Panchayat","target":15,"codes":["village panchayat virnoda","virnoda","village_panchayat_virnoda","virnoda panchayat","vp virnoda","gp virnoda"]},
      {"id":"dhargal","name":"Dhargal","district":"North Goa","block":"Pernem","type":"Gram Panchayat","target":15,"codes":["village panchayat dhargal","dhargal","village_panchayat_dhargal","dhargal panchayat","vp dhargal","gp dhargal"]},
      {"id":"parcem","name":"Parcem","district":"North Goa","block":"Pernem","type":"Gram Panchayat","target":15,"codes":["village panchayat parcem","parcem","village_panchayat_parcem","parcem panchayat","vp parcem","gp parcem"]},
      {"id":"corgao","name":"Corgao","district":"North Goa","block":"Pernem","type":"Gram Panchayat","target":15,"codes":["village panchayat corgao","corgao","village_panchayat_corgao","corgao panchayat","vp corgao","gp corgao"]},
      {"id":"agarwada_chopdem","name":"Agarwada Chopdem","district":"North Goa","block":"Pernem","type":"Gram Panchayat","target":15,"codes":["village panchayat agarwada chopdem","agarwada chopdem","village_panchayat_agarwada_chopdem","agarwada_chopdem","agarwada chopdem panchayat","vp agarwada chopdem","gp agarwada chopdem"]},
      {"id":"ozarim","name":"Ozarim","district":"North Goa","block":"Pernem","type":"Gram Panchayat","target":15,"codes":["village panchayat ozarim","ozarim","village_panchayat_ozarim","ozarim panchayat","vp ozarim","gp ozarim"]},
      {"id":"varkhand_nagzar","name":"Varkhand Nagzar","district":"North Goa","block":"Pernem","type":"Gram Panchayat","target":15,"codes":["village panchayat varkhand nagzar","varkhand nagzar","village_panchayat_varkhand_nagzar","varkhand_nagzar","varkhand nagzar panchayat","vp varkhand nagzar","gp varkhand nagzar"]},
      {"id":"casnem_amberem_poroscodem","name":"Casnem, Amberem, Poroscodem","district":"North Goa","block":"Pernem","type":"Gram Panchayat","target":15,"codes":["village panchayat casnem, amberem, poroscodem","casnem, amberem, poroscodem","village_panchayat_casnem_amberem_poroscodem","casnem_amberem_poroscodem","casnem, amberem, poroscodem panchayat","vp casnem, amberem, poroscodem","gp casnem, amberem, poroscodem","casnem","amberem","poroscodem"]},
      {"id":"morjim","name":"Morjim","district":"North Goa","block":"Pernem","type":"Gram Panchayat","target":15,"codes":["village panchayat morjim","morjim","village_panchayat_morjim","morjim panchayat","vp morjim","gp morjim"]},
      {"id":"pernem_municipal_council_ward_4","name":"Pernem Municipal Council — Ward 4","district":"North Goa","block":"Pernem","type":"Municipal Council Ward","target":15,"codes":["pernem municipal council — ward 4","pernem_municipal_council_ward_4","pernem","pernem municipal council","pernem municipality"]},
      {"id":"navelim","name":"Navelim","district":"South Goa","block":"Salcete","type":"Gram Panchayat","target":15,"codes":["village panchayat navelim","navelim","village_panchayat_navelim","navelim panchayat","vp navelim","gp navelim"]},
      {"id":"aquem_baixo","name":"Aquem-Baixo","district":"South Goa","block":"Salcete","type":"Gram Panchayat","target":15,"codes":["village panchayat aquem-baixo","aquem-baixo","village_panchayat_aquem_baixo","aquem_baixo","aquem-baixo panchayat","vp aquem-baixo","gp aquem-baixo","aquem","baixo"]},
      {"id":"davorlim_dicarpale","name":"Davorlim-Dicarpale","district":"South Goa","block":"Salcete","type":"Gram Panchayat","target":15,"codes":["village panchayat davorlim-dicarpale","davorlim-dicarpale","village_panchayat_davorlim_dicarpale","davorlim_dicarpale","davorlim-dicarpale panchayat","vp davorlim-dicarpale","gp davorlim-dicarpale","davorlim","dicarpale"]},
      {"id":"rumdamol_davorlim","name":"Rumdamol-Davorlim","district":"South Goa","block":"Salcete","type":"Gram Panchayat","target":15,"codes":["village panchayat rumdamol-davorlim","rumdamol-davorlim","village_panchayat_rumdamol_davorlim","rumdamol_davorlim","rumdamol-davorlim panchayat","vp rumdamol-davorlim","gp rumdamol-davorlim","rumdamol","davorlim"]},
      {"id":"seraulim","name":"Seraulim","district":"South Goa","block":"Salcete","type":"Gram Panchayat","target":15,"codes":["village panchayat seraulim","seraulim","village_panchayat_seraulim","seraulim panchayat","vp seraulim","gp seraulim"]},
      {"id":"telaulim","name":"Telaulim","district":"South Goa","block":"Salcete","type":"Gram Panchayat","target":15,"codes":["village panchayat telaulim","telaulim","village_panchayat_telaulim","telaulim panchayat","vp telaulim","gp telaulim"]},
      {"id":"nuvem","name":"Nuvem","district":"South Goa","block":"Salcete","type":"Gram Panchayat","target":15,"codes":["village panchayat nuvem","nuvem","village_panchayat_nuvem","nuvem panchayat","vp nuvem","gp nuvem"]},
      {"id":"raia","name":"Raia","district":"South Goa","block":"Salcete","type":"Gram Panchayat","target":15,"codes":["village panchayat raia","raia","village_panchayat_raia","raia panchayat","vp raia","gp raia"]},
      {"id":"colva","name":"Colva","district":"South Goa","block":"Salcete","type":"Gram Panchayat","target":15,"codes":["village panchayat colva","colva","village_panchayat_colva","colva panchayat","vp colva","gp colva"]},
      {"id":"cana_benaulim","name":"Cana-Benaulim","district":"South Goa","block":"Salcete","type":"Gram Panchayat","target":15,"codes":["village panchayat cana-benaulim","cana-benaulim","village_panchayat_cana_benaulim","cana_benaulim","cana-benaulim panchayat","vp cana-benaulim","gp cana-benaulim","cana","benaulim"]},
      {"id":"margao_municipal_council_ward_20_rawanfond","name":"Margao Municipal Council — Ward 20 (Rawanfond)","district":"South Goa","block":"Salcete","type":"Municipal Council Ward","target":15,"codes":["margao municipal council — ward 20 (rawanfond)","margao_municipal_council_ward_20_rawanfond","margao","margao municipal council","margao municipality","rawanfond"]},
      {"id":"bandora","name":"Bandora","district":"South Goa","block":"Ponda","type":"Gram Panchayat","target":15,"codes":["village panchayat bandora","bandora","village_panchayat_bandora","bandora panchayat","vp bandora","gp bandora"]},
      {"id":"queula","name":"Queula","district":"South Goa","block":"Ponda","type":"Gram Panchayat","target":15,"codes":["village panchayat queula","queula","village_panchayat_queula","queula panchayat","vp queula","gp queula"]},
      {"id":"curti_khandepar","name":"Curti-Khandepar","district":"South Goa","block":"Ponda","type":"Gram Panchayat","target":15,"codes":["village panchayat curti-khandepar","curti-khandepar","village_panchayat_curti_khandepar","curti_khandepar","curti-khandepar panchayat","vp curti-khandepar","gp curti-khandepar","curti","khandepar"]},
      {"id":"betora_nirankal_conxem_codar","name":"Betora-Nirankal-Conxem-Codar","district":"South Goa","block":"Ponda","type":"Gram Panchayat","target":15,"codes":["village panchayat betora-nirankal-conxem-codar","betora-nirankal-conxem-codar","village_panchayat_betora_nirankal_conxem_codar","betora_nirankal_conxem_codar","betora-nirankal-conxem-codar panchayat","vp betora-nirankal-conxem-codar","gp betora-nirankal-conxem-codar","betora","nirankal","conxem","codar"]},
      {"id":"durbhat","name":"Durbhat","district":"South Goa","block":"Ponda","type":"Gram Panchayat","target":15,"codes":["village panchayat durbhat","durbhat","village_panchayat_durbhat","durbhat panchayat","vp durbhat","gp durbhat"]},
      {"id":"wadi_talaulim","name":"Wadi-Talaulim","district":"South Goa","block":"Ponda","type":"Gram Panchayat","target":15,"codes":["village panchayat wadi-talaulim","wadi-talaulim","village_panchayat_wadi_talaulim","wadi_talaulim","wadi-talaulim panchayat","vp wadi-talaulim","gp wadi-talaulim","wadi","talaulim"]},
      {"id":"veling_priol_cuncoliem","name":"Veling-Priol-Cuncoliem","district":"South Goa","block":"Ponda","type":"Gram Panchayat","target":15,"codes":["village panchayat veling-priol-cuncoliem","veling-priol-cuncoliem","village_panchayat_veling_priol_cuncoliem","veling_priol_cuncoliem","veling-priol-cuncoliem panchayat","vp veling-priol-cuncoliem","gp veling-priol-cuncoliem","veling","priol","cuncoliem"]},
      {"id":"borim","name":"Borim","district":"South Goa","block":"Ponda","type":"Gram Panchayat","target":15,"codes":["village panchayat borim","borim","village_panchayat_borim","borim panchayat","vp borim","gp borim"]},
      {"id":"marcaim","name":"Marcaim","district":"South Goa","block":"Ponda","type":"Gram Panchayat","target":15,"codes":["village panchayat marcaim","marcaim","village_panchayat_marcaim","marcaim panchayat","vp marcaim","gp marcaim"]},
      {"id":"bhoma_adcoln","name":"Bhoma-Adcoln","district":"South Goa","block":"Ponda","type":"Gram Panchayat","target":15,"codes":["village panchayat bhoma-adcoln","bhoma-adcoln","village_panchayat_bhoma_adcoln","bhoma_adcoln","bhoma-adcoln panchayat","vp bhoma-adcoln","gp bhoma-adcoln","bhoma","adcoln"]},
      {"id":"ponda_municipal_council_ward_9_kurtarkarnagri_tisk_road","name":"Ponda Municipal Council — Ward 9 (Kurtarkarnagri, Tisk Road)","district":"South Goa","block":"Ponda","type":"Municipal Council Ward","target":15,"codes":["ponda municipal council — ward 9 (kurtarkarnagri, tisk road)","ponda_municipal_council_ward_9_kurtarkarnagri_tisk_road","ponda","ponda municipal council","ponda municipality","kurtarkarnagri","tisk road"]},
      {"id":"ambaulim","name":"Ambaulim","district":"Kushavati","block":"Quepem","type":"Gram Panchayat","target":15,"codes":["village panchayat ambaulim","ambaulim","village_panchayat_ambaulim","ambaulim panchayat","vp ambaulim","gp ambaulim"]},
      {"id":"avedem_cothombi_chaifi","name":"Avedem-Cothombi-Chaifi","district":"Kushavati","block":"Quepem","type":"Gram Panchayat","target":15,"codes":["village panchayat avedem-cothombi-chaifi","avedem-cothombi-chaifi","village_panchayat_avedem_cothombi_chaifi","avedem_cothombi_chaifi","avedem-cothombi-chaifi panchayat","vp avedem-cothombi-chaifi","gp avedem-cothombi-chaifi","avedem","cothombi","chaifi"]},
      {"id":"assolda","name":"Assolda","district":"Kushavati","block":"Quepem","type":"Gram Panchayat","target":15,"codes":["village panchayat assolda","assolda","village_panchayat_assolda","assolda panchayat","vp assolda","gp assolda"]},
      {"id":"balli_adnem","name":"Balli-Adnem","district":"Kushavati","block":"Quepem","type":"Gram Panchayat","target":15,"codes":["village panchayat balli-adnem","balli-adnem","village_panchayat_balli_adnem","balli_adnem","balli-adnem panchayat","vp balli-adnem","gp balli-adnem","balli","adnem"]},
      {"id":"fatorpa_quitol","name":"Fatorpa-Quitol","district":"Kushavati","block":"Quepem","type":"Gram Panchayat","target":15,"codes":["village panchayat fatorpa-quitol","fatorpa-quitol","village_panchayat_fatorpa_quitol","fatorpa_quitol","fatorpa-quitol panchayat","vp fatorpa-quitol","gp fatorpa-quitol","fatorpa","quitol"]},
      {"id":"molcornem","name":"Molcornem","district":"Kushavati","block":"Quepem","type":"Gram Panchayat","target":15,"codes":["village panchayat molcornem","molcornem","village_panchayat_molcornem","molcornem panchayat","vp molcornem","gp molcornem"]},
      {"id":"cavrem_pirla","name":"Cavrem-Pirla","district":"Kushavati","block":"Quepem","type":"Gram Panchayat","target":15,"codes":["village panchayat cavrem-pirla","cavrem-pirla","village_panchayat_cavrem_pirla","cavrem_pirla","cavrem-pirla panchayat","vp cavrem-pirla","gp cavrem-pirla","cavrem","pirla"]},
      {"id":"barcem_quedem","name":"Barcem-Quedem","district":"Kushavati","block":"Quepem","type":"Gram Panchayat","target":15,"codes":["village panchayat barcem-quedem","barcem-quedem","village_panchayat_barcem_quedem","barcem_quedem","barcem-quedem panchayat","vp barcem-quedem","gp barcem-quedem","barcem","quedem"]},
      {"id":"morpirla","name":"Morpirla","district":"Kushavati","block":"Quepem","type":"Gram Panchayat","target":15,"codes":["village panchayat morpirla","morpirla","village_panchayat_morpirla","morpirla panchayat","vp morpirla","gp morpirla"]},
      {"id":"naqueri_betul","name":"Naqueri-Betul","district":"Kushavati","block":"Quepem","type":"Gram Panchayat","target":15,"codes":["village panchayat naqueri-betul","naqueri-betul","village_panchayat_naqueri_betul","naqueri_betul","naqueri-betul panchayat","vp naqueri-betul","gp naqueri-betul","naqueri","betul"]},
      {"id":"quepem_municipal_council_ward_1","name":"Quepem Municipal Council — Ward 1","district":"Kushavati","block":"Quepem","type":"Municipal Council Ward","target":15,"codes":["quepem municipal council — ward 1","quepem_municipal_council_ward_1","quepem","quepem municipal council","quepem municipality"]},
    ],
  },
};
