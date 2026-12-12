// indiaLocations.js
// India: all states & union territories with their districts / major cities.
// Each state has: name, ta (Tamil name), aliases (short forms / alt spellings), cities[].

export const INDIA_LOCATIONS = [
  {
    name: 'Andhra Pradesh', ta: 'ஆந்திர பிரதேசம்', aliases: ['AP', 'Andhra', 'ஆந்திரா', 'ஆந்திர பிரதேஷ்'],
    cities: ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati', 'Nellore', 'Kurnool', 'Kakinada', 'Rajahmundry', 'Anantapur', 'Kadapa', 'Ongole', 'Eluru', 'Machilipatnam', 'Srikakulam', 'Vizianagaram', 'Chittoor', 'Nandyal', 'Amaravati', 'Tenali', 'Proddatur', 'Hindupur', 'Bhimavaram', 'Madanapalle', 'Narasaraopet', 'Chilakaluripet', 'Adoni', 'Tadepalligudem', 'Dharmavaram', 'Gudivada', 'Srikalahasti', 'Puttaparthi', 'Palakollu', 'Amalapuram', 'Narsipatnam', 'Anakapalle', 'Parvathipuram', 'Bapatla', 'Markapur'],
  },
  {
    name: 'Arunachal Pradesh', ta: 'அருணாசல பிரதேசம்', aliases: ['Arunachal'],
    cities: ['Itanagar', 'Naharlagun', 'Pasighat', 'Tawang', 'Ziro', 'Bomdila', 'Tezu', 'Along', 'Roing', 'Namsai', 'Changlang', 'Khonsa', 'Yingkiong', 'Daporijo', 'Seppa'],
  },
  {
    name: 'Assam', ta: 'அசாம்', aliases: ['Asom'],
    cities: ['Guwahati', 'Dibrugarh', 'Silchar', 'Jorhat', 'Nagaon', 'Tinsukia', 'Tezpur', 'Bongaigaon', 'Dhubri', 'Diphu', 'North Lakhimpur', 'Karimganj', 'Sivasagar', 'Goalpara', 'Barpeta', 'Golaghat', 'Kokrajhar', 'Mangaldoi', 'Haflong', 'Hailakandi', 'Morigaon', 'Nalbari', 'Dhemaji', 'Majuli', 'Charaideo', 'Biswanath Chariali'],
  },
  {
    name: 'Bihar', ta: 'பீகார்', aliases: ['Bihar'],
    cities: ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Purnia', 'Darbhanga', 'Bihar Sharif', 'Arrah', 'Begusarai', 'Katihar', 'Munger', 'Chhapra', 'Sasaram', 'Hajipur', 'Samastipur', 'Motihari', 'Siwan', 'Bettiah', 'Saharsa', 'Jehanabad', 'Aurangabad', 'Nawada', 'Buxar', 'Kishanganj', 'Araria', 'Madhubani', 'Sitamarhi', 'Gopalganj', 'Supaul', 'Jamui', 'Lakhisarai', 'Banka', 'Khagaria', 'Madhepura', 'Sheikhpura', 'Sheohar', 'Vaishali', 'Kaimur', 'Rohtas', 'Arwal', 'Nalanda', 'Saran', 'Bhojpur'],
  },
  {
    name: 'Chhattisgarh', ta: 'சத்தீஸ்கர்', aliases: ['CG', 'Chattisgarh'],
    cities: ['Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg', 'Rajnandgaon', 'Raigarh', 'Jagdalpur', 'Ambikapur', 'Dhamtari', 'Mahasamund', 'Kanker', 'Kawardha', 'Janjgir', 'Champa', 'Naya Raipur', 'Bemetara', 'Balod', 'Dantewada', 'Bijapur', 'Sukma', 'Narayanpur', 'Surajpur', 'Jashpur', 'Korea', 'Mungeli', 'Gariaband', 'Kondagaon'],
  },
  {
    name: 'Goa', ta: 'கோவா', aliases: [],
    cities: ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda', 'Bicholim', 'Curchorem', 'Sanquelim', 'Canacona', 'Quepem', 'Pernem', 'Valpoi', 'Sanguem', 'Cuncolim', 'Old Goa', 'Calangute'],
  },
  {
    name: 'Gujarat', ta: 'குஜராத்', aliases: ['GJ'],
    cities: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar', 'Junagadh', 'Anand', 'Nadiad', 'Morbi', 'Mehsana', 'Bharuch', 'Navsari', 'Valsad', 'Vapi', 'Bhuj', 'Gandhidham', 'Porbandar', 'Surendranagar', 'Amreli', 'Palanpur', 'Patan', 'Godhra', 'Dahod', 'Veraval', 'Botad', 'Himmatnagar', 'Kheda', 'Ankleshwar', 'Mundra', 'Dwarka', 'Somnath', 'Narmada', 'Tapi', 'Mahisagar', 'Aravalli', 'Chhota Udaipur', 'Devbhumi Dwarka', 'Gir Somnath', 'Banaskantha', 'Sabarkantha', 'Kutch', 'Panchmahal'],
  },
  {
    name: 'Haryana', ta: 'ஹரியானா', aliases: ['HR'],
    cities: ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Karnal', 'Rohtak', 'Hisar', 'Sonipat', 'Yamunanagar', 'Panchkula', 'Bhiwani', 'Sirsa', 'Jind', 'Kaithal', 'Kurukshetra', 'Rewari', 'Palwal', 'Fatehabad', 'Mahendragarh', 'Jhajjar', 'Nuh', 'Charkhi Dadri', 'Narnaul', 'Bahadurgarh', 'Thanesar', 'Hansi'],
  },
  {
    name: 'Himachal Pradesh', ta: 'இமாச்சல பிரதேசம்', aliases: ['HP', 'Himachal'],
    cities: ['Shimla', 'Dharamshala', 'Solan', 'Mandi', 'Kullu', 'Manali', 'Hamirpur', 'Una', 'Bilaspur', 'Chamba', 'Kangra', 'Nahan', 'Palampur', 'Sundernagar', 'Baddi', 'Parwanoo', 'Kinnaur', 'Lahaul and Spiti', 'Keylong', 'Reckong Peo', 'Paonta Sahib', 'Nalagarh'],
  },
  {
    name: 'Jharkhand', ta: 'ஜார்கண்ட்', aliases: ['JH'],
    cities: ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Deoghar', 'Hazaribagh', 'Giridih', 'Ramgarh', 'Medininagar', 'Chaibasa', 'Dumka', 'Phusro', 'Chirkunda', 'Godda', 'Sahibganj', 'Pakur', 'Lohardaga', 'Gumla', 'Simdega', 'Khunti', 'Latehar', 'Koderma', 'Chatra', 'Garhwa', 'Jamtara', 'Saraikela', 'Seraikela Kharsawan', 'Palamu', 'Adityapur'],
  },
  {
    name: 'Karnataka', ta: 'கர்நாடகா', aliases: ['KA', 'Karnataka'],
    cities: ['Bengaluru', 'Mysuru', 'Hubballi', 'Dharwad', 'Mangaluru', 'Belagavi', 'Kalaburagi', 'Ballari', 'Davanagere', 'Shivamogga', 'Tumakuru', 'Udupi', 'Vijayapura', 'Raichur', 'Bidar', 'Hassan', 'Mandya', 'Chitradurga', 'Kolar', 'Chikkamagaluru', 'Madikeri', 'Hosapete', 'Gadag', 'Koppal', 'Haveri', 'Karwar', 'Bagalkot', 'Yadgir', 'Chamarajanagar', 'Chikkaballapur', 'Ramanagara', 'Dakshina Kannada', 'Uttara Kannada', 'Bengaluru Rural', 'Kodagu', 'Hampi', 'Bhadravati', 'Gokak', 'Sirsi', 'Puttur', 'Hospet'],
  },
  {
    name: 'Kerala', ta: 'கேரளா', aliases: ['KL', 'Keralam'],
    cities: ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Kannur', 'Alappuzha', 'Palakkad', 'Kottayam', 'Malappuram', 'Kasaragod', 'Pathanamthitta', 'Idukki', 'Wayanad', 'Ernakulam', 'Munnar', 'Thodupuzha', 'Kalpetta', 'Guruvayur', 'Changanassery', 'Attingal', 'Neyyattinkara', 'Kayamkulam', 'Perinthalmanna', 'Tirur', 'Vatakara', 'Thalassery', 'Payyannur', 'Kattappana', 'Angamaly', 'Aluva', 'Muvattupuzha', 'Chalakudy', 'Irinjalakuda', 'Ottapalam', 'Kunnamkulam'],
  },
  {
    name: 'Madhya Pradesh', ta: 'மத்திய பிரதேசம்', aliases: ['MP', 'Madhya Pradesh'],
    cities: ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Dewas', 'Satna', 'Ratlam', 'Rewa', 'Katni', 'Singrauli', 'Burhanpur', 'Khandwa', 'Bhind', 'Chhindwara', 'Guna', 'Shivpuri', 'Vidisha', 'Damoh', 'Mandsaur', 'Khargone', 'Neemuch', 'Pithampur', 'Hoshangabad', 'Itarsi', 'Sehore', 'Betul', 'Seoni', 'Datia', 'Nagda', 'Morena', 'Balaghat', 'Panna', 'Chhatarpur', 'Tikamgarh', 'Shahdol', 'Umaria', 'Dhar', 'Jhabua', 'Barwani', 'Mandla', 'Dindori', 'Narsinghpur', 'Raisen', 'Rajgarh', 'Agar Malwa', 'Alirajpur', 'Anuppur', 'Ashoknagar', 'Harda', 'Sidhi', 'Sheopur', 'Maihar', 'Pandhurna', 'Niwari'],
  },
  {
    name: 'Maharashtra', ta: 'மகாராஷ்டிரா', aliases: ['MH', 'Maharastra'],
    cities: ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Aurangabad', 'Chhatrapati Sambhajinagar', 'Solapur', 'Kolhapur', 'Amravati', 'Navi Mumbai', 'Kalyan', 'Vasai-Virar', 'Sangli', 'Jalgaon', 'Akola', 'Latur', 'Dhule', 'Ahmednagar', 'Chandrapur', 'Parbhani', 'Ichalkaranji', 'Jalna', 'Bhusawal', 'Nanded', 'Satara', 'Beed', 'Yavatmal', 'Gondia', 'Wardha', 'Ratnagiri', 'Osmanabad', 'Dharashiv', 'Buldhana', 'Hingoli', 'Washim', 'Bhandara', 'Gadchiroli', 'Sindhudurg', 'Raigad', 'Palghar', 'Nandurbar', 'Pimpri-Chinchwad', 'Mira-Bhayandar', 'Malegaon', 'Baramati', 'Lonavala', 'Mahabaleshwar', 'Shirdi', 'Panvel', 'Ulhasnagar', 'Bhiwandi'],
  },
  {
    name: 'Manipur', ta: 'மணிப்பூர்', aliases: [],
    cities: ['Imphal', 'Thoubal', 'Bishnupur', 'Churachandpur', 'Ukhrul', 'Senapati', 'Tamenglong', 'Chandel', 'Kakching', 'Jiribam', 'Noney', 'Pherzawl', 'Kamjong', 'Tengnoupal', 'Kangpokpi'],
  },
  {
    name: 'Meghalaya', ta: 'மேகாலயா', aliases: [],
    cities: ['Shillong', 'Tura', 'Jowai', 'Nongstoin', 'Williamnagar', 'Baghmara', 'Resubelpara', 'Mawkyrwat', 'Nongpoh', 'Cherrapunji', 'Mawlynnong', 'Khliehriat', 'Ampati'],
  },
  {
    name: 'Mizoram', ta: 'மிசோரம்', aliases: [],
    cities: ['Aizawl', 'Lunglei', 'Champhai', 'Serchhip', 'Kolasib', 'Lawngtlai', 'Mamit', 'Saiha', 'Hnahthial', 'Khawzawl', 'Saitual'],
  },
  {
    name: 'Nagaland', ta: 'நாகாலாந்து', aliases: [],
    cities: ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha', 'Zunheboto', 'Mon', 'Phek', 'Kiphire', 'Longleng', 'Peren', 'Noklak', 'Chumoukedima', 'Niuland', 'Tseminyu', 'Shamator'],
  },
  {
    name: 'Odisha', ta: 'ஒடிசா', aliases: ['Orissa', 'OD', 'ஒரிசா'],
    cities: ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri', 'Balasore', 'Bhadrak', 'Baripada', 'Jharsuguda', 'Jeypore', 'Angul', 'Dhenkanal', 'Kendujhar', 'Koraput', 'Rayagada', 'Bargarh', 'Paradeep', 'Jajpur', 'Kendrapara', 'Nayagarh', 'Khordha', 'Ganjam', 'Gajapati', 'Kalahandi', 'Nabarangpur', 'Malkangiri', 'Nuapada', 'Bolangir', 'Subarnapur', 'Boudh', 'Kandhamal', 'Deogarh', 'Sundargarh', 'Mayurbhanj', 'Jagatsinghpur', 'Talcher', 'Brahmapur'],
  },
  {
    name: 'Punjab', ta: 'பஞ்சாப்', aliases: ['PB'],
    cities: ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Pathankot', 'Hoshiarpur', 'Moga', 'Batala', 'Abohar', 'Malerkotla', 'Khanna', 'Phagwara', 'Muktsar', 'Barnala', 'Firozpur', 'Kapurthala', 'Faridkot', 'Rupnagar', 'Sangrur', 'Fazilka', 'Gurdaspur', 'Tarn Taran', 'Mansa', 'Fatehgarh Sahib', 'Nawanshahr', 'Sahibzada Ajit Singh Nagar', 'Zirakpur', 'Rajpura'],
  },
  {
    name: 'Rajasthan', ta: 'ராஜஸ்தான்', aliases: ['RJ'],
    cities: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner', 'Ajmer', 'Bhilwara', 'Alwar', 'Sikar', 'Bharatpur', 'Pali', 'Sri Ganganagar', 'Hanumangarh', 'Jhunjhunu', 'Tonk', 'Chittorgarh', 'Barmer', 'Jaisalmer', 'Dungarpur', 'Banswara', 'Bundi', 'Sawai Madhopur', 'Churu', 'Nagaur', 'Jalore', 'Sirohi', 'Rajsamand', 'Dausa', 'Karauli', 'Dholpur', 'Baran', 'Jhalawar', 'Pratapgarh', 'Mount Abu', 'Pushkar', 'Kishangarh', 'Beawar', 'Phalodi', 'Balotra', 'Deeg', 'Kotputli', 'Anupgarh', 'Sanchore', 'Neem Ka Thana', 'Salumbar', 'Khairthal', 'Shahpura', 'Didwana', 'Gangapur City'],
  },
  {
    name: 'Sikkim', ta: 'சிக்கிம்', aliases: [],
    cities: ['Gangtok', 'Namchi', 'Gyalshing', 'Mangan', 'Pakyong', 'Soreng', 'Jorethang', 'Ravangla', 'Pelling', 'Rangpo', 'Singtam', 'Lachung', 'Lachen'],
  },
  {
    name: 'Tamil Nadu', ta: 'தமிழ்நாடு', aliases: ['TN', 'Tamilnadu', 'தமிழகம்'],
    cities: ['Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kancheepuram', 'Kanniyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivagangai', 'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tirupathur', 'Tiruchirappalli', 'Tirunelveli', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar', 'Pollachi', 'Hosur', 'Nagercoil', 'Kumbakonam', 'Sivakasi', 'Udhagamandalam', 'Rajapalayam', 'Neyveli', 'Ambur', 'Karaikudi', 'Mettupalayam', 'Valparai', 'Kodaikanal', 'Palani', 'Rameswaram', 'Tambaram', 'Avadi', 'Mettur', 'Gobichettipalayam', 'Bhavani', 'Sathyamangalam', 'Attur', 'Arakkonam', 'Vaniyambadi', 'Palladam', 'Udumalaipettai', 'Kovilpatti', 'Sankarankovil', 'Thiruchendur', 'Cumbum', 'Bodinayakanur', 'Aruppukottai', 'Paramakudi', 'Chidambaram', 'Vriddhachalam', 'Mannargudi', 'Pattukkottai', 'Tindivanam', 'Gingee', 'Walajapet', 'Sriperumbudur', 'Mahabalipuram', 'Sirkazhi', 'Velankanni', 'Vandavasi', 'Arani', 'Polur', 'Harur', 'Rasipuram', 'Tiruchengode', 'Komarapalayam', 'Lalgudi', 'Srirangam', 'Musiri', 'Thuraiyur', 'Manapparai', 'Kulithalai', 'Dharapuram', 'Kangayam', 'Avinashi', 'Annur', 'Sulur', 'Kotagiri', 'Coonoor', 'Gudalur'],
  },
  {
    name: 'Telangana', ta: 'தெலங்கானா', aliases: ['TS', 'TG', 'தெலுங்கானா'],
    cities: ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Ramagundam', 'Mahbubnagar', 'Nalgonda', 'Adilabad', 'Suryapet', 'Siddipet', 'Miryalaguda', 'Jagtial', 'Mancherial', 'Kothagudem', 'Secunderabad', 'Sangareddy', 'Medak', 'Vikarabad', 'Kamareddy', 'Nirmal', 'Wanaparthy', 'Gadwal', 'Nagarkurnool', 'Peddapalli', 'Sircilla', 'Jangaon', 'Mahabubabad', 'Bhongir', 'Yadadri', 'Medchal', 'Rangareddy', 'Shamshabad', 'Zaheerabad', 'Bodhan', 'Armoor', 'Kodad', 'Tandur', 'Narayanpet', 'Mulugu', 'Asifabad'],
  },
  {
    name: 'Tripura', ta: 'திரிபுரா', aliases: [],
    cities: ['Agartala', 'Udaipur', 'Dharmanagar', 'Kailashahar', 'Belonia', 'Khowai', 'Ambassa', 'Teliamura', 'Sabroom', 'Sonamura', 'Bishalgarh', 'Santirbazar', 'Amarpur', 'Kumarghat'],
  },
  {
    name: 'Uttar Pradesh', ta: 'உத்தர பிரதேசம்', aliases: ['UP', 'Uttar Pradesh', 'உத்தரப் பிரதேசம்'],
    cities: ['Lucknow', 'Kanpur', 'Ghaziabad', 'Agra', 'Varanasi', 'Meerut', 'Prayagraj', 'Allahabad', 'Bareilly', 'Aligarh', 'Moradabad', 'Saharanpur', 'Gorakhpur', 'Noida', 'Greater Noida', 'Firozabad', 'Jhansi', 'Muzaffarnagar', 'Mathura', 'Vrindavan', 'Ayodhya', 'Rampur', 'Shahjahanpur', 'Farrukhabad', 'Mau', 'Hapur', 'Etawah', 'Mirzapur', 'Bulandshahr', 'Sambhal', 'Amroha', 'Hardoi', 'Fatehpur', 'Raebareli', 'Orai', 'Sitapur', 'Bahraich', 'Modinagar', 'Unnao', 'Jaunpur', 'Lakhimpur', 'Hathras', 'Banda', 'Pilibhit', 'Barabanki', 'Khurja', 'Gonda', 'Mainpuri', 'Lalitpur', 'Etah', 'Deoria', 'Ujhani', 'Ghazipur', 'Sultanpur', 'Azamgarh', 'Bijnor', 'Sahaswan', 'Basti', 'Chandausi', 'Akbarpur', 'Ballia', 'Mubarakpur', 'Tanda', 'Greater Noida', 'Shikohabad', 'Shamli', 'Baghpat', 'Kasganj', 'Auraiya', 'Kannauj', 'Mahoba', 'Hamirpur', 'Chitrakoot', 'Sonbhadra', 'Kushinagar', 'Maharajganj', 'Siddharthnagar', 'Balrampur', 'Shravasti', 'Ambedkar Nagar', 'Amethi', 'Kaushambi', 'Pratapgarh', 'Chandauli', 'Bhadohi', 'Sant Kabir Nagar', 'Faizabad', 'Jalaun', 'Gautam Buddha Nagar', 'Budaun', 'Kanpur Dehat', 'Rae Bareli'],
  },
  {
    name: 'Uttarakhand', ta: 'உத்தரகாண்ட்', aliases: ['UK', 'Uttaranchal'],
    cities: ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rudrapur', 'Kashipur', 'Rishikesh', 'Nainital', 'Mussoorie', 'Almora', 'Pithoragarh', 'Pauri', 'Srinagar', 'Kotdwar', 'Tehri', 'Chamoli', 'Rudraprayag', 'Uttarkashi', 'Bageshwar', 'Champawat', 'Udham Singh Nagar', 'Sitarganj', 'Bazpur', 'Jaspur', 'Manglaur', 'Gopeshwar', 'Joshimath', 'Badrinath', 'Kedarnath', 'Ranikhet', 'Lansdowne'],
  },
  {
    name: 'West Bengal', ta: 'மேற்கு வங்காளம்', aliases: ['WB', 'Bengal', 'மேற்கு வங்கம்'],
    cities: ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Bardhaman', 'Burdwan', 'Malda', 'Baharampur', 'Habra', 'Kharagpur', 'Shantipur', 'Dankuni', 'Dhulian', 'Ranaghat', 'Haldia', 'Raiganj', 'Krishnanagar', 'Nabadwip', 'Medinipur', 'Jalpaiguri', 'Balurghat', 'Basirhat', 'Bankura', 'Chakdaha', 'Darjeeling', 'Alipurduar', 'Purulia', 'Jangipur', 'Bangaon', 'Cooch Behar', 'Bishnupur', 'Kalyani', 'Barasat', 'Hooghly', 'Birbhum', 'Suri', 'Bolpur', 'Kalimpong', 'Digha', 'Tamluk', 'Contai', 'Jhargram', 'North 24 Parganas', 'South 24 Parganas', 'Nadia', 'Murshidabad', 'Uttar Dinajpur', 'Dakshin Dinajpur', 'Paschim Medinipur', 'Purba Medinipur', 'Paschim Bardhaman', 'Purba Bardhaman'],
  },

  // ---------------- Union Territories ----------------
  {
    name: 'Andaman and Nicobar Islands', ta: 'அந்தமான் நிக்கோபார் தீவுகள்', aliases: ['Andaman', 'Nicobar', 'A&N', 'அந்தமான்'],
    cities: ['Port Blair', 'Diglipur', 'Mayabunder', 'Rangat', 'Havelock Island', 'Neil Island', 'Car Nicobar', 'Campbell Bay', 'Little Andaman', 'Bamboo Flat', 'Wandoor', 'Ferrargunj', 'Hut Bay', 'Nancowry'],
  },
  {
    name: 'Chandigarh', ta: 'சண்டிகர்', aliases: ['CH'],
    cities: ['Chandigarh', 'Manimajra', 'Sector 17', 'Sector 22', 'Industrial Area', 'Mani Majra'],
  },
  {
    name: 'Dadra and Nagar Haveli and Daman and Diu', ta: 'தாத்ரா நகர் ஹவேலி மற்றும் டாமன் டியு', aliases: ['DNHDD', 'Daman', 'Diu', 'Dadra', 'Nagar Haveli', 'Silvassa'],
    cities: ['Silvassa', 'Daman', 'Diu', 'Amli', 'Naroli', 'Khanvel', 'Dunetha', 'Moti Daman', 'Nani Daman', 'Kachigam', 'Vapi Road'],
  },
  {
    name: 'Delhi', ta: 'டெல்லி', aliases: ['NCT', 'New Delhi', 'NCR', 'தில்லி', 'Delhi NCR'],
    cities: ['New Delhi', 'Delhi', 'Dwarka', 'Rohini', 'Saket', 'Karol Bagh', 'Lajpat Nagar', 'Connaught Place', 'Janakpuri', 'Pitampura', 'Vasant Kunj', 'Mayur Vihar', 'Okhla', 'Najafgarh', 'Narela', 'Shahdara', 'Preet Vihar', 'Laxmi Nagar', 'Nehru Place', 'Chandni Chowk', 'Vikaspuri', 'Uttam Nagar', 'Tilak Nagar', 'Mehrauli', 'Chhatarpur'],
  },
  {
    name: 'Jammu and Kashmir', ta: 'ஜம்மு காஷ்மீர்', aliases: ['J&K', 'JK', 'Kashmir', 'Jammu'],
    cities: ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla', 'Sopore', 'Kathua', 'Udhampur', 'Punch', 'Rajouri', 'Kupwara', 'Budgam', 'Pulwama', 'Shopian', 'Kulgam', 'Bandipora', 'Ganderbal', 'Doda', 'Kishtwar', 'Ramban', 'Reasi', 'Samba', 'Poonch', 'Gulmarg', 'Pahalgam', 'Katra', 'Sonamarg', 'Awantipora', 'Bijbehara'],
  },
  {
    name: 'Ladakh', ta: 'லடாக்', aliases: ['Leh Ladakh'],
    cities: ['Leh', 'Kargil', 'Nubra', 'Diskit', 'Zanskar', 'Drass', 'Khaltsi', 'Nyoma', 'Padum', 'Turtuk', 'Sakti'],
  },
  {
    name: 'Lakshadweep', ta: 'லட்சத்தீவு', aliases: ['Lakshadweep Islands', 'லட்சத்தீவுகள்'],
    cities: ['Kavaratti', 'Agatti', 'Minicoy', 'Amini', 'Andrott', 'Kalpeni', 'Kadmat', 'Kiltan', 'Chetlat', 'Bitra'],
  },
  {
    name: 'Puducherry', ta: 'புதுச்சேரி', aliases: ['Pondicherry', 'Pondy', 'PY', 'பாண்டிச்சேரி', 'புதுவை'],
    cities: ['Puducherry', 'Karaikal', 'Mahe', 'Yanam', 'Ozhukarai', 'Villianur', 'Ariyankuppam', 'Bahour', 'Nettapakkam', 'Auroville', 'Mannadipet', 'Thirunallar', 'Kurumbapet'],
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// lower-case, remove punctuation/extra spaces so "Andhra-Pradesh", "andhra  pradesh" all match
const norm = (s = '') =>
  String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();

const uniq = (arr) => Array.from(new Set(arr));

// flat list: [{ name, state }]  (duplicates inside a state removed)
export const ALL_CITIES = INDIA_LOCATIONS.flatMap((st) =>
  uniq(st.cities).map((c) => ({ name: c, state: st.name }))
);

export const getStateNames = () => INDIA_LOCATIONS.map((s) => s.name);

export const getCitiesOfState = (stateName) => {
  const st = INDIA_LOCATIONS.find((s) => norm(s.name) === norm(stateName));
  return st ? uniq(st.cities).map((c) => ({ name: c, state: st.name })) : [];
};

// Does the query match a state (name / Tamil name / alias)?
const matchStates = (q) => {
  if (!q) return [];
  return INDIA_LOCATIONS.filter((st) => {
    const names = [st.name, st.ta, ...(st.aliases || [])].map(norm);
    return names.some((n) => n === q || (q.length >= 3 && n.startsWith(q)) || (q.length >= 4 && n.includes(q)));
  });
};

/**
 * searchLocations(query)
 *  - "Andhra Pradesh" / "AP" / "ஆந்திரா"  -> all cities of Andhra Pradesh
 *  - "Guntur"                              -> city matches (with their state)
 * Returns { states: [stateName...], cities: [{ name, state }...] }
 */
export const searchLocations = (query) => {
  const q = norm(query);
  if (!q) return { states: [], cities: ALL_CITIES };

  const states = matchStates(q);
  let cities = states.flatMap((st) => uniq(st.cities).map((c) => ({ name: c, state: st.name })));

  // also include direct city-name matches (startsWith first, then includes)
  const starts = ALL_CITIES.filter((c) => norm(c.name).startsWith(q));
  const contains = ALL_CITIES.filter((c) => !norm(c.name).startsWith(q) && norm(c.name).includes(q));
  const cityMatches = [...starts, ...contains];

  const seen = new Set(cities.map((c) => `${c.name}|${c.state}`));
  cityMatches.forEach((c) => {
    const key = `${c.name}|${c.state}`;
    if (!seen.has(key)) {
      seen.add(key);
      cities.push(c);
    }
  });

  return { states: states.map((s) => s.name), cities };
};

// Popular cities shown by default on the "Select city" screen
export const POPULAR_CITIES = [
  'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tiruppur',
  'Erode', 'Tirunelveli', 'Vellore', 'Bengaluru', 'Hyderabad', 'Kochi',
  'Mumbai', 'Delhi', 'Pune', 'Kolkata', 'Ahmedabad', 'Visakhapatnam',
];