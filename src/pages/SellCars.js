import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Linking,
  useWindowDimensions,
} from 'react-native';

import { getToken } from '../utils/authStorage';
import { API_URL } from '../utils/config';
import { BRAND_CATEGORIES, getBrandColor } from '../utils/brands';

import Gpay from '../assets/Gpay.png';
import Phonepay from '../assets/Phonepay.png';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { styles } from '../styles/SellCars.styles';

const ExpoVideoModule =
  Platform.OS !== 'web' ? require('expo-video') : null;

  function NativeVehicleVideoPreview({ uri }) {
  const player = ExpoVideoModule.useVideoPlayer(null, (player) => {
    player.loop = true;
  });

  useEffect(() => {
    player.replace(uri);
  }, [uri, player]);

  return (
    <ExpoVideoModule.VideoView
      player={player}
      style={{
        width: '100%',
        height: 220,
        backgroundColor: '#000',
        borderRadius: 12,
        marginBottom: 12,
      }}
      nativeControls
      contentFit="contain"
    />
  );
}

function VehicleVideoPreview({ uri }) {
  if (Platform.OS === 'web') {
    return React.createElement('video', {
      src: uri,
      controls: true,
      playsInline: true,
      style: {
        width: '100%',
        height: 220,
        backgroundColor: '#000',
        borderRadius: 12,
        marginBottom: 12,
      },
    });
  }

  return <NativeVehicleVideoPreview uri={uri} />;
}

const MapsModule =
  Platform.OS !== 'web' ? require('react-native-maps') : null;

const MapView = MapsModule ? MapsModule.default : null;
const Marker = MapsModule ? MapsModule.Marker : null;
const PROVIDER_GOOGLE = MapsModule ? MapsModule.PROVIDER_GOOGLE : null;

const showAlert = (title, message, buttons) => {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);

    const okButton = buttons && buttons.find((item) => item.onPress);

    if (okButton) {
      okButton.onPress();
    }

    return;
  }

  Alert.alert(title, message, buttons);
};

// Brand, Model, Variant, Year, Fuel, Transmission, KM, Owners, Condition,
// Location, Price, Photos, Payment method.
const TOTAL_STEPS = 13;

// noun = the word shown on the screen for each vehicle type.
const TYPE_NOUNS = {
  Car: 'Car',
  'Two Wheeler': 'Bike',
  'Commercial Vehicle': 'Vehicle',
};

const MODEL_EXAMPLES = {
  Car: 'Eg: Alto / Swift / Creta',
  'Two Wheeler': 'Eg: Splendor / Activa / Classic 350',
  'Commercial Vehicle': 'Eg: Ace / Dost / Bolero Pik-Up',
};

// Red "missing field" look (used when Post My Car is pressed with gaps).
const ERROR_RED = '#D92D20';

const errorField = {
  borderColor: ERROR_RED,
  borderWidth: 1.5,
  backgroundColor: '#FFF5F5',
};

const errorBox = {
  borderWidth: 1.5,
  borderColor: ERROR_RED,
  borderRadius: 14,
  padding: 6,
  backgroundColor: '#FFF5F5',
};

// Order of the fields on the screen (the screen scrolls to the first one
// that has a problem).
const ERROR_ORDER = [
  'brand',
  'model',
  'variant',
  'year',
  'fuelType',
  'transmission',
  'kmDriven',
  'owners',
  'condition',
  'location',
  'price',
  'photos',
  'paymentMethod',
];

// Which card each field sits in (used for scrolling).
const FIELD_CARD = {
  brand: 'details',
  model: 'details',
  variant: 'details',
  year: 'details',
  fuelType: 'specs',
  transmission: 'specs',
  kmDriven: 'specs',
  owners: 'specs',
  condition: 'specs',
  location: 'location',
  price: 'price',
  photos: 'photos',
  paymentMethod: 'payment',
};

function FieldError({ message }) {
  if (!message) {
    return null;
  }

  return (
    <Text
      style={{
        color: ERROR_RED,
        fontSize: 12.5,
        fontWeight: '600',
        marginTop: 6,
      }}
    >
      ⚠ {message}
    </Text>
  );
}

function SectionHeader({ icon, title }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionIconBox}>
        <Text style={styles.sectionIcon}>{icon}</Text>
      </View>

      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function ChipGroup({ options, value, onChange }) {
  return (
    <View style={styles.chipRow}>
      {options.map((option) => {
        const selected = value === option;

        return (
          <TouchableOpacity
            key={option}
            style={[styles.chip, selected && styles.chipSelected]}
            onPress={() => onChange(option)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.chipText,
                selected && styles.chipTextSelected,
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function SellCars({
  setActiveTab,
  goToPayment,
  onFeedbackRequired,
}) {
  const [vehicleType, setVehicleType] = useState('Car');
  const [brandSearch, setBrandSearch] = useState('');
  const { height: screenHeight } = useWindowDimensions();
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [variant, setVariant] = useState('');

  const [brandDropdownVisible, setBrandDropdownVisible] =
    useState(false);

  const noun = TYPE_NOUNS[vehicleType];
  const isCar = vehicleType === 'Car';

  const typeBrands = BRAND_CATEGORIES.find(
    (item) => item.value === vehicleType
  ).brands.map((item, index) => ({ ...item, color: getBrandColor(index) }));

  if (isCar) {
    typeBrands.push({
      label: 'Multi-Brand',
      short: 'MX',
      color: getBrandColor(typeBrands.length),
    });
  }

  const shownBrands = typeBrands.filter((item) =>
    item.label.toLowerCase().includes(brandSearch.trim().toLowerCase())
  );

  // Brands and car-only details differ per type, so they are cleared.
  const changeVehicleType = (type) => {
    if (type === vehicleType) return;

    setVehicleType(type);
    setBrand('');
    setModel('');
    setVariant('');
    setBodyType('');
    setSeats('');
    setFeatures([]);
    setErrors({});
  };

  const closeBrandDropdown = () => {
    setBrandDropdownVisible(false);
    setBrandSearch('');
  };

  const selectBrand = (selectedBrand) => {
    // A different brand has different models, so the name is cleared.
    if (selectedBrand !== brand) {
      setModel('');
    }

    setBrand(selectedBrand);
    clearError('brand');
    clearError('model');
    closeBrandDropdown();
  };

  const [fuelType, setFuelType] = useState('');
  const [transmission, setTransmission] = useState('');
  const [bodyType, setBodyType] = useState('');
const [seats, setSeats] = useState('');
const [features, setFeatures] = useState([]);

const bodyTypeOptions = [
  'Hatchback',
  'Sedan',
  'SUV',
  'MUV',
  'Luxury',
];

const seatOptions = ['2', '4', '5', '6', '7', '8'];

const featureOptions = [
  'Sunroof',
  'Rear AC',
  'Touchscreen',
  'Bluetooth',
  'Reverse Camera',
  'Parking Sensors',
  'Cruise Control',
  'Alloy Wheels',
  'ABS',
  'Airbags',
];

const toggleFeature = (feature) => {
  setFeatures((current) =>
    current.includes(feature)
      ? current.filter((item) => item !== feature)
      : [...current, feature]
  );
};
  const [kmDriven, setKmDriven] = useState('');
  const [owners, setOwners] = useState('');
  const [condition, setCondition] = useState('');
  const [price, setPrice] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [description, setDescription] = useState('');

  const [focusedField, setFocusedField] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Field name -> message, filled when Post My Car is pressed with gaps.
  const [errors, setErrors] = useState({});
  const scrollRef = useRef(null);
  const cardY = useRef({});
  const fieldY = useRef({});

  const clearError = (name) =>
    setErrors((previous) =>
      previous[name] ? { ...previous, [name]: undefined } : previous
    );

  const cardRef = (key) => ({
    onLayout: (event) => {
      cardY.current[key] = event.nativeEvent.layout.y;
    },
  });

  const fieldRef = (name) => ({
    onLayout: (event) => {
      fieldY.current[name] = event.nativeEvent.layout.y;
    },
  });

  const scrollToField = (name) => {
    const y =
      (cardY.current[FIELD_CARD[name]] || 0) +
      (fieldY.current[name] || 0);

    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        y: Math.max(y - 90, 0),
        animated: true,
      });
    }
  };

  const [mapVisible, setMapVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locationMode, setLocationMode] = useState('map');
  const [manualCity, setManualCity] = useState('');
  const [manualArea, setManualArea] = useState('');
  const [manualState, setManualState] = useState('');
  const [manualPincode, setManualPincode] = useState('');

  const [mapRegion, setMapRegion] = useState({
    latitude: 11.0168,
    longitude: 76.9558,
    latitudeDelta: 0.08,
    longitudeDelta: 0.08,
  });
  const fuelOptions = [
    'Petrol',
    'Diesel',
    'CNG',
    'Electric',
    'Hybrid',
    'PHEV',
  ];

  const transmissionOptions = [
    'Manual',
    'Automatic',
  ];

  const ownerOptions = [
    '1st Owner',
    '2nd Owner',
    '3rd Owner',
    '4th Owner',
    '4+ Owners',
  ];

  const conditionOptions = [
    'Used Car',
    'New',
  ];

  const focusProps = (name) => ({
    onFocus: () => setFocusedField(name),
    onBlur: () => setFocusedField(''),
  });

  const onlyDigits = (text) => text.replace(/[^0-9]/g, '');

  const formatAreaAndCity = (area, city) => {
  const cleanArea = (area || '').trim();
  const cleanCity = (city || '').trim();

  if (
    cleanArea &&
    cleanCity &&
    cleanArea.toLowerCase() !== cleanCity.toLowerCase()
  ) {
    return `${cleanArea}, ${cleanCity}`;
  }

  return cleanCity || cleanArea || 'Location Selected';
};

const getLocationDetails = async (latitude, longitude) => {
  try {
    const result = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });

    const place = result?.[0];
    if (!place) return null;

    // "district" is the neighbourhood; "subregion" is the wider district.
    const area =
      place.district ||
      place.street ||
      place.name ||
      '';

    const city =
      place.city ||
      place.subregion ||
      '';

    const cleanAddress = formatAreaAndCity(area, city);

    return {
      latitude,
      longitude,
      area: area.trim(),
      city: city.trim(),
      address: cleanAddress,
    };
  } catch (error) {
    console.log('EXPO REVERSE GEOCODE ERROR:', error);
    return null;
  }
};

// Web: OpenStreetMap gives the street / layout name for the GPS point.
const getStreetLevelAddress = async (latitude, longitude) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1&accept-language=en`
    );

    if (!response.ok) return null;

    const data = await response.json();
    const place = data?.address;
    if (!place) return null;

    const area =
      place.neighbourhood ||
      place.residential ||
      place.quarter ||
      place.suburb ||
      place.hamlet ||
      place.road ||
      '';

    const city =
      place.city ||
      place.town ||
      place.village ||
      place.municipality ||
      place.county ||
      '';

    if (!area && !city) return null;

    return {
      area,
      city,
      state: place.state || '',
      pincode: place.postcode || '',
    };
  } catch (error) {
    console.log('STREET ADDRESS ERROR:', error);
    return null;
  }
};

const getWebLocationDetails = async (latitude, longitude) => {
  try {
    let place = await getStreetLevelAddress(latitude, longitude);

    // Backup service (town level) if the first one does not answer.
    if (!place) {
      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
      );

      if (!response.ok) {
        throw new Error('Unable to fetch address');
      }

      const data = await response.json();

      place = {
        area: data.locality || '',
        city: data.city || data.locality || '',
        state: data.principalSubdivision || '',
        pincode: data.postcode || '',
      };
    }

    const area = place.area.trim();
    const city = place.city.trim();

    return {
      latitude,
      longitude,
      area,
      city,
      state: place.state,
      pincode: place.pincode,
      address: formatAreaAndCity(area, city),
    };
  } catch (error) {
    console.log('WEB LOCATION ERROR:', error);
    return null;
  }
};

  const getLocationDetailsFromCoordinates = async (
    latitude,
    longitude
  ) => {
    if (Platform.OS === 'web') {
      return await getWebLocationDetails(latitude, longitude);
    }

    return await getLocationDetails(latitude, longitude);
  };

  const handleMapPress = async (event) => {
    const coordinate = event.nativeEvent.coordinate;

    const latitude = coordinate.latitude;
    const longitude = coordinate.longitude;

    const locationData =
      await getLocationDetailsFromCoordinates(latitude, longitude);

    if (locationData) {
      setSelectedLocation(locationData);

      setMapRegion((currentRegion) => ({
        ...currentRegion,
        latitude,
        longitude,
      }));
    } else {
      showAlert(
        'Location Error',
        'Unable to identify this location. Please try again.'
      );
    }
  };

  const useCurrentLocation = async () => {
    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        showAlert(
          'Permission Required',
          'Please allow location permission.'
        );
        return;
      }

      const currentLocation =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      const latitude = currentLocation.coords.latitude;
      const longitude = currentLocation.coords.longitude;

      const locationData =
        await getLocationDetailsFromCoordinates(latitude, longitude);

      if (!locationData) {
        showAlert(
          'Location Error',
          'Unable to identify your location.'
        );
        return;
      }

      setSelectedLocation({
        ...locationData,
        accuracy: currentLocation.coords.accuracy,
      });

      setMapRegion((currentRegion) => ({
        ...currentRegion,
        latitude,
        longitude,
      }));

      setMapVisible(false);
    } catch (error) {
      console.log('CURRENT LOCATION ERROR:', error);

      showAlert(
        'Location Error',
        'Unable to get your current location.'
      );
    }
  };

  // The seller can correct the area name (layout / street).
  const changeArea = (text) => {
    setSelectedLocation((current) => ({
      ...current,
      area: text,
      address: formatAreaAndCity(text, current.city),
    }));
  };

  const confirmLocation = () => {
    if (!selectedLocation) {
      showAlert(
        'Location Required',
        'Please select a location first.'
      );
      return;
    }

    setMapVisible(false);
  };
  const saveManualLocation = () => {
  const city = manualCity.trim();
  const area = manualArea.trim();
  const state = manualState.trim();
  const pincode = manualPincode.trim();

  if (!city || !area || !state || !/^\d{6}$/.test(pincode)) {
    showAlert(
      'Invalid Location',
      'Please enter City, Area, State and a valid 6-digit PIN Code.'
    );
    return;
  }

  setSelectedLocation({
    area,
    city,
    state,
    pincode,
    country: 'India',
    address: formatAreaAndCity(area, city),
    latitude: null,
    longitude: null,
  });

  setMapVisible(false);
};
  const [carPhotos, setCarPhotos] = useState([]);
  const [carVideo, setCarVideo] = useState(null);

  useEffect(() => {
    if (selectedLocation) {
      clearError('location');
    }
  }, [selectedLocation]);

  useEffect(() => {
    if (carPhotos.length > 0) {
      clearError('photos');
    }
  }, [carPhotos]);

  const pickCarPhotos = async () => {
    if (carPhotos.length >= 8) {
      showAlert(
        'Photo Limit',
        'You can upload maximum 8 photos.'
      );
      return;
    }

    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      showAlert(
        'Permission Required',
        'Please allow photo access to upload car photos.'
      );
      return;
    }

    const remainingSlots = 8 - carPhotos.length;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: remainingSlots,
      quality: 0.8,
    });

    if (!result.canceled) {
      const selectedPhotos = result.assets.map((asset, index) => ({
        uri: asset.uri,
        
        fileName: asset.fileName || `car-${Date.now()}-${index}.jpg`,
        mimeType: asset.mimeType || 'image/jpeg',
      }));

      setCarPhotos((currentPhotos) =>
        [...currentPhotos, ...selectedPhotos].slice(0, 8)
      );
    }
  };

  const removePhoto = (indexToRemove) => {
    setCarPhotos((currentPhotos) =>
      currentPhotos.filter((_, index) => index !== indexToRemove)
    );
  };

  const pickCarVideo = async () => {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      allowsEditing: false,
      quality: 1,
    });

    if (result.canceled) return;

    const video = result.assets[0];

    if (video.duration && video.duration > 40000) {
      showAlert(
        'Video Too Long',
        'Please select a video under 40 seconds.'
      );
      return;
    }

    if (
      video.mimeType &&
      video.mimeType !== 'video/mp4'
    ) {
      showAlert(
  'Invalid Video',
  'Please select an MP4 video.'
);
      return;
    }

    setCarVideo(video);
  } catch (error) {
    showAlert('Error', 'Unable to select video.');
  }
};

const uploadVehicleVideo = async (video) => {
  const formData = new FormData();

  if (Platform.OS === 'web') {
    const videoResponse = await fetch(video.uri);
    const blob = await videoResponse.blob();

    formData.append(
      'video',
      blob,
      video.fileName || `car-${Date.now()}.mp4`
    );
  } else {
    formData.append('video', {
      uri: video.uri,
      name: video.fileName || `car-${Date.now()}.mp4`,
      type: video.mimeType || 'video/mp4',
    });
  }

  const response = await fetch(`${API_URL}/upload/video`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || 'Vehicle video verification failed'
    );
  }

  return {
    url: data.videoUrl,
    publicId: data.public_id,
    duration: data.duration,
  };
};

  const uploadPhotoToCloudinary = async (photo) => {
    const formData = new FormData();

    if (Platform.OS === 'web') {
      const imageResponse = await fetch(photo.uri);

      const blob = await imageResponse.blob();

      formData.append(
        'image',
        blob,
        photo.fileName || `car-${Date.now()}.jpg`
      );
    } else {
      formData.append('image', {
        uri: photo.uri,
        name: photo.fileName || `car-${Date.now()}.jpg`,
        type: photo.mimeType || 'image/jpeg',
      });
    }

    // Same server address as the rest of the app (utils/config).
    const response = await fetch(`${API_URL}/upload/image`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Image upload failed');
    }

    return data.imageUrl;
  };

  const uploadAllCarPhotos = async () => {
    const uploadedImageUrls = [];

    for (let i = 0; i < carPhotos.length; i++) {
      const imageUrl = await uploadPhotoToCloudinary(carPhotos[i]);

      uploadedImageUrls.push(imageUrl);
    }

    return uploadedImageUrls;
  };


  const handleSubmit = async () => {
    if (submitting) {
      return;
    }

    const newErrors = {};

    if (!brand) newErrors.brand = `Please select a ${noun.toLowerCase()} brand`;

    if (!model.trim()) newErrors.model = `Please enter the ${noun.toLowerCase()} name`;

    if (!year) {
      newErrors.year = 'Please enter the manufacturing year';
    } else if (year.length !== 4) {
      newErrors.year = 'Enter a valid 4-digit year';
    } else {
      const latestYear = new Date().getFullYear() + 1;

      if (Number(year) < 1980 || Number(year) > latestYear) {
        newErrors.year = `Year must be between 1980 and ${latestYear}`;
      }
    }

    if (!variant.trim()) newErrors.variant = 'Please enter the variant';
    if (!fuelType) newErrors.fuelType = 'Please select the fuel type';
    if (!transmission) newErrors.transmission = 'Please select the transmission';
    if (!kmDriven) newErrors.kmDriven = 'Please enter the KM driven';
    if (!owners) newErrors.owners = 'Please select the number of owners';
    if (!condition) newErrors.condition = 'Please select the car condition';
    if (!selectedLocation) newErrors.location = 'Please select your car location';

    if (!price) {
      newErrors.price = 'Please enter the selling price';
    } else if (Number(price) < 10000) {
      newErrors.price = 'Minimum car selling price is ₹10,000';
    }

    if (carPhotos.length === 0) newErrors.photos = 'Please add at least one car photo';
    if (!paymentMethod) newErrors.paymentMethod = 'Please select a payment method';

    setErrors(newErrors);

    const firstError = ERROR_ORDER.find((key) => newErrors[key]);

    if (firstError) {
      // Small wait so the red message box is drawn before we scroll.
      setTimeout(() => scrollToField(firstError), 120);
      return;
    }

    // FIX: பல முறை tap செய்தால் car பல முறை post ஆகாமல் தடுக்கிறது
    setSubmitting(true);

    try {
      const token = await getToken();

      if (!token) {
        showAlert(
          'Login Required',
          'Please login before posting your car.'
        );
        return;
      }

      const uploadedVideoData = carVideo
  ? await uploadVehicleVideo(carVideo)
  : null;

      const uploadedImageUrls = await uploadAllCarPhotos();

      const cleanModel = model.trim();

      
      const carData = {
        vehicleType,

        title: `${brand} ${cleanModel} ${variant}`
          .replace(/\s+/g, ' ')
          .trim(),

        brand,
        modelName: cleanModel,
        variant: variant.trim(),

        year: Number(year),
        price: Number(price),
        paymentMethod,

        kmsDriven: Number(kmDriven),
        fuelType,
        transmission,

        bodyType: bodyType || null,
        seats: seats ? Number(seats) : null,
        features,

        location:
          selectedLocation.address ||
          [
            selectedLocation.area,
            selectedLocation.city,
            selectedLocation.district,
            selectedLocation.state,
            selectedLocation.pincode,
            selectedLocation.country,
          ]
            .filter(Boolean)
            .filter(
              (item, index, array) =>
                array.indexOf(item) === index
            )
            .join(', '),

        ownerType: owners,
        condition,
        description,

        images: uploadedImageUrls,
        video: uploadedVideoData,
      };


      // Same server address as the rest of the app (utils/config).
      const response = await fetch(`${API_URL}/car/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(carData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        showAlert(
          'Failed',
          data.message || data.error || 'Unable to post your car.'
        );
        return;
      }

      if (data.paymentRequired) {
        if (typeof goToPayment !== 'function') {
          showAlert(
            'Payment Required',
            'Payment page is not available. Please try again later.'
          );
          return;
        }

        goToPayment({
          vehicleType,
          paymentMethod: paymentMethod,
          carId: data.carId,
        });
        return;
      }

      setBrand('');
      setModel('');
      setYear('');
      setVariant('');
      setFuelType('');
      setTransmission('');
      setBodyType('');
setSeats('');
setFeatures([]);
      setKmDriven('');
      setOwners('');
      setCondition('');
      setPrice('');
      setPaymentMethod('');
      setDescription('');
      setSelectedLocation(null);
      setCarPhotos([]);
      setCarVideo(null);
      setManualCity('');
      setManualArea('');
      setManualState('');
      setManualPincode('');

      setBrandDropdownVisible(false);
      setMapVisible(false);


      showAlert(
        `${noun} Posted Successfully 🎉`,
        data.message ||
          `Your ${noun.toLowerCase()} has been posted successfully on CARVIO.`,
        [
          {
            text: 'OK',
            onPress: () => {
              if (onFeedbackRequired) {
                onFeedbackRequired();
              }
            },
          },
        ]
      );
    } catch (error) {
      console.log('POST CAR ERROR:', error);

      showAlert(
        'Upload Error',
        error.message ||
          'Unable to upload your car. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const completedCount =
    [
      brand,
      model.trim(),
      year,
      variant,
      fuelType,
      transmission,
      kmDriven,
      owners,
      condition,
      price,
      paymentMethod,
    ].filter(Boolean).length +
    (selectedLocation ? 1 : 0) +
    (carPhotos.length > 0 ? 1 : 0);

  const errorCount = Object.values(errors).filter(Boolean).length;

  const progressPercent = Math.round(
    (completedCount / TOTAL_STEPS) * 100
  );

  const formattedPrice = price
    ? `₹ ${Number(price).toLocaleString('en-IN')}`
    : '';
  const numericPrice = Number(price) || 0;

  const listingFee =
    numericPrice < 10000
      ? 0
      : numericPrice <= 500000
        ? 250
        : numericPrice <= 1000000
          ? 300
          : 500;

  const formattedListingFee =
    `₹ ${listingFee.toLocaleString('en-IN')}`;

  const locationTitle = selectedLocation
  ? formatAreaAndCity(selectedLocation.area, selectedLocation.city)
  : 'Location Selected';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Sell Your {noun}</Text>

          <Text style={styles.subtitle}>
            List your {noun.toLowerCase()} on CARVIO and connect with genuine buyers.
          </Text>

          <View style={styles.progressCard}>
            <View style={styles.progressTop}>
              <Text style={styles.progressLabel}>
                {completedCount} of {TOTAL_STEPS} details added
              </Text>

              <Text style={styles.progressPercent}>
                {progressPercent}%
              </Text>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progressPercent}%` },
                ]}
              />
            </View>
          </View>
        </View>

        {errorCount > 0 ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#FFF1F2',
              borderWidth: 1,
              borderColor: '#FDA4AF',
              borderRadius: 14,
              padding: 14,
              marginBottom: 14,
            }}
          >
            <Text style={{ fontSize: 18, marginRight: 10 }}>⚠️</Text>

            <Text
              style={{
                flex: 1,
                color: '#B42318',
                fontSize: 13.5,
                fontWeight: '700',
              }}
            >
              Please fix the {errorCount} highlighted{' '}
              {errorCount === 1 ? 'field' : 'fields'} below.
            </Text>
          </View>
        ) : null}

        <View style={styles.card} {...cardRef('details')}>
          <SectionHeader icon="🚗" title={`${noun} Details`} />

          <Text style={styles.label}>Vehicle Type</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {BRAND_CATEGORIES.map((item, index) => {
              const selected = item.value === vehicleType;
              const color = getBrandColor(index);

              return (
                <TouchableOpacity
                  key={item.value}
                  onPress={() => changeVehicleType(item.value)}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    paddingVertical: 10,
                    borderRadius: 14,
                    borderWidth: 1.5,
                    borderColor: selected ? color.main : color.main + '33',
                    backgroundColor: selected ? color.main : color.soft,
                  }}
                >
                  <Text style={{ fontSize: 22 }}>{item.icon}</Text>
                  <Text
                    style={{
                      marginTop: 4,
                      fontSize: 11,
                      fontWeight: '900',
                      color: selected ? '#FFFFFF' : color.main,
                    }}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* 1. Brand */}
          <View {...fieldRef('brand')}>
            <Text style={styles.label}>{noun} Brand</Text>

            <TouchableOpacity
              style={[
                styles.dropdownInput,
                errors.brand && errorField,
              ]}
              onPress={() => setBrandDropdownVisible(true)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.dropdownText,
                  !brand && styles.dropdownPlaceholder,
                ]}
              >
                {brand || `Select ${noun} Brand`}
              </Text>

              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>

            <FieldError message={errors.brand} />
          </View>

          {/* 2. Car model (Alto, Swift ...) */}
          <View {...fieldRef('model')}>
            <Text style={styles.label}>Name</Text>

            <TextInput
              style={[
                styles.input,
                focusedField === 'model' && styles.inputFocused,
                errors.model && errorField,
              ]}
              placeholder={MODEL_EXAMPLES[vehicleType]}
              placeholderTextColor="#98A2B3"
              autoCapitalize="words"
              value={model}
              onChangeText={(text) => {
                setModel(text);
                clearError('model');
              }}
              {...focusProps('model')}
            />

            <FieldError message={errors.model} />
          </View>

          {/* 3. Variant */}
          <View {...fieldRef('variant')}>
            <Text style={styles.label}>Variant</Text>

            <TextInput
              style={[
                styles.input,
                focusedField === 'variant' && styles.inputFocused,
                errors.variant && errorField,
              ]}
              placeholder="Eg: VXI / VDI / EV"
              placeholderTextColor="#98A2B3"
              value={variant}
              onChangeText={(text) => {
                setVariant(text);
                clearError('variant');
              }}
              {...focusProps('variant')}
            />

            <FieldError message={errors.variant} />
          </View>

          {/* 4. Year */}
          <View {...fieldRef('year')}>
            <Text style={styles.label}>Manufacturing Year</Text>

            <TextInput
              style={[
                styles.input,
                focusedField === 'year' && styles.inputFocused,
                errors.year && errorField,
              ]}
              placeholder="Eg: 2022"
              placeholderTextColor="#98A2B3"
              keyboardType="numeric"
              maxLength={4}
              value={year}
              onChangeText={(text) => {
                setYear(onlyDigits(text));
                clearError('year');
              }}
              {...focusProps('year')}
            />

            <FieldError message={errors.year} />
          </View>
        </View>

        <View style={styles.card} {...cardRef('specs')}>
          <SectionHeader icon="⚙️" title={`${noun} Specifications`} />

          <View {...fieldRef('fuelType')}>
            <Text style={styles.label}>Fuel Type</Text>

            <View style={errors.fuelType ? errorBox : null}>
              <ChipGroup
                options={fuelOptions}
                value={fuelType}
                onChange={(value) => {
                  setFuelType(value);
                  clearError('fuelType');
                }}
              />
            </View>

            <FieldError message={errors.fuelType} />
          </View>

          <View {...fieldRef('transmission')}>
            <Text style={styles.label}>Transmission</Text>

            <View style={errors.transmission ? errorBox : null}>
              <ChipGroup
                options={transmissionOptions}
                value={transmission}
                onChange={(value) => {
                  setTransmission(value);
                  clearError('transmission');
                }}
              />
            </View>

            <FieldError message={errors.transmission} />
          </View>

          <View {...fieldRef('kmDriven')}>
            <Text style={styles.label}>KM Driven</Text>

            <View
              style={[
                styles.inputRow,
                focusedField === 'km' && styles.inputFocused,
                errors.kmDriven && errorField,
              ]}
            >
              <TextInput
                style={[styles.inputInner, { paddingLeft: 0 }]}
                placeholder="Eg: 45000"
                placeholderTextColor="#98A2B3"
                keyboardType="numeric"
                value={kmDriven}
                onChangeText={(text) => {
                  setKmDriven(onlyDigits(text));
                  clearError('kmDriven');
                }}
                {...focusProps('km')}
              />

              <Text style={styles.inputAffix}>km</Text>
            </View>

            <FieldError message={errors.kmDriven} />
          </View>

          <View {...fieldRef('owners')}>
            <Text style={styles.label}>Number of Owners</Text>

            <View style={errors.owners ? errorBox : null}>
              <ChipGroup
                options={ownerOptions}
                value={owners}
                onChange={(value) => {
                  setOwners(value);
                  clearError('owners');
                }}
              />
            </View>

            <FieldError message={errors.owners} />
          </View>

          <View {...fieldRef('condition')}>
            <Text style={styles.label}>{noun} Condition</Text>

            <View style={errors.condition ? errorBox : null}>
              <ChipGroup
                options={conditionOptions}
                value={condition}
                onChange={(value) => {
                  setCondition(value);
                  clearError('condition');
                }}
              />
            </View>

            <FieldError message={errors.condition} />
          </View>

          {isCar ? (
            <>
          <View>
            <Text style={styles.label}>Body Type</Text>
            <ChipGroup
              options={bodyTypeOptions}
              value={bodyType}
              onChange={setBodyType}
            />
          </View>

          <View>
            <Text style={styles.label}>Seating Capacity</Text>
            <ChipGroup
              options={seatOptions}
              value={seats}
              onChange={setSeats}
            />
          </View>


<View>
  <Text style={styles.label}>Additional Features</Text>

  <View style={styles.chipRow}>
    {featureOptions.map((feature) => {
      const selected = features.includes(feature);

      return (
        <TouchableOpacity
          key={feature}
          style={[
            styles.chip,
            selected && styles.chipSelected,
          ]}
          onPress={() => toggleFeature(feature)}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.chipText,
              selected && styles.chipTextSelected,
            ]}
          >
            {selected ? '✓ ' : ''}
            {feature}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
</View>
            </>
          ) : null}
        </View>

        <View style={styles.card} {...cardRef('location')}>
          <SectionHeader icon="📍" title="Location" />

          <View {...fieldRef('location')}>
          <Text style={styles.label}>
            Where is your {noun.toLowerCase()} located?
          </Text>

          <View style={errors.location ? errorBox : null}>

          <TouchableOpacity
            style={styles.dropdownInput}
            onPress={useCurrentLocation}
            activeOpacity={0.8}
          >
            <Text style={styles.dropdownText}>
              📍 Use Current Location
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dropdownInput, { marginTop: 10 }]}
            onPress={() => {
              setLocationMode('manual');
              setMapVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.dropdownText}>
              ✍️ Enter Location Manually
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dropdownInput, { marginTop: 10 }]}
            onPress={() => {
              setLocationMode('map');
              setMapVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.dropdownText}>
              🗺️ Select on Map
            </Text>
          </TouchableOpacity>
          </View>

          <FieldError message={errors.location} />
          </View>

          {selectedLocation && (
            <View style={styles.locationSummary}>
              <Text style={styles.locationSummaryTitle}>
                📍 {locationTitle}
              </Text>

              {selectedLocation.district ? (
  <Text style={styles.locationSummarySub}>
    District: {selectedLocation.district}
  </Text>
) : null}

{selectedLocation.state ? (
  <Text style={styles.locationSummarySub}>
    State: {selectedLocation.state}
  </Text>
) : null}

{selectedLocation.pincode ? (
  <Text style={styles.locationSummarySub}>
    PIN: {selectedLocation.pincode}
  </Text>
) : null}

{selectedLocation.latitude != null ? (
  <View>
    <Text style={styles.label}>Area / Layout (edit if wrong)</Text>
    <TextInput
      style={styles.input}
      value={selectedLocation.area}
      onChangeText={changeArea}
      placeholder="Eg: Enter Your Area"
      placeholderTextColor="#98A2B3"
    />

    {selectedLocation.accuracy > 100 ? (
      <Text style={styles.helperText}>
        GPS is approximate (about {Math.round(selectedLocation.accuracy)} m).
        Please check the area name.
      </Text>
    ) : null}

    <TouchableOpacity
  onPress={() =>
    Linking.openURL(
      `https://www.google.com/maps?q=${selectedLocation.latitude},${selectedLocation.longitude}`
    )
  }
  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
  activeOpacity={0.7}
  style={{
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#EFE3FA',
    borderWidth: 1.5,
    borderColor: '#5B2A86',
  }}
>
  <Text
    style={{
      color: '#5B2A86',
      fontSize: 15,
      fontWeight: '900',
      textDecorationLine: 'underline',
    }}
  >
    🗺️ View on Google Maps
  </Text>
</TouchableOpacity>
  </View>
) : null}
            </View>
          )}
        </View>


        <View style={styles.card} {...cardRef('price')}>
          <SectionHeader icon="💰" title="Selling Price" />

          <View {...fieldRef('price')}>
          <Text style={styles.label}>Selling Price</Text>

          <View
            style={[
              styles.inputRow,
              focusedField === 'price' && styles.inputFocused,
              errors.price && errorField,
            ]}
          >
            <Text style={styles.inputAffix}>₹</Text>

            <TextInput
              style={styles.inputInner}
              placeholder="Eg: 750000"
              placeholderTextColor="#98A2B3"
              keyboardType="numeric"
              value={price}
              onChangeText={(text) => {
                setPrice(onlyDigits(text));
                clearError('price');
              }}
              {...focusProps('price')}
            />
          </View>

          <FieldError message={errors.price} />
          </View>


          {formattedPrice ? (
            <Text style={styles.pricePreview}>{formattedPrice}</Text>
          ) : null}

          {price !== '' && (
            <View
              style={{
                marginTop: 14,
                padding: 14,
                backgroundColor: '#F1E8FC',
                borderRadius: 12,
              }}
            >
              {numericPrice < 10000 ? (
                <Text style={{ color: '#D92D20', fontWeight: '600' }}>
                  Minimum selling price is ₹10,000.
                </Text>
              ) : (
                <Text style={{ color: '#5B2A86', fontSize: 15, fontWeight: '700' }}>
                  Listing Fee: {formattedListingFee}
                </Text>
              )}
            </View>
          )}
        </View>


        <View style={styles.card} {...cardRef('photos')}>
          <SectionHeader icon="📷" title={`${noun} Photos`} />

          <Text style={[styles.photoDescription, { marginTop: 8 }]}>
            Add clear photos of your {noun.toLowerCase()}. You can upload up to 8 photos.
          </Text>

          <View {...fieldRef('photos')}>
          <View style={errors.photos ? errorBox : null}>
          {carPhotos.length === 0 ? (
            <TouchableOpacity
              style={styles.photoUploadButton}
              onPress={pickCarPhotos}
              activeOpacity={0.8}
            >
              <View style={styles.photoUploadIconCircle}>
                <Text style={styles.photoUploadIcon}>+</Text>
              </View>

              <Text style={styles.photoUploadText}>
                Add {noun} Photos
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.photosContainer}>
              {carPhotos.map((photo, index) => (
                <View
                  key={`${photo.uri}-${index}`}
                  style={styles.photoItem}
                >
                  <Image
                    source={{ uri: photo.uri }}
                    style={styles.carPhoto}
                  />

                  {index === 0 && (
                    <View style={styles.mainPhotoBadge}>
                      <Text style={styles.mainPhotoText}>
                        Main Photo
                      </Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => removePhoto(index)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    accessibilityLabel="Remove photo"
                  >
                    <Text style={styles.removePhotoText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}

              {carPhotos.length < 8 && (
                <TouchableOpacity
                  style={styles.addPhotoTile}
                  onPress={pickCarPhotos}
                  activeOpacity={0.8}
                >
                  <Text style={styles.addPhotoTileIcon}>+</Text>

                  <Text style={styles.addPhotoTileText}>Add</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          </View>

          <FieldError message={errors.photos} />
          </View>

          {carPhotos.length > 0 && (
            <Text style={styles.photoCount}>
              {carPhotos.length}/8 photos added
            </Text>
          )}
        </View>
        <View style={styles.card}>
  <SectionHeader icon="🎥" title="Vehicle Video (Optional)" />

  <Text style={{ color: '#7A6A8F', marginTop: 8, marginBottom: 12 }}>
    Add a vehicle video (MP4, maximum 40 seconds).
  </Text>

  {carVideo ? (
    <View>
      <Text style={{ color: '#5B2A86', marginBottom: 10 }}>
        Selected: {carVideo.fileName || 'Vehicle video'}
      </Text>

  <VehicleVideoPreview
  key={carVideo.uri}
  uri={carVideo.uri}
/>

      <TouchableOpacity
        onPress={() => setCarVideo(null)}
        style={{
          backgroundColor: '#FDECEC',
          padding: 12,
          borderRadius: 8,
          marginBottom: 10,
        }}
      >
        <Text style={{ color: 'red', textAlign: 'center' }}>
          Remove Video
        </Text>
      </TouchableOpacity>
    </View>
  ) : (
    <TouchableOpacity
      onPress={pickCarVideo}
      style={{
        borderWidth: 1,
        borderColor: '#8E4FC0',
        borderStyle: 'dashed',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
      }}
    >
      <Text style={{ color: '#8E4FC0', fontWeight: 'bold' }}>
        + Select Vehicle Video
      </Text>
    </TouchableOpacity>
  )}
</View>

        <View style={styles.card}>
          <SectionHeader icon="📝" title="Additional Information" />

          <Text style={styles.label}>Description</Text>

          <TextInput
            style={[
              styles.textArea,
              focusedField === 'description' && styles.inputFocused,
            ]}
            placeholder={`Tell buyers about your ${noun.toLowerCase()}...`}
            placeholderTextColor="#98A2B3"
            multiline
            numberOfLines={5}
            maxLength={500}
            value={description}
            onChangeText={setDescription}
            {...focusProps('description')}
          />

          <Text style={styles.characterCount}>
            {description.length}/500
          </Text>
        </View>

        <View style={styles.card} {...cardRef('payment')}>
          <SectionHeader icon="💳" title="Payment Method" />

          <Text style={[styles.photoDescription, { marginTop: 8 }]}>
            Select your preferred payment method
          </Text>

          <View {...fieldRef('paymentMethod')}>
          <View style={errors.paymentMethod ? errorBox : null}>
          <View style={styles.paymentContainer}>
            {[
              {
                name: 'GPay',
                logo: Gpay,
              },
              {
                name: 'PhonePe',
                logo: Phonepay,
              },
              {
                name: 'Paytm',
                wordmark: true,
              },
              {
                name: 'Debit / Credit Card',
                icon: '💳',
              },
            ].map((method) => {
              const selected = paymentMethod === method.name;

              return (
                <TouchableOpacity
                  key={method.name}
                  style={[
                    styles.paymentOption,
                    selected && styles.paymentOptionSelected,
                  ]}
                  onPress={() => {
                    setPaymentMethod(method.name);
                    clearError('paymentMethod');
                  }}
                  activeOpacity={0.8}
                >
                  <View style={styles.paymentLogoBox}>
                    {method.logo ? (
                      <Image
                        source={method.logo}
                        style={styles.paymentLogo}
                        resizeMode="contain"
                      />
                    ) : method.wordmark ? (
                      <Text
                        style={{
                          fontSize: 17,
                          fontWeight: '900',
                          letterSpacing: -0.4,
                        }}
                      >
                        <Text style={{ color: '#002E6E' }}>pay</Text>
                        <Text style={{ color: '#00BAF2' }}>tm</Text>
                      </Text>
                    ) : (
                      <Text style={{ fontSize: 26 }}>{method.icon}</Text>
                    )}
                  </View>

                  <Text
                    style={[
                      styles.paymentText,
                      selected && styles.paymentTextSelected,
                    ]}
                    numberOfLines={1}
                  >
                    {method.name}
                  </Text>

                  {selected && (
                    <View style={styles.paymentCheckBadge}>
                      <Text style={styles.paymentCheck}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
          </View>

          <FieldError message={errors.paymentMethod} />
          </View>
        </View>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setActiveTab('HOME')}
        >
          <Text style={styles.backButtonText}>← Back to Home</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerInner}>
          {formattedPrice ? (
            <View style={styles.footerPriceBox}>
              <Text style={styles.footerPriceLabel}>
                ASKING PRICE
              </Text>

              <Text style={styles.footerPrice} numberOfLines={1}>
                {formattedPrice}
              </Text>
            </View>
          ) : null}

          {price !== '' && numericPrice >= 10000 ? (
            <View style={styles.footerPriceBox}>
              <Text style={styles.footerPriceLabel}>
                LISTING FEE
              </Text>

              <Text style={styles.footerPrice} numberOfLines={1}>
                {formattedListingFee}
              </Text>
            </View>
          ) : null}
          <TouchableOpacity
            style={[
              styles.submitButton,
              submitting && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            activeOpacity={0.85}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <ActivityIndicator color="#FFFFFF" size="small" />

                <Text style={styles.submitButtonText}>
                  Posting...
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.submitButtonText}>
                  Post My {noun}
                </Text>

                <Text style={styles.submitArrow}>→</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* BRAND PICKER: full screen page, so the list can always scroll */}
      <Modal
        visible={brandDropdownVisible}
        animationType="slide"
        onRequestClose={closeBrandDropdown}
      >
        <View
          style={[
            {
              width: '100%',
              backgroundColor: '#FFFFFF',
              paddingTop: Platform.OS === 'ios' ? 48 : 0,
            },
            Platform.OS === 'web' ? { height: screenHeight } : { flex: 1 },
          ]}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingVertical: 14,
              backgroundColor: '#F1E8FC',
            }}
          >
            <Text style={{ color: '#5B2A86', fontSize: 18, fontWeight: '900' }}>
              Select {noun} Brand
            </Text>

            <TouchableOpacity
              onPress={closeBrandDropdown}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel="Close"
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#FFFFFF',
              }}
            >
              <Text style={{ color: '#5B2A86', fontSize: 15, fontWeight: '900' }}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={{
              height: 46,
              margin: 12,
              paddingHorizontal: 14,
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: '#CDB2EA',
              color: '#2E1A47',
              fontSize: 14,
            }}
            placeholder="🔍 Search brand"
            placeholderTextColor="#98A2B3"
            value={brandSearch}
            onChangeText={setBrandSearch}
          />

          <ScrollView
            style={{ flex: 1, minHeight: 0 }}
            contentContainerStyle={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              paddingHorizontal: 8,
              paddingBottom: 40,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
          >
            {shownBrands.map((item) => {
              const isSelected = brand === item.label;

              return (
                <View key={item.label} style={{ width: '33.333%', padding: 4 }}>
                  <TouchableOpacity
                    onPress={() => selectBrand(item.label)}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    style={{
                      height: 100,
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingHorizontal: 4,
                      borderRadius: 16,
                      backgroundColor: item.color.soft,
                      borderWidth: isSelected ? 2.5 : 1,
                      borderColor: isSelected
                        ? item.color.main
                        : item.color.main + '55',
                    }}
                  >
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 22,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: item.color.main,
                      }}
                    >
                      <Text
                        style={{
                          color: '#FFFFFF',
                          fontSize: 13,
                          fontWeight: '900',
                        }}
                      >
                        {isSelected ? '✓' : item.short}
                      </Text>
                    </View>

                    <Text
                      numberOfLines={2}
                      style={{
                        marginTop: 7,
                        color: item.color.main,
                        fontSize: 11,
                        fontWeight: '900',
                        textAlign: 'center',
                      }}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}

            {shownBrands.length === 0 ? (
              <Text style={{ padding: 12, color: '#7A6A8F' }}>
                No brand found
              </Text>
            ) : null}
          </ScrollView>
        </View>
      </Modal>


      <Modal
        visible={mapVisible}
        animationType="slide"
        onRequestClose={() => setMapVisible(false)}
      >
        <View style={styles.mapScreen}>
          <View style={styles.mapHeader}>
            <View>
              <Text style={styles.mapHeaderTitle}>
                Select Car Location
              </Text>
              <Text style={styles.mapHeaderSub}>
                Choose your preferred location method
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setMapVisible(false)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel="Close"
            >
              <Text style={styles.mapClose}>×</Text>
            </TouchableOpacity>
          </View>

          {locationMode === 'manual' ? (
            <ScrollView
              style={{ flex: 1, padding: 20 }}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.label}>City</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter city"
                placeholderTextColor="#98A2B3"
                autoCapitalize="words"
                value={manualCity}
                onChangeText={setManualCity}
              />

              <Text style={styles.label}>Area / Layout</Text>
              <TextInput
                style={styles.input}
                placeholder="Eg: Enter Your Area"
                placeholderTextColor="#98A2B3"
                autoCapitalize="words"
                value={manualArea}
                onChangeText={setManualArea}
              />

              <Text style={styles.label}>State</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter state"
                placeholderTextColor="#98A2B3"
                autoCapitalize="words"
                value={manualState}
                onChangeText={setManualState}
              />

              <Text style={styles.label}>PIN Code</Text>
              <TextInput
                style={styles.input}
                placeholder="6-digit PIN code"
                placeholderTextColor="#98A2B3"
                keyboardType="numeric"
                maxLength={6}
                value={manualPincode}
                onChangeText={(text) =>
                  setManualPincode(text.replace(/[^0-9]/g, ''))
                }
              />

              <TouchableOpacity
                style={[styles.mapPrimaryButton, { marginTop: 20 }]}
                onPress={saveManualLocation}
              >
                <Text style={styles.mapPrimaryButtonText}>
                  Save Location
                </Text>
              </TouchableOpacity>
            </ScrollView>
          ) : Platform.OS === 'web' ? (
            <View style={styles.webMapFallback}>
              <Text style={styles.webMapPin}>📍</Text>

              <Text style={styles.webMapTitle}>
                Current Location
              </Text>

              <Text style={styles.webMapText}>
                You can use GPS or enter your car's location manually.
                Interactive map selection is available in the native app.
              </Text>

              <TouchableOpacity
                style={styles.mapPrimaryButton}
                onPress={useCurrentLocation}
              >
                <Text style={styles.mapPrimaryButtonText}>
                  Use Current Location
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.mapSecondaryButton, { marginTop: 10 }]}
                onPress={() => setLocationMode('manual')}
              >
                <Text style={styles.mapSecondaryButtonText}>
                  Enter Location Manually
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <MapView
                provider={PROVIDER_GOOGLE}
                style={{ flex: 1 }}
                initialRegion={mapRegion}
                onPress={handleMapPress}
                onRegionChangeComplete={(region) =>
                  setMapRegion(region)
                }
              >
                {selectedLocation &&
                  selectedLocation.latitude != null &&
                  selectedLocation.longitude != null && (
                    <Marker
                      coordinate={{
                        latitude: selectedLocation.latitude,
                        longitude: selectedLocation.longitude,
                      }}
                      title="Car Location"
                      description="Your selected car location"
                    />
                  )}
              </MapView>

              <View style={styles.mapFooter}>
                {selectedLocation && (
                  <View style={styles.mapSelectedCard}>
                    <Text style={styles.mapSelectedTitle}>
                      📍 {locationTitle}
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.mapSecondaryButton}
                  onPress={useCurrentLocation}
                >
                  <Text style={styles.mapSecondaryButtonText}>
                    📍 Use My Current Location
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.mapPrimaryButton}
                  onPress={confirmLocation}
                >
                  <Text style={styles.mapPrimaryButtonText}>
                    Confirm Location
                  </Text>
                </TouchableOpacity>
              </View>            </>
          )}
        </View>
      </Modal>

    </KeyboardAvoidingView>
  );
}