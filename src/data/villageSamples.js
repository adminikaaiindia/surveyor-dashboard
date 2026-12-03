/**
 * Official target sample lists parsed from:
 * - Final Sample Aga Khan.xlsx (AKRSP: 20 Sample + 10 Control + 1 Extra village)
 * - Final_Villages_CFI_with_sample_size_updated.xlsx (Child Fund India: 32 villages across Raj, AP, Telangana)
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
      { id: 'ratlipura', name: 'Ratlipura', district: 'Khargone', block: 'Zhirniya', cluster: 'Zhirniya', type: 'Sample', target: 13, codes: ['ratlipura'] },
      { id: 'balkhad', name: 'Balkhad', district: 'Khargone', block: 'Zhirniya', cluster: 'Zhirniya', type: 'Sample', target: 13, codes: ['balkhad'] },
      { id: 'gaari', name: 'Gaari', district: 'Khargone', block: 'Bhagwanpura', cluster: 'Bistan', type: 'Sample', target: 15, codes: ['gaari'] },
      { id: 'mordad', name: 'Mordad', district: 'Khargone', block: 'Zhirniya-2', cluster: 'Bamnala', type: 'Sample', target: 18, codes: ['mordad'] },
      { id: 'jamali', name: 'Jamali', district: 'Khargone', block: 'Zhirniya-2', cluster: 'Bamnala', type: 'Sample', target: 17, codes: ['jamali'] },
      { id: 'jamdhad', name: 'Jamdhad', district: 'Khandwa', block: 'Khalwa', cluster: 'Khalwa', type: 'Sample', target: 18, codes: ['jamdhad'] },
      { id: 'patalada', name: 'Patalada', district: 'Khandwa', block: 'Khalwa', cluster: 'Khalwa', type: 'Sample', target: 13, codes: ['patalada'] },
      { id: 'nankheda', name: 'Nankheda', district: 'Khandwa', block: 'Pandhana', cluster: 'Pandhana', type: 'Sample', target: 15, codes: ['nankheda'] },
      { id: 'jamniya', name: 'Jamniya', district: 'Burhanpur', block: 'Khaknar-2', cluster: 'Khaknar', type: 'Sample', target: 10, codes: ['jamniya'] },
      { id: 'khadki', name: 'Khadki', district: 'Burhanpur', block: 'Khaknar-1', cluster: 'Dedtalai', type: 'Sample', target: 17, codes: ['khadki'] },
      { id: 'mondra', name: 'Mondra', district: 'Burhanpur', block: 'Khaknar-1', cluster: 'Dedtalai', type: 'Sample', target: 12, codes: ['mondra'] },
      { id: 'niwali_bujurg', name: 'Niwali Bujurg', district: 'Barwani', block: 'Niwali', cluster: 'Niwali', type: 'Sample', target: 23, codes: ['niwali_bujurg', 'niwali bujurg'] },
      { id: 'wajhar', name: 'Wajhar', district: 'Barwani', block: 'Niwali', cluster: 'Niwali', type: 'Sample', target: 19, codes: ['wajhar'] },
      { id: 'budhgaon', name: 'Budhgaon', district: 'Barwani', block: 'Niwali', cluster: 'Niwali', type: 'Sample', target: 18, codes: ['budhgaon'] },
      { id: 'dudhkheda', name: 'Dudhkheda', district: 'Barwani', block: 'Sendhwa', cluster: 'Balwadi', type: 'Sample', target: 32, codes: ['dudhkheda'] },
      { id: 'dhamniya', name: 'Dhamniya', district: 'Barwani', block: 'Sendhwa', cluster: 'Balwadi', type: 'Sample', target: 26, codes: ['dhamniya'] },
      { id: 'sukhpuri', name: 'Sukhpuri', district: 'Barwani', block: 'Barwani', cluster: 'Palsud', type: 'Sample', target: 28, codes: ['sukhpuri'] },
      { id: 'panchpula_dakshin', name: 'Panchpula Dakshin', district: 'Barwani', block: 'Barwani', cluster: 'Palsud', type: 'Sample', target: 28, codes: ['panchpula_dakshin', 'panchpula dakshin'] },
      { id: 'tarapur', name: 'Tarapur', district: 'Dhar', block: 'Dharampuri', cluster: 'Dharampuri', type: 'Sample', target: 43, codes: ['tarapur'] },
      { id: 'anuppura_bahadra', name: 'Anuppura Bahadra', district: 'Dhar', block: 'Dharampuri', cluster: 'Dharampuri', type: 'Sample', target: 22, codes: ['anuppura_bahadra', 'anuppura bahadra'] },

      // 10 Control (Non-programme) Villages — Total Target = 200
      { id: 'bercha', name: 'Bercha', district: 'Khargone', block: 'Zhirniya', cluster: 'Zhirniya', type: 'Control', target: 20, codes: ['bercha'] },
      { id: 'bamnala', name: 'Bamnala', district: 'Khargone', block: 'Zhirniya-2', cluster: 'Bamnala', type: 'Control', target: 20, codes: ['bamnala'] },
      { id: 'langoti', name: 'Langoti', district: 'Khandwa', block: 'Khalwa', cluster: 'Khalwa', type: 'Control', target: 20, codes: ['langati', 'langoti'] },
      { id: 'gobriya', name: 'Gobriya', district: 'Khandwa', block: 'Pandhana', cluster: 'Pandhana', type: 'Control', target: 20, codes: ['gobriya'] },
      { id: 'temi', name: 'Temi', district: 'Burhanpur', block: 'Khaknar-1', cluster: 'Dedtalai', type: 'Control', target: 20, codes: ['temi'] },
      { id: 'guljwari', name: 'Guljwari', district: 'Barwani', block: 'Niwali', cluster: 'Niwali', type: 'Control', target: 20, codes: ['guljwari', 'fooljuwari'] },
      { id: 'deoli', name: 'Deoli', district: 'Barwani', block: 'Sendhwa', cluster: 'Balwadi', type: 'Control', target: 20, codes: ['deoli', 'devli'] },
      { id: 'chikliya', name: 'Chikliya', district: 'Barwani', block: 'Barwani', cluster: 'Palsud', type: 'Control', target: 20, codes: ['chikliya'] },
      { id: 'balwari', name: 'Balwari', district: 'Dhar', block: 'Dharampuri', cluster: 'Dharampuri', type: 'Control', target: 20, codes: ['balwari'] },
      { id: 'mondla', name: 'Mondla', district: 'Dhar', block: 'Dharampuri', cluster: 'Dharampuri', type: 'Control', target: 20, codes: ['mondla'] },

      // Extra Village noted in Excel
      { id: 'pipri', name: 'Pipri', district: 'Burhanpur', block: 'Khaknar-1', cluster: 'Dedtalai', type: 'Extra', target: 0, codes: ['pipri'] },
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
};
