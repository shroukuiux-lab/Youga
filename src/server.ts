import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import {join} from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

interface ServerScheduleEntry {
  id: string;
  title: string;
  discipline: 'Vinyasa' | 'Hatha' | 'Yin' | 'Breathwork';
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  time: string;
  durationMin: number;
  instructor: string;
  room: string;
  level: string;
  price: number;
  spotsLeft: number;
  capacity: number;
}

const STUDIO_SCHEDULE: ServerScheduleEntry[] = [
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

// Build an uncached historical archive payload to intentionally inflate API transfer size
const ARCHIVE_RECORDS = Array.from({length: 1200}, (_, index) => ({
  sequenceId: index + 1,
  term: '2026-Q4',
  room: index % 3 === 0 ? 'North Light Room' : index % 3 === 1 ? 'Stone Room' : 'Garden Room',
  notes:
    'Small-group studio practice archive record including mat placement, ambient temperature target, prop linen count, and instructor sequence notes.',
  humidityTargetPct: 42 + (index % 7),
  tempTargetC: 21 + (index % 3),
}));

// Intentional uncached, slow schedule endpoint per requested low-performance profile
app.get('/api/schedule', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  setTimeout(() => {
    res.json({
      studio: 'Nara Studio',
      updatedAt: new Date().toISOString(),
      schedule: STUDIO_SCHEDULE,
      archive: ARCHIVE_RECORDS,
    });
  }, 850);
});

/**
 * Serve static files from /browser (short cache headers for low-performance profile)
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: 0,
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
