/* ==========================================================================
   IndiaPropertyHub - Central LocalStorage Data Store & Seed Data
   NOTE: Frontend prototype store using LocalStorage for demo persistence.
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'IndiaPropertyHub_v1';

  const INDIAN_STATES_AND_UTS = [
    {
      name: 'Telangana',
      type: 'State',
      districts: [
        { name: 'Rangareddy', cities: [{ name: 'Hyderabad', localities: [
          { name: 'Gachibowli', pin: '500032' },
          { name: 'HITEC City', pin: '500081' },
          { name: 'Kondapur', pin: '500084' },
          { name: 'Madhapur', pin: '500081' },
          { name: 'Banjara Hills', pin: '500034' },
          { name: 'Jubilee Hills', pin: '500033' }
        ] }] },
        { name: 'Medchal-Malkajgiri', cities: [{ name: 'Hyderabad', localities: [
          { name: 'Kompally', pin: '500014' },
          { name: 'Uppal', pin: '500039' },
          { name: 'Miyapur', pin: '500049' }
        ] }] },
        { name: 'Warangal', cities: [{ name: 'Warangal', localities: [{ name: 'Hanamkonda', pin: '506001' }, { name: 'Kazipet', pin: '506003' }] }] }
      ]
    },
    {
      name: 'Andhra Pradesh',
      type: 'State',
      districts: [
        { name: 'NTR', cities: [{ name: 'Vijayawada', localities: [
          { name: 'Benz Circle', pin: '520010' },
          { name: 'MG Road', pin: '520002' },
          { name: 'Poranki', pin: '521137' },
          { name: 'Gannavaram', pin: '521101' }
        ] }] },
        { name: 'Visakhapatnam', cities: [{ name: 'Visakhapatnam', localities: [
          { name: 'RK Beach Road', pin: '530002' },
          { name: 'MVP Colony', pin: '530017' },
          { name: 'Madhurawada', pin: '530048' },
          { name: 'Seethammadhara', pin: '530013' }
        ] }] },
        { name: 'Guntur', cities: [{ name: 'Guntur', localities: [{ name: 'Brodipet', pin: '522002' }, { name: 'Arundelpet', pin: '522002' }] }] }
      ]
    },
    {
      name: 'Karnataka',
      type: 'State',
      districts: [
        { name: 'Bengaluru Urban', cities: [{ name: 'Bengaluru', localities: [
          { name: 'Whitefield', pin: '560066' },
          { name: 'Indiranagar', pin: '560038' },
          { name: 'Koramangala', pin: '560034' },
          { name: 'HSR Layout', pin: '560102' },
          { name: 'Hebbal', pin: '560024' },
          { name: 'Electronic City', pin: '560100' }
        ] }] },
        { name: 'Mysuru', cities: [{ name: 'Mysuru', localities: [{ name: 'Vijayanagar', pin: '570017' }, { name: 'Gokulam', pin: '570002' }] }] }
      ]
    },
    {
      name: 'Tamil Nadu',
      type: 'State',
      districts: [
        { name: 'Chennai', cities: [{ name: 'Chennai', localities: [
          { name: 'Adyar', pin: '600020' },
          { name: 'Anna Nagar', pin: '600040' },
          { name: 'Velachery', pin: '600042' },
          { name: 'OMR Sholinganallur', pin: '600119' },
          { name: 'T. Nagar', pin: '600017' }
        ] }] },
        { name: 'Coimbatore', cities: [{ name: 'Coimbatore', localities: [{ name: 'RS Puram', pin: '641002' }, { name: 'Race Course', pin: '641018' }] }] }
      ]
    },
    {
      name: 'Maharashtra',
      type: 'State',
      districts: [
        { name: 'Mumbai City', cities: [{ name: 'Mumbai', localities: [
          { name: 'Worli', pin: '400018' },
          { name: 'Bandra West', pin: '400050' },
          { name: 'Powai', pin: '400076' },
          { name: 'Lower Parel', pin: '400013' },
          { name: 'Andheri West', pin: '400053' }
        ] }] },
        { name: 'Pune', cities: [{ name: 'Pune', localities: [
          { name: 'Hinjewadi', pin: '411057' },
          { name: 'Baner', pin: '411045' },
          { name: 'Kothrud', pin: '411038' },
          { name: 'Kharadi', pin: '411014' }
        ] }] },
        { name: 'Nagpur', cities: [{ name: 'Nagpur', localities: [{ name: 'Dharampeth', pin: '440010' }] }] }
      ]
    },
    {
      name: 'Delhi',
      type: 'Union Territory',
      districts: [
        { name: 'South Delhi', cities: [{ name: 'Delhi', localities: [
          { name: 'Saket', pin: '110017' },
          { name: 'Vasant Vihar', pin: '110057' },
          { name: 'Greater Kailash', pin: '110048' },
          { name: 'Dwarka', pin: '110075' }
        ] }] }
      ]
    },
    {
      name: 'Haryana',
      type: 'State',
      districts: [
        { name: 'Gurugram', cities: [{ name: 'Delhi NCR', localities: [
          { name: 'DLF Phase 4', pin: '122002' },
          { name: 'Golf Course Road', pin: '122009' },
          { name: 'Sohna Road', pin: '122018' }
        ] }] }
      ]
    },
    {
      name: 'Uttar Pradesh',
      type: 'State',
      districts: [
        { name: 'Gautam Buddha Nagar', cities: [{ name: 'Delhi NCR', localities: [
          { name: 'Noida Sector 62', pin: '201309' },
          { name: 'Noida Expressway', pin: '201304' }
        ] }] },
        { name: 'Lucknow', cities: [{ name: 'Lucknow', localities: [{ name: 'Gomti Nagar', pin: '226010' }] }] }
      ]
    },
    {
      name: 'West Bengal',
      type: 'State',
      districts: [
        { name: 'Kolkata', cities: [{ name: 'Kolkata', localities: [
          { name: 'Salt Lake Sector V', pin: '700091' },
          { name: 'New Town', pin: '700156' },
          { name: 'Ballygunge', pin: '700019' }
        ] }] }
      ]
    },
    {
      name: 'Gujarat',
      type: 'State',
      districts: [
        { name: 'Ahmedabad', cities: [{ name: 'Ahmedabad', localities: [
          { name: 'SG Highway', pin: '380054' },
          { name: 'Satellite', pin: '380015' },
          { name: 'Prahlad Nagar', pin: '380015' }
        ] }] },
        { name: 'Surat', cities: [{ name: 'Surat', localities: [{ name: 'Vesu', pin: '395007' }] }] }
      ]
    },
    {
      name: 'Kerala',
      type: 'State',
      districts: [
        { name: 'Ernakulam', cities: [{ name: 'Kochi', localities: [
          { name: 'Marine Drive', pin: '682031' },
          { name: 'Kakkanad', pin: '682030' },
          { name: 'Edappally', pin: '682024' }
        ] }] },
        { name: 'Thiruvananthapuram', cities: [{ name: 'Thiruvananthapuram', localities: [{ name: 'Kowdiar', pin: '695003' }] }] }
      ]
    },
    {
      name: 'Rajasthan',
      type: 'State',
      districts: [
        { name: 'Jaipur', cities: [{ name: 'Jaipur', localities: [
          { name: 'Vaishali Nagar', pin: '302021' },
          { name: 'Malviya Nagar', pin: '302017' },
          { name: 'C-Scheme', pin: '302001' }
        ] }] }
      ]
    },
    // Remaining Indian States & UTs for nationwide support
    { name: 'Arunachal Pradesh', type: 'State', districts: [{ name: 'Papum Pare', cities: [{ name: 'Itanagar', localities: [{ name: 'Naharlagun', pin: '791110' }] }] }] },
    { name: 'Assam', type: 'State', districts: [{ name: 'Kamrup Metropolitan', cities: [{ name: 'Guwahati', localities: [{ name: 'GS Road', pin: '781005' }] }] }] },
    { name: 'Bihar', type: 'State', districts: [{ name: 'Patna', cities: [{ name: 'Patna', localities: [{ name: 'Boring Road', pin: '800001' }] }] }] },
    { name: 'Chhattisgarh', type: 'State', districts: [{ name: 'Raipur', cities: [{ name: 'Raipur', localities: [{ name: 'Shankar Nagar', pin: '492007' }] }] }] },
    { name: 'Goa', type: 'State', districts: [{ name: 'North Goa', cities: [{ name: 'Panaji', localities: [{ name: 'Dona Paula', pin: '403004' }] }] }] },
    { name: 'Himachal Pradesh', type: 'State', districts: [{ name: 'Shimla', cities: [{ name: 'Shimla', localities: [{ name: 'Chotta Shimla', pin: '171002' }] }] }] },
    { name: 'Jharkhand', type: 'State', districts: [{ name: 'Ranchi', cities: [{ name: 'Ranchi', localities: [{ name: 'Lalpur', pin: '834001' }] }] }] },
    { name: 'Madhya Pradesh', type: 'State', districts: [{ name: 'Indore', cities: [{ name: 'Indore', localities: [{ name: 'Vijay Nagar', pin: '452010' }] }] }] },
    { name: 'Manipur', type: 'State', districts: [{ name: 'Imphal West', cities: [{ name: 'Imphal', localities: [{ name: 'Lamphelpat', pin: '795004' }] }] }] },
    { name: 'Meghalaya', type: 'State', districts: [{ name: 'East Khasi Hills', cities: [{ name: 'Shillong', localities: [{ name: 'Laitumkhrah', pin: '793003' }] }] }] },
    { name: 'Mizoram', type: 'State', districts: [{ name: 'Aizawl', cities: [{ name: 'Aizawl', localities: [{ name: 'Zarkawt', pin: '796001' }] }] }] },
    { name: 'Nagaland', type: 'State', districts: [{ name: 'Kohima', cities: [{ name: 'Kohima', localities: [{ name: 'High School Colony', pin: '797001' }] }] }] },
    { name: 'Odisha', type: 'State', districts: [{ name: 'Khordha', cities: [{ name: 'Bhubaneswar', localities: [{ name: 'Patia', pin: '751024' }] }] }] },
    { name: 'Punjab', type: 'State', districts: [{ name: 'SAS Nagar', cities: [{ name: 'Mohali', localities: [{ name: 'Sector 70', pin: '160071' }] }] }] },
    { name: 'Sikkim', type: 'State', districts: [{ name: 'Gangtok', cities: [{ name: 'Gangtok', localities: [{ name: 'Tadong', pin: '737102' }] }] }] },
    { name: 'Tripura', type: 'State', districts: [{ name: 'West Tripura', cities: [{ name: 'Agartala', localities: [{ name: 'Krishnanagar', pin: '799001' }] }] }] },
    { name: 'Uttarakhand', type: 'State', districts: [{ name: 'Dehradun', cities: [{ name: 'Dehradun', localities: [{ name: 'Rajpur Road', pin: '248001' }] }] }] },
    { name: 'Andaman and Nicobar Islands', type: 'Union Territory', districts: [{ name: 'South Andaman', cities: [{ name: 'Sri Vijaya Puram', localities: [{ name: 'Aberdeen Bazaar', pin: '744101' }] }] }] },
    { name: 'Chandigarh', type: 'Union Territory', districts: [{ name: 'Chandigarh', cities: [{ name: 'Chandigarh', localities: [{ name: 'Sector 17', pin: '160017' }] }] }] },
    { name: 'Dadra and Nagar Haveli and Daman and Diu', type: 'Union Territory', districts: [{ name: 'Daman', cities: [{ name: 'Daman', localities: [{ name: 'Nani Daman', pin: '396210' }] }] }] },
    { name: 'Jammu and Kashmir', type: 'Union Territory', districts: [{ name: 'Srinagar', cities: [{ name: 'Srinagar', localities: [{ name: 'Rajbagh', pin: '190008' }] }] }] },
    { name: 'Ladakh', type: 'Union Territory', districts: [{ name: 'Leh', cities: [{ name: 'Leh', localities: [{ name: 'Main Bazaar', pin: '194101' }] }] }] },
    { name: 'Lakshadweep', type: 'Union Territory', districts: [{ name: 'Lakshadweep', cities: [{ name: 'Kavaratti', localities: [{ name: 'Kavaratti Island', pin: '682555' }] }] }] },
    { name: 'Puducherry', type: 'Union Territory', districts: [{ name: 'Puducherry', cities: [{ name: 'Puducherry', localities: [{ name: 'White Town', pin: '605001' }] }] }] }
  ];

  const SEED_PROPERTIES = [
    {
      id: 'IPH-10001',
      title: '3 BHK Luxury Apartment in Gachibowli',
      category: 'Buy',
      type: 'Apartment',
      price: 8500000,
      priceType: 'sale',
      negotiable: true,
      maintenance: 4200,
      deposit: 0,
      state: 'Telangana',
      district: 'Rangareddy',
      city: 'Hyderabad',
      locality: 'Gachibowli',
      pin: '500032',
      address: 'Financial District Main Road, Near ISB, Gachibowli, Hyderabad - 500032',
      bhk: 3,
      bathrooms: 3,
      balconies: 2,
      area: 1750,
      carpetArea: 1420,
      areaUnit: 'Sq.ft.',
      floor: '11 of 24',
      age: '1-3 Years',
      furnishing: 'Semi-Furnished',
      possession: 'Ready to Move',
      parking: '2 Covered',
      rera: 'P02400004812',
      verified: true,
      featured: true,
      status: 'active',
      postedBy: 'Agent',
      agentId: 'AGT-101',
      ownerName: 'Raghavendra Rao (Deccan Realty)',
      ownerPhone: '+91 98490 11223',
      amenities: ['Clubhouse', 'Swimming Pool', '24x7 Security', 'Power Backup', 'Gymnasium', 'Children Play Area', 'Lift', 'EV Charging'],
      images: [
        'assets/images/properties/hyd-gachibowli-apt.jpg',
        'assets/images/banners/hero-indian-apartments.jpg',
        'assets/images/projects/hitec-skyline.jpg'
      ],
      description: 'Sample demo listing: Spacious east-facing 3 BHK residence in a premier gated community in Gachibowli, minutes away from Financial District, HITEC City, and Outer Ring Road. Features modular kitchen, vitrified flooring, wide sit-out balconies, and full clubhouse access.',
      createdAt: '2026-11-18'
    },
    {
      id: 'IPH-10002',
      title: '4 BHK Independent Villa in Kompally',
      category: 'Buy',
      type: 'Villa',
      price: 18000000,
      priceType: 'sale',
      negotiable: true,
      maintenance: 6500,
      deposit: 0,
      state: 'Telangana',
      district: 'Medchal-Malkajgiri',
      city: 'Hyderabad',
      locality: 'Kompally',
      pin: '500014',
      address: 'Palm Meadows Enclave, NH-44, Kompally, Hyderabad - 500014',
      bhk: 4,
      bathrooms: 4,
      balconies: 3,
      area: 3100,
      carpetArea: 2680,
      areaUnit: 'Sq.ft.',
      floor: 'G + 1 Duplex',
      age: 'New Construction',
      furnishing: 'Semi-Furnished',
      possession: 'Ready to Move',
      parking: '2 Covered + Lawn',
      rera: 'P02200003910',
      verified: true,
      featured: true,
      status: 'active',
      postedBy: 'Builder',
      agentId: 'AGT-101',
      ownerName: 'Sri Sai Infra Ventures',
      ownerPhone: '+91 98490 11223',
      amenities: ['Clubhouse', 'Private Garden', '24x7 Security', 'Rainwater Harvesting', 'Swimming Pool', 'Jogging Track', 'Solar Heater'],
      images: [
        'assets/images/properties/hyd-kompally-villa.jpg',
        'assets/images/properties/hyd-gachibowli-apt.jpg'
      ],
      description: 'Sample demo listing: Contemporary 4 BHK duplex villa in a serene gated villa community at Kompally. Designed with Vaastu compliance, private landscaped front yard, home office room, and seamless access to NH-44 and Jubilee Hills.',
      createdAt: '2026-11-22'
    },
    {
      id: 'IPH-10003',
      title: '2 BHK Apartment near Benz Circle, Vijayawada',
      category: 'Buy',
      type: 'Apartment',
      price: 5500000,
      priceType: 'sale',
      negotiable: true,
      maintenance: 2200,
      deposit: 0,
      state: 'Andhra Pradesh',
      district: 'NTR',
      city: 'Vijayawada',
      locality: 'Benz Circle',
      pin: '520010',
      address: 'Pinnamaneni Polyclinic Road, Benz Circle, Vijayawada - 520010',
      bhk: 2,
      bathrooms: 2,
      balconies: 2,
      area: 1180,
      carpetArea: 960,
      areaUnit: 'Sq.ft.',
      floor: '4 of 6',
      age: '1-3 Years',
      furnishing: 'Unfurnished',
      possession: 'Ready to Move',
      parking: '1 Covered',
      rera: 'P06170001842',
      verified: true,
      featured: true,
      status: 'active',
      postedBy: 'Owner',
      agentId: 'AGT-103',
      ownerName: 'Venkata Subbaiah',
      ownerPhone: '+91 98481 44556',
      amenities: ['Lift', 'Power Backup', 'CCTV Surveillance', 'Car Parking', 'Vaastu Compliant'],
      images: [
        'assets/images/properties/vja-benz-circle-apt.jpg',
        'assets/images/cities/vijayawada.jpg'
      ],
      description: 'Sample demo listing: Well-ventilated 2 BHK flat located right at the heart of Benz Circle, Vijayawada. Close to leading hospitals, schools, shopping malls, and MG Road commercial hub.',
      createdAt: '2026-11-24'
    },
    {
      id: 'IPH-10004',
      title: '3 BHK Premium Apartment in Whitefield',
      category: 'Buy',
      type: 'Apartment',
      price: 12000000,
      priceType: 'sale',
      negotiable: false,
      maintenance: 5000,
      deposit: 0,
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      city: 'Bengaluru',
      locality: 'Whitefield',
      pin: '560066',
      address: 'ITPL Main Road, Whitefield, Bengaluru - 560066',
      bhk: 3,
      bathrooms: 3,
      balconies: 2,
      area: 1920,
      carpetArea: 1580,
      areaUnit: 'Sq.ft.',
      floor: '9 of 18',
      age: 'New Construction',
      furnishing: 'Fully Furnished',
      possession: 'Ready to Move',
      parking: '2 Covered',
      rera: 'PRM/KA/RERA/1251/446/PR/210312',
      verified: true,
      featured: true,
      status: 'active',
      postedBy: 'Agent',
      agentId: 'AGT-102',
      ownerName: 'Ananya Deshmukh (Namma Homes)',
      ownerPhone: '+91 99001 77889',
      amenities: ['Clubhouse', 'Swimming Pool', 'Gymnasium', 'Metro Connectivity', '24x7 Security', 'Co-working Lounge', 'Power Backup'],
      images: [
        'assets/images/properties/blr-whitefield-apt.jpg',
        'assets/images/properties/blr-gated-community.jpg'
      ],
      description: 'Sample demo listing: Walk-to-work 3 BHK luxury apartment in Whitefield near Kadugodi Metro Station and ITPL. Equipped with modular wardrobes, Italian marble living room, and 45,000 sq.ft. clubhouse.',
      createdAt: '2026-11-26'
    },
    {
      id: 'IPH-10005',
      title: '3 BHK Sea-Facing Residence in Worli',
      category: 'Buy',
      type: 'Flat',
      price: 42500000,
      priceType: 'sale',
      negotiable: true,
      maintenance: 14000,
      deposit: 0,
      state: 'Maharashtra',
      district: 'Mumbai City',
      city: 'Mumbai',
      locality: 'Worli',
      pin: '400018',
      address: 'Dr. Annie Besant Road, Worli Sea Face, Mumbai - 400018',
      bhk: 3,
      bathrooms: 3,
      balconies: 2,
      area: 2150,
      carpetArea: 1740,
      areaUnit: 'Sq.ft.',
      floor: '28 of 45',
      age: '1-3 Years',
      furnishing: 'Fully Furnished',
      possession: 'Ready to Move',
      parking: '2 Covered',
      rera: 'P51900028412',
      verified: true,
      featured: true,
      status: 'active',
      postedBy: 'Agent',
      agentId: 'AGT-104',
      ownerName: 'Vikramaditya Kulkarni (Mumbai Skyline)',
      ownerPhone: '+91 98201 33445',
      amenities: ['Infinity Pool', 'Sea View', 'Concierge', 'Gymnasium', '24x7 Security', 'Valet Parking', 'Sky Lounge'],
      images: [
        'assets/images/properties/mum-worli-highrise.jpg',
        'assets/images/cities/mumbai.jpg'
      ],
      description: 'Sample demo listing: Iconic sea-facing 3 BHK high-rise apartment overlooking the Arabian Sea and Bandra-Worli Sea Link. Unmatched South Mumbai connectivity.',
      createdAt: '2026-11-28'
    },
    {
      id: 'IPH-10006',
      title: '3 BHK Independent House in Adyar, Chennai',
      category: 'Buy',
      type: 'Independent House',
      price: 21000000,
      priceType: 'sale',
      negotiable: true,
      maintenance: 0,
      deposit: 0,
      state: 'Tamil Nadu',
      district: 'Chennai',
      city: 'Chennai',
      locality: 'Adyar',
      pin: '600020',
      address: 'Gandhi Nagar 2nd Main Road, Adyar, Chennai - 600020',
      bhk: 3,
      bathrooms: 3,
      balconies: 2,
      area: 2450,
      carpetArea: 2100,
      areaUnit: 'Sq.ft.',
      floor: 'Independent G+1',
      age: '3-5 Years',
      furnishing: 'Semi-Furnished',
      possession: 'Ready to Move',
      parking: '2 Covered',
      rera: 'TN/29/Building/0142/2023',
      verified: true,
      featured: false,
      status: 'active',
      postedBy: 'Owner',
      agentId: 'AGT-105',
      ownerName: 'Meenakshi Sundaram',
      ownerPhone: '+91 98400 55667',
      amenities: ['Private Courtyard', 'Rainwater Harvesting', 'Solar Power', 'Borewell + Metro Water', 'Car Parking'],
      images: [
        'assets/images/properties/che-adyar-house.jpg',
        'assets/images/cities/chennai.jpg'
      ],
      description: 'Sample demo listing: Architectural South Indian independent home in leafy Adyar, Chennai. Features teak wood louvers, courtyard greenery, and close proximity to Elliot’s Beach and IIT Madras.',
      createdAt: '2026-11-29'
    },
    {
      id: 'IPH-10007',
      title: '2 BHK Furnished Flat for Rent in Kondapur',
      category: 'Rent',
      type: 'Apartment',
      price: 32000,
      priceType: 'rent',
      negotiable: false,
      maintenance: 3000,
      deposit: 64000,
      state: 'Telangana',
      district: 'Rangareddy',
      city: 'Hyderabad',
      locality: 'Kondapur',
      pin: '500084',
      address: 'Botanical Garden Road, Kondapur, Hyderabad - 500084',
      bhk: 2,
      bathrooms: 2,
      balconies: 1,
      area: 1250,
      carpetArea: 1020,
      areaUnit: 'Sq.ft.',
      floor: '6 of 12',
      age: '1-3 Years',
      furnishing: 'Fully Furnished',
      possession: 'Immediate',
      parking: '1 Covered',
      rera: 'N/A (Resale/Rent)',
      verified: true,
      featured: true,
      status: 'active',
      postedBy: 'Owner',
      agentId: 'AGT-101',
      ownerName: 'Srinivas Reddy',
      ownerPhone: '+91 98490 99881',
      amenities: ['Lift', 'Power Backup', 'Gymnasium', '24x7 Security', 'AC & Modular Kitchen'],
      images: [
        'assets/images/properties/hyd-gachibowli-apt.jpg',
        'assets/images/banners/hero-indian-apartments.jpg'
      ],
      description: 'Sample demo listing: Move-in ready fully furnished 2 BHK apartment near Google & HITEC City. Ideal for IT professionals and families.',
      createdAt: '2026-12-01'
    },
    {
      id: 'IPH-10008',
      title: '3 BHK Apartment for Rent in Indiranagar',
      category: 'Rent',
      type: 'Apartment',
      price: 68000,
      priceType: 'rent',
      negotiable: true,
      maintenance: 4500,
      deposit: 200000,
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      city: 'Bengaluru',
      locality: 'Indiranagar',
      pin: '560038',
      address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru - 560038',
      bhk: 3,
      bathrooms: 3,
      balconies: 2,
      area: 1850,
      carpetArea: 1520,
      areaUnit: 'Sq.ft.',
      floor: '5 of 8',
      age: '3-5 Years',
      furnishing: 'Semi-Furnished',
      possession: 'Immediate',
      parking: '2 Covered',
      rera: 'N/A (Rental)',
      verified: true,
      featured: false,
      status: 'active',
      postedBy: 'Agent',
      agentId: 'AGT-102',
      ownerName: 'Ananya Deshmukh (Namma Homes)',
      ownerPhone: '+91 99001 77889',
      amenities: ['Metro Connectivity', 'Power Backup', 'Lift', '24x7 Security', 'Car Parking'],
      images: [
        'assets/images/properties/blr-gated-community.jpg',
        'assets/images/properties/blr-whitefield-apt.jpg'
      ],
      description: 'Sample demo listing: Prime 3 BHK flat off 100 Feet Road, Indiranagar, 5 mins walk to Indiranagar Metro Station and top cafes.',
      createdAt: '2026-12-02'
    },
    {
      id: 'IPH-10009',
      title: 'Grade-A IT Office Space in Bagmane Tech Park',
      category: 'Commercial',
      type: 'Office Space',
      price: 240000,
      priceType: 'rent',
      negotiable: true,
      maintenance: 18000,
      deposit: 1200000,
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      city: 'Bengaluru',
      locality: 'Whitefield',
      pin: '560066',
      address: 'Outer Ring Road Corridor, Mahadevapura-Whitefield, Bengaluru - 560066',
      bhk: 0,
      bathrooms: 4,
      balconies: 0,
      area: 4200,
      carpetArea: 3650,
      areaUnit: 'Sq.ft.',
      floor: '7 of 14',
      age: '1-3 Years',
      furnishing: 'Fully Furnished',
      possession: 'Immediate',
      parking: '8 Reserved Slots',
      rera: 'PRM/KA/RERA/1251/446/PR/190814',
      verified: true,
      featured: true,
      status: 'active',
      postedBy: 'Agent',
      agentId: 'AGT-102',
      ownerName: 'Ananya Deshmukh (Namma Homes)',
      ownerPhone: '+91 99001 77889',
      amenities: ['Central AC', '100% DG Backup', 'High-Speed Elevators', 'Cafeteria', 'Conference Rooms', 'Fire NOC'],
      images: [
        'assets/images/properties/commercial-it-park.jpg',
        'assets/images/projects/hitec-skyline.jpg'
      ],
      description: 'Sample demo listing: Plug-and-play 75-seater Grade-A corporate office suite with 3 director cabins, server room, and boardroom inside a premier Bengaluru tech park.',
      createdAt: '2026-12-03'
    },
    {
      id: 'IPH-10010',
      title: 'Commercial Showroom on SG Highway, Ahmedabad',
      category: 'Commercial',
      type: 'Showroom',
      price: 34000000,
      priceType: 'sale',
      negotiable: true,
      maintenance: 8500,
      deposit: 0,
      state: 'Gujarat',
      district: 'Ahmedabad',
      city: 'Ahmedabad',
      locality: 'SG Highway',
      pin: '380054',
      address: 'Sarkhej-Gandhinagar Highway, Bodakdev Junction, Ahmedabad - 380054',
      bhk: 0,
      bathrooms: 2,
      balconies: 0,
      area: 2800,
      carpetArea: 2350,
      areaUnit: 'Sq.ft.',
      floor: 'Ground + Mezzanine',
      age: 'New Construction',
      furnishing: 'Bare Shell',
      possession: 'Ready to Move',
      parking: '6 Dedicated',
      rera: 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/CAA08112',
      verified: true,
      featured: false,
      status: 'active',
      postedBy: 'Builder',
      agentId: 'AGT-104',
      ownerName: 'Navaratna Commercial Group',
      ownerPhone: '+91 98250 66778',
      amenities: ['Main Road Facing', 'Glass Facade', 'Visitor Parking', '24x7 Security', 'Power Backup'],
      images: [
        'assets/images/properties/commercial-it-park.jpg',
        'assets/images/cities/ahmedabad.jpg'
      ],
      description: 'Sample demo listing: High-visibility double-height retail showroom directly facing SG Highway, ideal for automobile, electronics, or flagship banking branches.',
      createdAt: '2026-12-04'
    },
    {
      id: 'IPH-10011',
      title: 'CRDA Approved Residential Plot in Poranki, Vijayawada',
      category: 'Plots & Land',
      type: 'Residential Plot',
      price: 4400000,
      priceType: 'sale',
      negotiable: true,
      maintenance: 800,
      deposit: 0,
      state: 'Andhra Pradesh',
      district: 'NTR',
      city: 'Vijayawada',
      locality: 'Poranki',
      pin: '521137',
      address: 'Bandar Road Layout, Poranki, Vijayawada - 521137',
      bhk: 0,
      bathrooms: 0,
      balconies: 0,
      area: 220,
      carpetArea: 220,
      areaUnit: 'Sq.yd.',
      floor: 'Corner Plot',
      age: 'New Layout',
      furnishing: 'Unfurnished',
      possession: 'Immediate',
      parking: 'Open',
      rera: 'APCRDA/LP/2025/0419',
      verified: true,
      featured: true,
      status: 'active',
      postedBy: 'Agent',
      agentId: 'AGT-103',
      ownerName: 'Krishna Valley Developers',
      ownerPhone: '+91 98481 44556',
      amenities: ['40ft BT Roads', 'Underground Drainage', 'Avenue Plantation', 'Compound Wall', 'Street Lights', 'Children Park'],
      images: [
        'assets/images/properties/blr-gated-community.jpg',
        'assets/images/cities/vijayawada.jpg'
      ],
      description: 'Sample demo listing: Clear-title CRDA approved east-facing residential plot with 40-feet blacktop road, avenue trees, and immediate registration.',
      createdAt: '2026-12-05'
    },
    {
      id: 'IPH-10012',
      title: 'Beach-Corridor Residential Plot in Madhurawada, Vizag',
      category: 'Plots & Land',
      type: 'Residential Plot',
      price: 6200000,
      priceType: 'sale',
      negotiable: true,
      maintenance: 1000,
      deposit: 0,
      state: 'Andhra Pradesh',
      district: 'Visakhapatnam',
      city: 'Visakhapatnam',
      locality: 'Madhurawada',
      pin: '530048',
      address: 'PM Palem - IT SEZ Link Road, Madhurawada, Visakhapatnam - 530048',
      bhk: 0,
      bathrooms: 0,
      balconies: 0,
      area: 267,
      carpetArea: 267,
      areaUnit: 'Sq.yd.',
      floor: 'Plot #42',
      age: 'New Layout',
      furnishing: 'Unfurnished',
      possession: 'Immediate',
      parking: 'Open',
      rera: 'VMRDA/LP/2025/1182',
      verified: true,
      featured: false,
      status: 'active',
      postedBy: 'Builder',
      agentId: 'AGT-103',
      ownerName: 'Coastal Horizon Estates',
      ownerPhone: '+91 98481 44556',
      amenities: ['VMRDA Approved', 'Gated Arch', '24x7 Security', 'Avenue Plantation', 'Overhead Water Tank'],
      images: [
        'assets/images/cities/visakhapatnam.jpg',
        'assets/images/properties/blr-gated-community.jpg'
      ],
      description: 'Sample demo listing: Prime VMRDA approved residential plot near Rushikonda IT Park and NH-16 in fast-appreciating Madhurawada.',
      createdAt: '2026-12-06'
    },
    {
      id: 'IPH-10013',
      title: '3 BHK Smart Residence in DLF Phase 4, Gurugram',
      category: 'New Projects',
      type: 'Apartment',
      price: 26500000,
      priceType: 'sale',
      negotiable: false,
      maintenance: 7500,
      deposit: 0,
      state: 'Haryana',
      district: 'Gurugram',
      city: 'Delhi NCR',
      locality: 'DLF Phase 4',
      pin: '122002',
      address: 'Galleria Boulevard, DLF Phase 4, Gurugram, Delhi NCR - 122002',
      bhk: 3,
      bathrooms: 4,
      balconies: 3,
      area: 2400,
      carpetArea: 1960,
      areaUnit: 'Sq.ft.',
      floor: '14 of 30',
      age: 'Under Construction',
      furnishing: 'Semi-Furnished',
      possession: 'Dec 2027',
      parking: '2 Covered',
      rera: 'RC/REP/HARERA/GGM/712/444/2025',
      verified: true,
      featured: true,
      status: 'active',
      postedBy: 'Builder',
      agentId: 'AGT-106',
      ownerName: 'Aarav Urban Infra',
      ownerPhone: '+91 98110 22334',
      amenities: ['Smart Home Automation', 'Clubhouse', 'Indoor Heated Pool', 'EV Charging', '3-Tier Security', 'Concierge'],
      images: [
        'assets/images/properties/gurugram-essel-apt.jpg',
        'assets/images/cities/delhi-ncr.jpg'
      ],
      description: 'Sample demo listing: New-launch ultra-luxury 3 BHK + Servant room tower in DLF Phase 4 with Rapid Metro connectivity and Golf Course Road access.',
      createdAt: '2026-12-07'
    },
    {
      id: 'IPH-10014',
      title: '2 BHK IT-Corridor Flat in Hinjewadi Phase 2, Pune',
      category: 'Buy',
      type: 'Apartment',
      price: 7200000,
      priceType: 'sale',
      negotiable: true,
      maintenance: 2800,
      deposit: 0,
      state: 'Maharashtra',
      district: 'Pune',
      city: 'Pune',
      locality: 'Hinjewadi',
      pin: '411057',
      address: 'Rajiv Gandhi Infotech Park Phase 2, Hinjewadi, Pune - 411057',
      bhk: 2,
      bathrooms: 2,
      balconies: 2,
      area: 1120,
      carpetArea: 890,
      areaUnit: 'Sq.ft.',
      floor: '8 of 16',
      age: 'New Construction',
      furnishing: 'Unfurnished',
      possession: 'Ready to Move',
      parking: '1 Covered',
      rera: 'P52100049210',
      verified: true,
      featured: false,
      status: 'active',
      postedBy: 'Agent',
      agentId: 'AGT-104',
      ownerName: 'Vikramaditya Kulkarni',
      ownerPhone: '+91 98201 33445',
      amenities: ['Clubhouse', 'Swimming Pool', 'Gymnasium', 'Jogging Track', '24x7 Security'],
      images: [
        'assets/images/cities/pune.jpg',
        'assets/images/properties/hyd-gachibowli-apt.jpg'
      ],
      description: 'Sample demo listing: Hill-view 2 BHK apartment in Hinjewadi Phase 2 with proximity to Infosys, Wipro, and upcoming Pune Metro Line 3.',
      createdAt: '2026-12-08'
    },
    {
      id: 'IPH-10015',
      title: '3 BHK Backwater View Apartment in Marine Drive, Kochi',
      category: 'Buy',
      type: 'Apartment',
      price: 13500000,
      priceType: 'sale',
      negotiable: true,
      maintenance: 4800,
      deposit: 0,
      state: 'Kerala',
      district: 'Ernakulam',
      city: 'Kochi',
      locality: 'Marine Drive',
      pin: '682031',
      address: 'Shanmugham Road, Marine Drive, Kochi - 682031',
      bhk: 3,
      bathrooms: 3,
      balconies: 2,
      area: 1880,
      carpetArea: 1540,
      areaUnit: 'Sq.ft.',
      floor: '12 of 20',
      age: '1-3 Years',
      furnishing: 'Semi-Furnished',
      possession: 'Ready to Move',
      parking: '2 Covered',
      rera: 'K-RERA/PRJ/ERN/098/2024',
      verified: true,
      featured: false,
      status: 'active',
      postedBy: 'Agent',
      agentId: 'AGT-105',
      ownerName: 'Malabar Coastal Homes',
      ownerPhone: '+91 98470 11229',
      amenities: ['Waterfront View', 'Swimming Pool', 'Clubhouse', 'Power Backup', '24x7 Security'],
      images: [
        'assets/images/cities/kochi.jpg',
        'assets/images/properties/mum-worli-highrise.jpg'
      ],
      description: 'Sample demo listing: Panoramic Kochi backwaters-facing 3 BHK flat right on Marine Drive promenade.',
      createdAt: '2026-12-09'
    },
    {
      id: 'IPH-10016',
      title: '3 BHK Heritage-Style Villa in Vaishali Nagar, Jaipur',
      category: 'Buy',
      type: 'Villa',
      price: 14500000,
      priceType: 'sale',
      negotiable: true,
      maintenance: 2500,
      deposit: 0,
      state: 'Rajasthan',
      district: 'Jaipur',
      city: 'Jaipur',
      locality: 'Vaishali Nagar',
      pin: '302021',
      address: 'Amrapali Marg, Vaishali Nagar, Jaipur - 302021',
      bhk: 3,
      bathrooms: 4,
      balconies: 2,
      area: 2600,
      carpetArea: 2200,
      areaUnit: 'Sq.ft.',
      floor: 'Duplex Villa',
      age: 'New Construction',
      furnishing: 'Fully Furnished',
      possession: 'Ready to Move',
      parking: '2 Covered',
      rera: 'RAJ/P/2024/2890',
      verified: false,
      featured: false,
      status: 'pending',
      postedBy: 'Owner',
      agentId: 'AGT-106',
      ownerName: 'Rajvardhan Singh Rathore',
      ownerPhone: '+91 98290 77665',
      amenities: ['Private Terrace', 'Modular Kitchen', '24x7 Security', 'Car Parking', 'Solar Heater'],
      images: [
        'assets/images/properties/hyd-kompally-villa.jpg',
        'assets/images/cities/jaipur.jpg'
      ],
      description: 'Sample demo listing (Pending Admin Approval): Sandstone-accented 3 BHK modern villa in Vaishali Nagar, Jaipur with terrace garden.',
      createdAt: '2026-12-10'
    }
  ];

  const SEED_CITIES = [
    { name: 'Hyderabad', state: 'Telangana', count: '1,480+ Properties', image: 'assets/images/cities/hyderabad.jpg', tagline: 'HITEC City, Gachibowli & Kompally' },
    { name: 'Bengaluru', state: 'Karnataka', count: '1,920+ Properties', image: 'assets/images/cities/bengaluru.jpg', tagline: 'Whitefield, Indiranagar & Koramangala' },
    { name: 'Chennai', state: 'Tamil Nadu', count: '1,150+ Properties', image: 'assets/images/cities/chennai.jpg', tagline: 'Adyar, OMR & Anna Nagar' },
    { name: 'Mumbai', state: 'Maharashtra', count: '2,340+ Properties', image: 'assets/images/cities/mumbai.jpg', tagline: 'Worli, Bandra & Powai' },
    { name: 'Pune', state: 'Maharashtra', count: '1,290+ Properties', image: 'assets/images/cities/pune.jpg', tagline: 'Hinjewadi, Baner & Kharadi' },
    { name: 'Delhi NCR', state: 'Haryana', count: '2,110+ Properties', image: 'assets/images/cities/delhi-ncr.jpg', tagline: 'Gurugram, Noida & South Delhi' },
    { name: 'Vijayawada', state: 'Andhra Pradesh', count: '640+ Properties', image: 'assets/images/cities/vijayawada.jpg', tagline: 'Benz Circle, MG Road & Poranki' },
    { name: 'Visakhapatnam', state: 'Andhra Pradesh', count: '710+ Properties', image: 'assets/images/cities/visakhapatnam.jpg', tagline: 'RK Beach, MVP Colony & Madhurawada' },
    { name: 'Kolkata', state: 'West Bengal', count: '980+ Properties', image: 'assets/images/cities/kolkata.jpg', tagline: 'Salt Lake, New Town & Ballygunge' },
    { name: 'Ahmedabad', state: 'Gujarat', count: '870+ Properties', image: 'assets/images/cities/ahmedabad.jpg', tagline: 'SG Highway, Satellite & Prahlad Nagar' },
    { name: 'Kochi', state: 'Kerala', count: '590+ Properties', image: 'assets/images/cities/kochi.jpg', tagline: 'Marine Drive, Kakkanad & Edappally' },
    { name: 'Jaipur', state: 'Rajasthan', count: '680+ Properties', image: 'assets/images/cities/jaipur.jpg', tagline: 'Vaishali Nagar, Malviya Nagar & C-Scheme' }
  ];

  const SEED_PROJECTS = [
    {
      id: 'PRJ-01',
      name: 'Deccan Crest Residences',
      builder: 'Sri Sai Infra Ventures',
      city: 'Hyderabad',
      location: 'Financial District, Gachibowli, Hyderabad',
      priceRange: '₹85 Lakhs – ₹1.95 Crore',
      config: '2, 3 & 4 BHK Luxury Apartments',
      possession: 'Dec 2026',
      rera: 'P02400004812',
      image: 'assets/images/projects/hitec-skyline.jpg'
    },
    {
      id: 'PRJ-02',
      name: 'Prestige Eastgate Enclave',
      builder: 'Prestige Urban Developers',
      city: 'Bengaluru',
      location: 'ITPL Main Road, Whitefield, Bengaluru',
      priceRange: '₹1.15 Crore – ₹2.40 Crore',
      config: '3 & 4 BHK Smart Sky Residences',
      possession: 'Ready to Move',
      rera: 'PRM/KA/RERA/1251/446/PR/210312',
      image: 'assets/images/properties/blr-whitefield-apt.jpg'
    },
    {
      id: 'PRJ-03',
      name: 'Worli Horizon Sea Towers',
      builder: 'Oberoi & Skyline Consortium',
      city: 'Mumbai',
      location: 'Worli Sea Face, South Mumbai',
      priceRange: '₹4.10 Crore – ₹8.50 Crore',
      config: '3 & 4 BHK Sea-Facing Residences',
      possession: 'Mar 2027',
      rera: 'P51900028412',
      image: 'assets/images/properties/mum-worli-highrise.jpg'
    },
    {
      id: 'PRJ-04',
      name: 'Krishna Greens Gated Villas',
      builder: 'Amaravati Infra Group',
      city: 'Vijayawada',
      location: 'Poranki – Benz Circle Corridor, Vijayawada',
      priceRange: '₹55 Lakhs – ₹1.35 Crore',
      config: '2 & 3 BHK Apartments & Plots',
      possession: 'Ready to Move',
      rera: 'P06170001842',
      image: 'assets/images/properties/vja-benz-circle-apt.jpg'
    },
    {
      id: 'PRJ-05',
      name: 'Coromandel Courtyard Homes',
      builder: 'Dakshin Heritage Builders',
      city: 'Chennai',
      location: 'Adyar – OMR Link, Chennai',
      priceRange: '₹1.45 Crore – ₹2.80 Crore',
      config: '3 & 4 BHK Boutique Villas',
      possession: 'Jun 2027',
      rera: 'TN/29/Building/0142/2023',
      image: 'assets/images/properties/che-adyar-house.jpg'
    },
    {
      id: 'PRJ-06',
      name: 'Aravalli Skyview Residences',
      builder: 'Aarav Urban Infra',
      city: 'Delhi NCR',
      location: 'DLF Phase 4, Gurugram',
      priceRange: '₹2.30 Crore – ₹4.50 Crore',
      config: '3 & 4 BHK High-Rise Suites',
      possession: 'Dec 2027',
      rera: 'RC/REP/HARERA/GGM/712/444/2025',
      image: 'assets/images/properties/gurugram-essel-apt.jpg'
    }
  ];

  const SEED_AGENTS = [
    {
      id: 'AGT-101',
      name: 'Raghavendra Rao',
      company: 'Deccan Realty Advisors',
      city: 'Hyderabad',
      state: 'Telangana',
      phone: '+91 98490 11223',
      email: 'raghav@deccanrealty.in',
      rera: 'A02400001982',
      experience: '11 Years',
      rating: 4.9,
      dealsClosed: 148,
      status: 'verified',
      speciality: 'Gachibowli, HITEC City & Kompally Villas'
    },
    {
      id: 'AGT-102',
      name: 'Ananya Deshmukh',
      company: 'Namma Homes Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      phone: '+91 99001 77889',
      email: 'ananya@nammahomes.in',
      rera: 'PRM/KA/RERA/1251/446/AG/190221',
      experience: '9 Years',
      rating: 4.8,
      dealsClosed: 132,
      status: 'verified',
      speciality: 'Whitefield, Indiranagar & Grade-A Commercial'
    },
    {
      id: 'AGT-103',
      name: 'Sai Kiran Chowdary',
      company: 'Coastal & Capital Properties',
      city: 'Vijayawada',
      state: 'Andhra Pradesh',
      phone: '+91 98481 44556',
      email: 'saikiran@coastalcapital.in',
      rera: 'AP/RERA/AG/2023/00412',
      experience: '8 Years',
      rating: 4.8,
      dealsClosed: 96,
      status: 'verified',
      speciality: 'Vijayawada Benz Circle, Poranki & Vizag Plots'
    },
    {
      id: 'AGT-104',
      name: 'Vikramaditya Kulkarni',
      company: 'WestCoast Luxury Realty',
      city: 'Mumbai',
      state: 'Maharashtra',
      phone: '+91 98201 33445',
      email: 'vikram@westcoastrealty.in',
      rera: 'A51900014820',
      experience: '14 Years',
      rating: 4.9,
      dealsClosed: 210,
      status: 'verified',
      speciality: 'South Mumbai, Bandra & Pune IT Corridor'
    },
    {
      id: 'AGT-105',
      name: 'Meenakshi Sundaram',
      company: 'Coromandel Estates',
      city: 'Chennai',
      state: 'Tamil Nadu',
      phone: '+91 98400 55667',
      email: 'meenakshi@coromandelestates.in',
      rera: 'TN/Agent/0321/2022',
      experience: '10 Years',
      rating: 4.7,
      dealsClosed: 89,
      status: 'verified',
      speciality: 'Adyar, Anna Nagar & Kochi Waterfront'
    },
    {
      id: 'AGT-106',
      name: 'Aarav Malhotra',
      company: 'NCR Premier Estates',
      city: 'Delhi NCR',
      state: 'Haryana',
      phone: '+91 98110 22334',
      email: 'aarav@ncrpremier.in',
      rera: 'RC/HARERA/GGM/1892/2023',
      experience: '7 Years',
      rating: 4.6,
      dealsClosed: 64,
      status: 'pending',
      speciality: 'Gurugram Golf Course Road & Jaipur Villas'
    }
  ];

  const SEED_USERS = [
    {
      id: 'USR-CUST-1',
      name: 'Karthik Sharma',
      email: 'customer@indiapropertyhub.in',
      phone: '+91 98765 43210',
      password: 'DemoUser@123',
      role: 'customer',
      city: 'Hyderabad',
      state: 'Telangana',
      status: 'active',
      joinedAt: '12-09-2026'
    },
    {
      id: 'USR-AGENT-1',
      name: 'Raghavendra Rao',
      email: 'agent@indiapropertyhub.in',
      phone: '+91 98490 11223',
      password: 'DemoAgent@123',
      role: 'agent',
      accountType: 'Agent',
      businessName: 'Deccan Realty Advisors',
      city: 'Hyderabad',
      state: 'Telangana',
      rera: 'A02400001982',
      status: 'active',
      plan: 'Growth Pro',
      joinedAt: '05-06-2026'
    },
    {
      id: 'USR-ADMIN-1',
      name: 'Super Admin (IndiaPropertyHub)',
      email: 'admin@indiapropertyhub.in',
      phone: '+91 90000 10001',
      password: 'DemoAdmin@123',
      role: 'admin',
      city: 'Hyderabad',
      state: 'Telangana',
      status: 'active',
      joinedAt: '01-01-2026'
    },
    {
      id: 'USR-CUST-2',
      name: 'Priya Nair',
      email: 'priya.nair@example.in',
      phone: '+91 98950 12345',
      password: 'DemoUser@123',
      role: 'customer',
      city: 'Kochi',
      state: 'Kerala',
      status: 'active',
      joinedAt: '28-10-2026'
    }
  ];

  const SEED_ENQUIRIES = [
    {
      id: 'ENQ-501',
      propertyId: 'IPH-10001',
      propertyTitle: '3 BHK Luxury Apartment in Gachibowli',
      city: 'Hyderabad',
      customerName: 'Karthik Sharma',
      customerEmail: 'customer@indiapropertyhub.in',
      customerPhone: '+91 98765 43210',
      agentId: 'AGT-101',
      message: 'Interested in the 11th floor east-facing unit. Is home loan pre-approved by SBI/HDFC?',
      status: 'Interested',
      note: 'Shared floor plan and SBI approval letter via WhatsApp.',
      date: '08-12-2026'
    },
    {
      id: 'ENQ-502',
      propertyId: 'IPH-10004',
      propertyTitle: '3 BHK Premium Apartment in Whitefield',
      city: 'Bengaluru',
      customerName: 'Priya Nair',
      customerEmail: 'priya.nair@example.in',
      customerPhone: '+91 98950 12345',
      agentId: 'AGT-102',
      message: 'Looking for immediate possession near Kadugodi Metro.',
      status: 'Site Visit Scheduled',
      note: 'Visit confirmed for Saturday 11:00 AM.',
      date: '09-12-2026'
    },
    {
      id: 'ENQ-503',
      propertyId: 'IPH-10003',
      propertyTitle: '2 BHK Apartment near Benz Circle, Vijayawada',
      city: 'Vijayawada',
      customerName: 'Suresh Babu',
      customerEmail: 'suresh.b@example.in',
      customerPhone: '+91 94401 22331',
      agentId: 'AGT-103',
      message: 'Please share final negotiable price and car parking details.',
      status: 'New',
      note: '',
      date: '11-12-2026'
    }
  ];

  const SEED_VISITS = [
    {
      id: 'VST-301',
      propertyId: 'IPH-10001',
      propertyTitle: '3 BHK Luxury Apartment in Gachibowli',
      customerName: 'Karthik Sharma',
      customerPhone: '+91 98765 43210',
      agentId: 'AGT-101',
      visitDate: '14-12-2026',
      timeSlot: '11:00 AM - 12:00 PM',
      status: 'confirmed',
      notes: 'Family visit with parents'
    },
    {
      id: 'VST-302',
      propertyId: 'IPH-10004',
      propertyTitle: '3 BHK Premium Apartment in Whitefield',
      customerName: 'Priya Nair',
      customerPhone: '+91 98950 12345',
      agentId: 'AGT-102',
      visitDate: '15-12-2026',
      timeSlot: '04:00 PM - 05:00 PM',
      status: 'pending',
      notes: 'Checking clubhouse and metro walkability'
    }
  ];

  const SEED_SUBSCRIPTIONS = [
    { id: 'SUB-1', name: 'Starter Owner', price: 0, duration: '30 Days', listingsLimit: 2, featuredSlots: 0, badge: 'Free', features: ['Up to 2 Active Listings', 'Standard Search Visibility', 'Basic Enquiry Alerts'] },
    { id: 'SUB-2', name: 'Growth Pro Agent', price: 2999, duration: '90 Days', listingsLimit: 20, featuredSlots: 4, badge: 'Popular', features: ['Up to 20 Active Listings', '4 Featured Badges', 'Verified Agent Tag & Lead CRM', 'Priority WhatsApp Alerts'] },
    { id: 'SUB-3', name: 'Builder Enterprise', price: 9999, duration: '180 Days', listingsLimit: 100, featuredSlots: 20, badge: 'Enterprise', features: ['Unlimited Project Units', '20 Homepage Featured Slots', 'Dedicated Account Manager', 'CSV Lead Export & Analytics'] }
  ];

  const SEED_PAYMENTS = [
    { id: 'PAY-9001', orderId: 'order_IPH_8821', user: 'Raghavendra Rao', plan: 'Growth Pro Agent', amount: 2999, method: 'Razorpay UPI (Demo)', status: 'paid', date: '01-12-2026' },
    { id: 'PAY-9002', orderId: 'order_IPH_8822', user: 'Ananya Deshmukh', plan: 'Builder Enterprise', amount: 9999, method: 'Razorpay Card (Demo)', status: 'paid', date: '03-12-2026' },
    { id: 'PAY-9003', orderId: 'order_IPH_8823', user: 'Sai Kiran Chowdary', plan: 'Growth Pro Agent', amount: 2999, method: 'Razorpay NetBanking (Demo)', status: 'paid', date: '06-12-2026' }
  ];

  const SEED_BANNERS = [
    {
      id: 'BAN-1',
      title: 'Find Your Dream Property Across India',
      subtitle: 'Discover apartments, villas, independent houses, plots and commercial properties across India.',
      ctaText: 'Explore Properties',
      ctaLink: 'property-listing.html',
      image: 'assets/images/banners/hero-indian-apartments.jpg',
      active: true
    },
    {
      id: 'BAN-2',
      title: 'Zero Brokerage Owner Listings Across 36 States & UTs',
      subtitle: 'Connect directly with verified property owners and RERA-registered agents.',
      ctaText: 'Post Property Free',
      ctaLink: 'post-property.html',
      image: 'assets/images/properties/hyd-kompally-villa.jpg',
      active: true
    }
  ];

  const SEED_TESTIMONIALS = [
    {
      id: 'TST-1',
      name: 'Siddharth Reddy',
      city: 'Hyderabad',
      rating: 5,
      review: 'Found our 3 BHK apartment in Gachibowli within two weeks. Having RERA IDs, carpet area clarity, and verified agent details in one place made shortlisting effortless.'
    },
    {
      id: 'TST-2',
      name: 'Deepika Venkatesh',
      city: 'Bengaluru',
      rating: 5,
      review: 'Comparing Whitefield and Indiranagar apartments side-by-side saved us countless weekend drives. Scheduled two site visits directly from the property page.'
    },
    {
      id: 'TST-3',
      name: 'Prakash Narayana',
      city: 'Vijayawada',
      rating: 5,
      review: 'We listed our Benz Circle apartment and received genuine buyer enquiries within 48 hours. Clean interface built specifically for Indian buyers and families.'
    }
  ];

  const SEED_NOTIFICATIONS = [
    { id: 'NTF-1', title: 'Welcome to IndiaPropertyHub Demo', message: 'All actions persist locally in your browser LocalStorage.', time: 'Just now', read: false, target: 'all' },
    { id: 'NTF-2', title: 'Pending Listing Review', message: 'IPH-10016 (Jaipur Villa) is awaiting Super Admin approval.', time: '2 hrs ago', read: false, target: 'admin' },
    { id: 'NTF-3', title: 'Site Visit Confirmed', message: 'Your visit for IPH-10001 is scheduled on 14-12-2026 at 11:00 AM.', time: '1 day ago', read: false, target: 'customer' }
  ];

  const SEED_CMS = {
    aboutTitle: 'Building India’s Most Trusted Digital Real Estate Ecosystem',
    aboutBody: 'IndiaPropertyHub connects homebuyers, tenants, investors, property owners, RERA-registered agents, and top builders across all 28 Indian States and 8 Union Territories.',
    contactEmail: 'support@indiapropertyhub.in',
    contactPhone: '+91 40 4812 9000',
    officeAddress: 'Tower B, 8th Floor, Financial District, Gachibowli, Hyderabad, Telangana - 500032'
  };

  const SEED_SEO = {
    siteTitle: 'IndiaPropertyHub | Buy, Rent & Invest in Indian Real Estate',
    metaDescription: 'Discover verified apartments, villas, independent houses, plots and commercial spaces across Hyderabad, Bengaluru, Chennai, Mumbai, Pune, Delhi NCR and Vijayawada.',
    robotsTxt: 'User-agent: *\nAllow: /\nDisallow: /admin/'
  };

  function getDefaultStore() {
    return {
      properties: SEED_PROPERTIES,
      cities: SEED_CITIES,
      projects: SEED_PROJECTS,
      agents: SEED_AGENTS,
      builders: [
        { id: 'BLD-1', name: 'Sri Sai Infra Ventures', city: 'Hyderabad', projects: 6, rera: 'P02200003910', status: 'verified' },
        { id: 'BLD-2', name: 'Prestige Urban Developers', city: 'Bengaluru', projects: 14, rera: 'PRM/KA/RERA/1251', status: 'verified' },
        { id: 'BLD-3', name: 'Amaravati Infra Group', city: 'Vijayawada', projects: 5, rera: 'P06170001842', status: 'verified' }
      ],
      locations: INDIAN_STATES_AND_UTS,
      users: SEED_USERS,
      session: null,
      favourites: ['IPH-10001', 'IPH-10004'],
      comparisons: ['IPH-10001', 'IPH-10004'],
      enquiries: SEED_ENQUIRIES,
      siteVisits: SEED_VISITS,
      subscriptions: SEED_SUBSCRIPTIONS,
      payments: SEED_PAYMENTS,
      banners: SEED_BANNERS,
      testimonials: SEED_TESTIMONIALS,
      notifications: SEED_NOTIFICATIONS,
      cms: SEED_CMS,
      seo: SEED_SEO,
      ads: [
        { id: 'AD-1', title: 'Financial District Launch Offer', placement: 'Listing Sidebar', client: 'Sri Sai Infra', status: 'active', clicks: 342 },
        { id: 'AD-2', title: 'Zero Downpayment Plot Fest', placement: 'Homepage Mid Banner', client: 'Krishna Valley', status: 'active', clicks: 219 }
      ],
      roles: [
        { role: 'Super Admin', permissions: 'Full Platform Access, Approvals, Users, CMS, Reports, Settings' },
        { role: 'Agent / Owner / Builder', permissions: 'Add/Edit Own Listings, Manage Enquiries, Site Visits, Subscriptions' },
        { role: 'Customer', permissions: 'Search, Save Favourites, Compare, Enquire, Schedule Site Visits' }
      ],
      activityLogs: [
        { id: 'LOG-1', actor: 'System Seed', action: 'Initialized IndiaPropertyHub demo dataset', time: '12-12-2026 10:00' },
        { id: 'LOG-2', actor: 'Raghavendra Rao', action: 'Updated listing IPH-10001 availability', time: '12-12-2026 11:15' }
      ],
      settings: {
        siteName: 'IndiaPropertyHub',
        tagline: 'Buy · Rent · Invest in India',
        supportPhone: '+91 1800-120-4800',
        supportEmail: 'support@indiapropertyhub.in',
        currency: 'INR (₹)',
        timezone: 'Asia/Kolkata',
        autoApproveListings: false
      }
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = getDefaultStore();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      // Merge any missing top-level keys safely
      const defaults = getDefaultStore();
      return Object.assign({}, defaults, parsed);
    } catch (err) {
      console.warn('IndiaPropertyHub Store fallback:', err);
      return getDefaultStore();
    }
  }

  function saveStore(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('Failed to persist to LocalStorage:', err);
    }
    return data;
  }

  function nowDDMMYYYY() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }

  function nowTimestamp() {
    const d = new Date();
    return `${nowDDMMYYYY()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  const IPHStore = {
    getAll: loadStore,
    saveAll: saveStore,
    resetAll: function () {
      const fresh = getDefaultStore();
      saveStore(fresh);
      return fresh;
    },
    getProperties: function (includeAll) {
      const s = loadStore();
      if (includeAll) return s.properties;
      return s.properties.filter(p => p.status === 'active');
    },
    getPropertyById: function (id) {
      return loadStore().properties.find(p => p.id === id) || null;
    },
    addProperty: function (prop) {
      const s = loadStore();
      const nextNum = 10001 + s.properties.length + Math.floor(Math.random() * 50);
      const record = Object.assign({
        id: 'IPH-' + nextNum,
        status: s.settings.autoApproveListings ? 'active' : 'pending',
        verified: false,
        featured: false,
        createdAt: new Date().toISOString().slice(0, 10),
        images: ['assets/images/properties/hyd-gachibowli-apt.jpg']
      }, prop);
      s.properties.unshift(record);
      s.activityLogs.unshift({
        id: 'LOG-' + Date.now(),
        actor: record.ownerName || 'Portal User',
        action: `Submitted property ${record.id} (${record.title}) [${record.status}]`,
        time: nowTimestamp()
      });
      s.notifications.unshift({
        id: 'NTF-' + Date.now(),
        title: 'New Property Submitted',
        message: `${record.title} (${record.id}) is queued with status: ${record.status}.`,
        time: 'Just now',
        read: false,
        target: 'admin'
      });
      saveStore(s);
      return record;
    },
    updateProperty: function (id, patch) {
      const s = loadStore();
      const idx = s.properties.findIndex(p => p.id === id);
      if (idx === -1) return null;
      s.properties[idx] = Object.assign({}, s.properties[idx], patch);
      s.activityLogs.unshift({
        id: 'LOG-' + Date.now(),
        actor: (s.session && s.session.name) || 'Admin',
        action: `Updated property ${id} (${Object.keys(patch).join(', ')})`,
        time: nowTimestamp()
      });
      saveStore(s);
      return s.properties[idx];
    },
    deleteProperty: function (id) {
      const s = loadStore();
      s.properties = s.properties.filter(p => p.id !== id);
      s.favourites = s.favourites.filter(fid => fid !== id);
      s.comparisons = s.comparisons.filter(cid => cid !== id);
      s.activityLogs.unshift({
        id: 'LOG-' + Date.now(),
        actor: (s.session && s.session.name) || 'Admin',
        action: `Deleted property ${id}`,
        time: nowTimestamp()
      });
      saveStore(s);
    },
    toggleFavourite: function (id) {
      const s = loadStore();
      const exists = s.favourites.includes(id);
      if (exists) {
        s.favourites = s.favourites.filter(x => x !== id);
      } else {
        s.favourites.push(id);
      }
      saveStore(s);
      return !exists;
    },
    toggleCompare: function (id) {
      const s = loadStore();
      const exists = s.comparisons.includes(id);
      if (exists) {
        s.comparisons = s.comparisons.filter(x => x !== id);
        saveStore(s);
        return { added: false, list: s.comparisons };
      }
      if (s.comparisons.length >= 4) {
        return { added: false, limitReached: true, list: s.comparisons };
      }
      s.comparisons.push(id);
      saveStore(s);
      return { added: true, list: s.comparisons };
    },
    addEnquiry: function (enq) {
      const s = loadStore();
      const rec = Object.assign({
        id: 'ENQ-' + (501 + s.enquiries.length),
        status: 'New',
        note: '',
        date: nowDDMMYYYY()
      }, enq);
      s.enquiries.unshift(rec);
      s.notifications.unshift({
        id: 'NTF-' + Date.now(),
        title: 'New Property Enquiry',
        message: `${rec.customerName} enquired about ${rec.propertyTitle}`,
        time: 'Just now',
        read: false,
        target: 'all'
      });
      saveStore(s);
      return rec;
    },
    updateEnquiry: function (id, patch) {
      const s = loadStore();
      const idx = s.enquiries.findIndex(e => e.id === id);
      if (idx === -1) return null;
      s.enquiries[idx] = Object.assign({}, s.enquiries[idx], patch);
      saveStore(s);
      return s.enquiries[idx];
    },
    addSiteVisit: function (visit) {
      const s = loadStore();
      const rec = Object.assign({
        id: 'VST-' + (301 + s.siteVisits.length),
        status: 'pending'
      }, visit);
      s.siteVisits.unshift(rec);
      s.notifications.unshift({
        id: 'NTF-' + Date.now(),
        title: 'Site Visit Requested',
        message: `${rec.propertyTitle} on ${rec.visitDate} (${rec.timeSlot})`,
        time: 'Just now',
        read: false,
        target: 'all'
      });
      saveStore(s);
      return rec;
    },
    updateSiteVisit: function (id, patch) {
      const s = loadStore();
      const idx = s.siteVisits.findIndex(v => v.id === id);
      if (idx === -1) return null;
      s.siteVisits[idx] = Object.assign({}, s.siteVisits[idx], patch);
      saveStore(s);
      return s.siteVisits[idx];
    },
    logActivity: function (actor, action) {
      const s = loadStore();
      s.activityLogs.unshift({
        id: 'LOG-' + Date.now(),
        actor: actor || 'User',
        action,
        time: nowTimestamp()
      });
      saveStore(s);
    },
    nowDDMMYYYY: nowDDMMYYYY
  };

  global.IPHStore = IPHStore;
})(window);
