import fs from 'fs';
import path from 'path';
import { Profile, Ride, Subscription, Verification } from './types';

interface DatabaseSchema {
  profiles: Profile[];
  rides: Ride[];
  subscriptions: Subscription[];
  verifications: Verification[];
}

const DB_FILE = path.join(process.cwd(), 'db.json');

const DEFAULT_PROFILES: Profile[] = [
  {
    id: 'user-john',
    name: 'John Doe',
    phone: '+91 98765 43210',
    instagram: '@john_travels',
    linkedin: 'linkedin.com/in/johndoe',
    homeAddress: '12 Main St, Sector 4, Bangalore, India'
  },
  {
    id: 'user-sarah',
    name: 'Sarah Smith',
    phone: '+91 87654 32109',
    instagram: '@sarah_wanderlust',
    linkedin: 'linkedin.com/in/sarahsmith',
    homeAddress: '88 High Street, Indiranagar, Bangalore, India'
  },
  {
    id: 'user-david',
    name: 'David Lee',
    phone: '+91 76543 21098',
    instagram: '@david_on_road',
    linkedin: 'linkedin.com/in/davidlee',
    homeAddress: '55 Lake View Road, Pune, India'
  },
  {
    id: 'user-priya',
    name: 'Priya Sharma',
    phone: '+91 65432 10987',
    instagram: '@priya_explores',
    linkedin: 'linkedin.com/in/priyasharma',
    homeAddress: '23 Orchid Apartments, Mumbai, India'
  },
  {
    id: 'user-alex',
    name: 'Alex Mercer',
    phone: '+91 54321 09876',
    instagram: '@alex_mercer',
    linkedin: 'linkedin.com/in/alexmercer',
    homeAddress: '104 Tech Park Avenue, Bangalore, India'
  },
  {
    id: 'user-emma',
    name: 'Emma Watson',
    phone: '+91 43210 98765',
    instagram: '@emma_w',
    linkedin: 'linkedin.com/in/emmawatson',
    homeAddress: '9 Park Lane, Delhi, India'
  },
  {
    id: 'user-kabir',
    name: 'Kabir Singh',
    phone: '+91 32109 87654',
    instagram: '@kabir_rides',
    linkedin: 'linkedin.com/in/kabirsingh',
    homeAddress: '15 Ridge Road, Chandigarh, India'
  }
];

const DEFAULT_RIDES: Ride[] = [
  {
    id: 'ride-1',
    userId: 'user-john',
    mode: 'solo',
    destination: 'Goa',
    travelDate: '2026-10-12',
    budget: 8000,
    description: 'Looking for someone to share a scooter ride and split cafe bills.',
    status: 'active',
    createdAt: '2026-08-14T10:00:00.000Z'
  },
  {
    id: 'ride-2',
    userId: 'user-sarah',
    mode: 'group',
    destination: 'Manali',
    travelDate: '2026-10-15',
    budget: 15000,
    description: 'Planning a group trek up to Hampta Pass. Already have 3 people, looking for 2 more.',
    status: 'active',
    createdAt: '2026-08-14T11:00:00.000Z'
  },
  {
    id: 'ride-3',
    userId: 'user-david',
    mode: 'solo',
    destination: 'Goa',
    travelDate: '2026-10-12',
    budget: 7500,
    description: 'Budget beach hop trip. Prefer staying in hostels.',
    status: 'active',
    createdAt: '2026-08-14T12:00:00.000Z'
  },
  {
    id: 'ride-4',
    userId: 'user-priya',
    mode: 'group',
    destination: 'Goa',
    travelDate: '2026-10-14',
    budget: 10000,
    description: 'Group of girls planning a weekend getaway in South Goa. Safe travel partners only.',
    status: 'active',
    createdAt: '2026-08-14T13:00:00.000Z'
  },
  {
    id: 'ride-5',
    userId: 'user-alex',
    mode: 'solo',
    destination: 'Goa',
    travelDate: '2026-10-11',
    budget: 9000,
    description: 'Renting an SUV and driving from Bangalore. Happy to pool.',
    status: 'active',
    createdAt: '2026-08-14T14:00:00.000Z'
  },
  {
    id: 'ride-6',
    userId: 'user-emma',
    mode: 'solo',
    destination: 'Goa',
    travelDate: '2026-10-12',
    budget: 8500,
    description: 'Exploring cafes and working remotely from beach shacks.',
    status: 'active',
    createdAt: '2026-08-14T15:00:00.000Z'
  },
  {
    id: 'ride-7',
    userId: 'user-kabir',
    mode: 'solo',
    destination: 'Manali',
    travelDate: '2026-10-16',
    budget: 12000,
    description: 'Biker trip from Delhi. Seeking riding companion.',
    status: 'active',
    createdAt: '2026-08-14T16:00:00.000Z'
  }
];

export function getDb(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    const initialDb: DatabaseSchema = {
      profiles: DEFAULT_PROFILES,
      rides: DEFAULT_RIDES,
      subscriptions: [],
      verifications: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw) as DatabaseSchema;
  } catch (e) {
    // If corrupt, recreate
    const initialDb: DatabaseSchema = {
      profiles: DEFAULT_PROFILES,
      rides: DEFAULT_RIDES,
      subscriptions: [],
      verifications: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }
}

export function writeDb(db: DatabaseSchema): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}
