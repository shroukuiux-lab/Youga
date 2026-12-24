export type Discipline = 'Vinyasa' | 'Hatha' | 'Yin' | 'Breathwork';
export type DayCode = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface YogaClass {
  id: string;
  title: string;
  discipline: Discipline;
  day: DayCode;
  time: string;
  durationMin: number;
  instructor: string;
  room: string;
  level: string;
  price: number;
  spotsLeft: number;
  capacity: number;
}

export interface PracticeCard {
  number: string;
  title: string;
  discipline: Discipline;
  duration: string;
  level: string;
  summary: string;
  imageUrl?: string;
  imageAlt?: string;
  featured: boolean;
}

export interface InstructorProfile {
  name: string;
  role: string;
  credentials: string;
  bio: string;
  scheduleNote: string;
  imageUrl: string;
  imageAlt: string;
  testimonial: {
    quote: string;
    author: string;
    detail: string;
  };
}

export interface MembershipTier {
  id: string;
  name: string;
  priceLabel: string;
  cadence: string;
  summary: string;
  features: string[];
  actionLabel: string;
  highlighted?: boolean;
}

export interface BookingItem {
  kind: 'class' | 'membership';
  id: string;
  title: string;
  subtitle: string;
  price: number;
  instructor?: string;
  room?: string;
  timeLabel?: string;
}

export interface BookingRecord {
  confirmationCode: string;
  item: BookingItem;
  guestName: string;
  guestEmail: string;
  phone: string;
  guests: number;
  matPreference: 'Bring my own' | 'Studio cork mat' | 'Mat + bolster set';
  notes: string;
  createdAt: string;
}

export const HERO_IMAGE_URL = '/src/assets/images/hero_yoga_sanctuary_1798114910457.jpg';

export const PRACTICES: PracticeCard[] = [
  {
    number: '01',
    title: 'Vinyasa Flow',
    discipline: 'Vinyasa',
    duration: '65 min',
    level: 'All levels',
    summary:
      'Breath-paced sequences building shoulder stability, hip mobility, and steady cardiovascular heat without rushing transitions.',
    imageUrl: '/src/assets/images/class_vinyasa_flow_1798114910867.jpg',
    imageAlt: 'Small-group Vinyasa yoga class practicing side-angle stretches on cork mats',
    featured: true,
  },
  {
    number: '02',
    title: 'Restorative Yin',
    discipline: 'Yin',
    duration: '75 min',
    level: 'Open practice',
    summary:
      'Supported floor postures held for three to five minutes with wool blankets and linen bolsters to soften connective tissue.',
    imageUrl: '/src/assets/images/class_restorative_yin_1798114911211.jpg',
    imageAlt: 'Natural linen yoga bolster, cork blocks, and charcoal wool blanket arranged in stone studio',
    featured: false,
  },
  {
    number: '03',
    title: 'Grounded Hatha',
    discipline: 'Hatha',
    duration: '60–65 min',
    level: 'Foundations',
    summary:
      'Classical standing shapes and deliberate holds with hands-on alignment guidance limited to eight mats per session.',
    featured: false,
  },
  {
    number: '04',
    title: 'Breath & Stillness',
    discipline: 'Breathwork',
    duration: '45–50 min',
    level: 'Open practice',
    summary:
      'Guided nasal cadence, extended exhalations, and quiet seated observation designed to steady the nervous system.',
    featured: false,
  },
];

export const INSTRUCTORS: InstructorProfile[] = [
  {
    name: 'Maya Lin',
    role: 'Founder & Lead Vinyasa Teacher',
    credentials: 'E-RYT 500 · 11 years teaching',
    bio: 'Trained in Mysore and Copenhagen, Maya structures every class around clear joint mechanics, unhurried transitions, and generous room to breathe.',
    scheduleNote: 'Teaches Mon, Tue, Wed, Thu, Fri, Sat, Sun',
    imageUrl: '/src/assets/images/instructor_maya_lin_1798114908797.jpg',
    imageAlt: 'Portrait of Maya Lin standing beside a sunlit garden window in a plaster studio',
    testimonial: {
      quote:
        'After six months of Tuesday evening classes, my chronic shoulder tension disappeared and my morning mobility feels noticeably steadier.',
      author: 'Hannah Okafor',
      detail: 'Product Architect · Practicing 14 months',
    },
  },
  {
    name: 'Thomas Reid',
    role: 'Hatha & Breathwork Instructor',
    credentials: 'E-RYT 500 · Somatic Coach',
    bio: 'Drawing from physiotherapy principles and traditional pranayama, Thomas helps desk-bound professionals rebuild posture and sustainable daily calm.',
    scheduleNote: 'Teaches Mon, Tue, Wed, Thu, Fri, Sat',
    imageUrl: '/src/assets/images/instructor_david_chen_1798114909332.jpg',
    imageAlt: 'Portrait of Thomas Reid seated calmly in a wooden timber studio with soft daylight',
    testimonial: {
      quote:
        'Capping rooms at eight mats changes everything. Thomas remembers every injury and gives precise adjustments instead of generic cues.',
      author: 'Daniel Park',
      detail: 'Industrial Designer · Practicing 9 months',
    },
  },
];

export const MEMBERSHIPS: MembershipTier[] = [
  {
    id: 'pass-drop-in',
    name: 'Single Mat',
    priceLabel: '$28',
    cadence: 'per class',
    summary: 'Drop in for any Vinyasa, Hatha, or Breathwork session with cork mat and towel included.',
    features: [
      'Cork mat and linen towel included',
      'Access to North Light, Garden, and Stone rooms',
      'Free cancellation up to 12 hours prior',
    ],
    actionLabel: 'Book Drop-In',
  },
  {
    id: 'pass-monthly',
    name: 'Monthly Unlimited',
    priceLabel: '$165',
    cadence: 'per month',
    summary: 'Consistent weekly practice across every discipline, with priority waitlist access and guest passes.',
    features: [
      'Unlimited weekly group classes',
      'Priority booking 21 days in advance',
      'Two complimentary guest mats each month',
      'Pause anytime before renewal',
    ],
    actionLabel: 'Start Monthly Pass',
    highlighted: true,
  },
  {
    id: 'pass-private',
    name: 'Private Instruction',
    priceLabel: '$120',
    cadence: 'per hour',
    summary: 'One-on-one posture work, breath retraining, or injury recovery tailored to your body and schedule.',
    features: [
      'Dedicated 60-minute studio session',
      'Written home sequence after each visit',
      'Flexible morning or midday scheduling',
    ],
    actionLabel: 'Request Private Session',
  },
];

export const DEFAULT_SCHEDULE: YogaClass[] = [
  {
    id: 'mon-vinyasa-0730',
    title: 'Morning Vinyasa Flow',
    discipline: 'Vinyasa',
    day: 'Mon',
    time: '07:30',
    durationMin: 65,
    instructor: 'Maya Lin',
    room: 'North Light Room',
    level: 'All Levels',
    price: 28,
    spotsLeft: 3,
    capacity: 8,
  },
  {
    id: 'mon-hatha-1215',
    title: 'Midday Grounded Hatha',
    discipline: 'Hatha',
    day: 'Mon',
    time: '12:15',
    durationMin: 60,
    instructor: 'Thomas Reid',
    room: 'Garden Room',
    level: 'All Levels',
    price: 28,
    spotsLeft: 5,
    capacity: 8,
  },
  {
    id: 'mon-yin-1900',
    title: 'Restorative Yin & Bolsters',
    discipline: 'Yin',
    day: 'Mon',
    time: '19:00',
    durationMin: 75,
    instructor: 'Maya Lin',
    room: 'Stone Room',
    level: 'Open',
    price: 32,
    spotsLeft: 2,
    capacity: 8,
  },
  {
    id: 'tue-breath-0800',
    title: 'Cadence Breathwork',
    discipline: 'Breathwork',
    day: 'Tue',
    time: '08:00',
    durationMin: 45,
    instructor: 'Thomas Reid',
    room: 'North Light Room',
    level: 'Open',
    price: 24,
    spotsLeft: 4,
    capacity: 8,
  },
  {
    id: 'tue-vinyasa-1800',
    title: 'Slow Heat Vinyasa',
    discipline: 'Vinyasa',
    day: 'Tue',
    time: '18:00',
    durationMin: 65,
    instructor: 'Maya Lin',
    room: 'North Light Room',
    level: 'Intermediate',
    price: 28,
    spotsLeft: 2,
    capacity: 8,
  },
  {
    id: 'wed-hatha-0730',
    title: 'Alignment Hatha Foundations',
    discipline: 'Hatha',
    day: 'Wed',
    time: '07:30',
    durationMin: 65,
    instructor: 'Thomas Reid',
    room: 'Garden Room',
    level: 'Foundations',
    price: 28,
    spotsLeft: 6,
    capacity: 8,
  },
  {
    id: 'wed-yin-1930',
    title: 'Candlelit Deep Yin',
    discipline: 'Yin',
    day: 'Wed',
    time: '19:30',
    durationMin: 75,
    instructor: 'Maya Lin',
    room: 'Stone Room',
    level: 'Open',
    price: 32,
    spotsLeft: 1,
    capacity: 8,
  },
  {
    id: 'thu-vinyasa-0730',
    title: 'Strong Steady Vinyasa',
    discipline: 'Vinyasa',
    day: 'Thu',
    time: '07:30',
    durationMin: 65,
    instructor: 'Maya Lin',
    room: 'North Light Room',
    level: 'All Levels',
    price: 28,
    spotsLeft: 4,
    capacity: 8,
  },
  {
    id: 'thu-breath-1830',
    title: 'Evening Down-Regulation',
    discipline: 'Breathwork',
    day: 'Thu',
    time: '18:30',
    durationMin: 50,
    instructor: 'Thomas Reid',
    room: 'Stone Room',
    level: 'Open',
    price: 24,
    spotsLeft: 5,
    capacity: 8,
  },
  {
    id: 'fri-hatha-0900',
    title: 'Long-Hold Hatha',
    discipline: 'Hatha',
    day: 'Fri',
    time: '09:00',
    durationMin: 65,
    instructor: 'Thomas Reid',
    room: 'Garden Room',
    level: 'All Levels',
    price: 28,
    spotsLeft: 3,
    capacity: 8,
  },
  {
    id: 'fri-yin-1730',
    title: 'End-of-Week Unwind Yin',
    discipline: 'Yin',
    day: 'Fri',
    time: '17:30',
    durationMin: 75,
    instructor: 'Maya Lin',
    room: 'Stone Room',
    level: 'Open',
    price: 32,
    spotsLeft: 2,
    capacity: 8,
  },
  {
    id: 'sat-vinyasa-0930',
    title: 'Weekend Architectural Flow',
    discipline: 'Vinyasa',
    day: 'Sat',
    time: '09:30',
    durationMin: 75,
    instructor: 'Maya Lin',
    room: 'North Light Room',
    level: 'All Levels',
    price: 32,
    spotsLeft: 2,
    capacity: 8,
  },
  {
    id: 'sat-breath-1115',
    title: 'Quiet Breath & Seated Stillness',
    discipline: 'Breathwork',
    day: 'Sat',
    time: '11:15',
    durationMin: 50,
    instructor: 'Thomas Reid',
    room: 'Garden Room',
    level: 'Open',
    price: 24,
    spotsLeft: 6,
    capacity: 8,
  },
  {
    id: 'sun-yin-1600',
    title: 'Sunday Restorative Reset',
    discipline: 'Yin',
    day: 'Sun',
    time: '16:00',
    durationMin: 90,
    instructor: 'Maya Lin',
    room: 'Stone Room',
    level: 'Open',
    price: 36,
    spotsLeft: 3,
    capacity: 8,
  },
];

export const DAYS_FILTER: ('All' | DayCode)[] = [
  'All',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
];

export const DISCIPLINE_FILTER: ('All' | Discipline)[] = [
  'All',
  'Vinyasa',
  'Hatha',
  'Yin',
  'Breathwork',
];
