export const carsData = [
  {
    id: 1,
    name: 'Mercedes-Benz S-Class',
    brand: 'Mercedes-Benz',
    price: 95000,
    year: 2024,
    mileage: 0,
    fuelType: 'Hybrid',
    transmission: 'Automatic',
    seats: 5,
    color: 'Black',
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800',
    images: [
      'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800',
      'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=800'
    ],
    description: 'Luxury sedan with cutting-edge technology and supreme comfort.',
    features: ['Leather Seats', 'Sunroof', 'Navigation', 'Parking Sensors', 'Cruise Control'],
    category: 'Luxury',
    available: true,
    rating: 4.9
  },
  {
    id: 2,
    name: 'BMW X5',
    brand: 'BMW',
    price: 72000,
    year: 2024,
    mileage: 0,
    fuelType: 'Diesel',
    transmission: 'Automatic',
    seats: 7,
    color: 'White',
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
    images: [
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800'
    ],
    description: 'Powerful SUV perfect for families and adventure.',
    features: ['4WD', 'Leather Seats', 'Sunroof', 'Apple CarPlay', 'Heated Seats'],
    category: 'SUV',
    available: true,
    rating: 4.8
  },
  {
    id: 3,
    name: 'Audi A4',
    brand: 'Audi',
    price: 48000,
    year: 2023,
    mileage: 5000,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    seats: 5,
    color: 'Silver',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
    images: [
      'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800'
    ],
    description: 'Elegant sedan with sporty performance and refined interior.',
    features: ['Navigation', 'Bluetooth', 'Parking Sensors', 'LED Lights'],
    category: 'Sedan',
    available: true,
    rating: 4.7
  },
  {
    id: 4,
    name: 'Tesla Model 3',
    brand: 'Tesla',
    price: 52000,
    year: 2024,
    mileage: 0,
    fuelType: 'Electric',
    transmission: 'Automatic',
    seats: 5,
    color: 'Blue',
    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800',
    images: [
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800'
    ],
    description: 'Revolutionary electric vehicle with autopilot capabilities.',
    features: ['Autopilot', 'Premium Audio', 'Glass Roof', 'Supercharging'],
    category: 'Electric',
    available: true,
    rating: 4.9
  },
  {
    id: 5,
    name: 'Toyota Camry',
    brand: 'Toyota',
    price: 32000,
    year: 2023,
    mileage: 8000,
    fuelType: 'Hybrid',
    transmission: 'Automatic',
    seats: 5,
    color: 'Red',
    image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800',
    images: [
      'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800'
    ],
    description: 'Reliable and fuel-efficient family sedan.',
    features: ['Backup Camera', 'Bluetooth', 'Cruise Control', 'USB Ports'],
    category: 'Sedan',
    available: true,
    rating: 4.6
  },
  {
    id: 6,
    name: 'Porsche 911',
    brand: 'Porsche',
    price: 125000,
    year: 2024,
    mileage: 0,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    seats: 4,
    color: 'Yellow',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800',
    images: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800'
    ],
    description: 'Iconic sports car with breathtaking performance.',
    features: ['Sport Mode', 'Premium Sound', 'Carbon Fiber', 'Track Package'],
    category: 'Sports',
    available: true,
    rating: 5.0
  },
  {
    id: 7,
    name: 'Honda CR-V',
    brand: 'Honda',
    price: 38000,
    year: 2023,
    mileage: 12000,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    seats: 5,
    color: 'Gray',
    image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800',
    images: [
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800'
    ],
    description: 'Versatile SUV with spacious interior and great fuel economy.',
    features: ['AWD', 'Sunroof', 'Apple CarPlay', 'Lane Assist'],
    category: 'SUV',
    available: true,
    rating: 4.5
  },
  {
    id: 8,
    name: 'Ford Mustang',
    brand: 'Ford',
    price: 58000,
    year: 2024,
    mileage: 0,
    fuelType: 'Petrol',
    transmission: 'Manual',
    seats: 4,
    color: 'Red',
    image: 'https://images.unsplash.com/photo-1584345604476-8ec5f5d3e0c0?w=800',
    images: [
      'https://images.unsplash.com/photo-1584345604476-8ec5f5d3e0c0?w=800'
    ],
    description: 'American muscle car with raw power and classic styling.',
    features: ['V8 Engine', 'Sport Exhaust', 'Performance Tires', 'Track Apps'],
    category: 'Sports',
    available: true,
    rating: 4.8
  }
];

export const getBrands = () => {
  return [...new Set(carsData.map(car => car.brand))];
};

export const getCategories = () => {
  return [...new Set(carsData.map(car => car.category))];
};

export const getFuelTypes = () => {
  return [...new Set(carsData.map(car => car.fuelType))];
};
