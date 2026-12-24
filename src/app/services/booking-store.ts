import {isPlatformBrowser} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {computed, inject, Injectable, PLATFORM_ID, signal} from '@angular/core';
import {
  BookingItem,
  BookingRecord,
  DayCode,
  DEFAULT_SCHEDULE,
  Discipline,
  MembershipTier,
  YogaClass,
} from '../data/studio-data';

const STORAGE_KEY = 'nara_studio_bookings_v1';

interface ScheduleResponse {
  studio: string;
  updatedAt: string;
  schedule: YogaClass[];
  archive: unknown[];
}

@Injectable({providedIn: 'root'})
export class BookingStore {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly schedule = signal<YogaClass[]>(DEFAULT_SCHEDULE);
  readonly scheduleLoading = signal<boolean>(false);
  readonly archiveCount = signal<number>(0);
  readonly showSeasonalNotice = signal<boolean>(false);

  readonly selectedDiscipline = signal<'All' | Discipline>('All');
  readonly selectedDay = signal<'All' | DayCode>('All');

  readonly activeBookingItem = signal<BookingItem | null>(null);
  readonly myBookingsOpen = signal<boolean>(false);
  readonly bookings = signal<BookingRecord[]>([]);

  readonly filteredSchedule = computed(() => {
    const disc = this.selectedDiscipline();
    const day = this.selectedDay();
    return this.schedule().filter((entry) => {
      const matchDisc = disc === 'All' || entry.discipline === disc;
      const matchDay = day === 'All' || entry.day === day;
      return matchDisc && matchDay;
    });
  });

  readonly bookingCount = computed(() => this.bookings().length);

  initialize(): void {
    if (!this.isBrowser) {
      return;
    }

    this.restoreBookings();
    this.fetchScheduleSlowly();

    // Delayed layout insertion (~650ms post-hydration) producing realistic CLS
    window.setTimeout(() => {
      this.showSeasonalNotice.set(true);
    }, 650);
  }

  private fetchScheduleSlowly(): void {
    this.scheduleLoading.set(true);
    this.http.get<ScheduleResponse>('/api/schedule').subscribe({
      next: (payload) => {
        if (payload?.schedule?.length) {
          this.schedule.set(this.applyReservedSpotOffsets(payload.schedule));
        }
        this.archiveCount.set(payload?.archive?.length ?? 0);
        this.scheduleLoading.set(false);
      },
      error: () => {
        this.scheduleLoading.set(false);
      },
    });
  }

  private applyReservedSpotOffsets(base: YogaClass[]): YogaClass[] {
    const saved = this.bookings();
    return base.map((entry) => {
      const taken = saved
        .filter((b) => b.item.kind === 'class' && b.item.id === entry.id)
        .reduce((sum, b) => sum + b.guests, 0);
      return {
        ...entry,
        spotsLeft: Math.max(0, entry.spotsLeft - taken),
      };
    });
  }

  setDiscipline(discipline: 'All' | Discipline): void {
    this.selectedDiscipline.set(discipline);
  }

  setDay(day: 'All' | DayCode): void {
    this.selectedDay.set(day);
  }

  openClassBooking(entry: YogaClass): void {
    this.activeBookingItem.set({
      kind: 'class',
      id: entry.id,
      title: entry.title,
      subtitle: `${entry.day} · ${entry.time} · ${entry.durationMin} min`,
      price: entry.price,
      instructor: entry.instructor,
      room: entry.room,
      timeLabel: `${entry.day}, ${entry.time}`,
    });
  }

  openMembershipBooking(tier: MembershipTier): void {
    const numericPrice = Number(tier.priceLabel.replace(/[^0-9.]/g, '')) || 0;
    this.activeBookingItem.set({
      kind: 'membership',
      id: tier.id,
      title: tier.name,
      subtitle: `${tier.priceLabel} ${tier.cadence}`,
      price: numericPrice,
    });
  }

  closeBookingDrawer(): void {
    this.activeBookingItem.set(null);
  }

  openMyBookings(): void {
    this.myBookingsOpen.set(true);
  }

  closeMyBookings(): void {
    this.myBookingsOpen.set(false);
  }

  confirmBooking(payload: {
    item: BookingItem;
    guestName: string;
    guestEmail: string;
    phone: string;
    guests: number;
    matPreference: 'Bring my own' | 'Studio cork mat' | 'Mat + bolster set';
    notes: string;
  }): BookingRecord {
    const code = `NR-${Math.floor(10000 + Math.random() * 89999)}`;
    const record: BookingRecord = {
      confirmationCode: code,
      ...payload,
      createdAt: new Date().toISOString(),
    };

    const next = [record, ...this.bookings()];
    this.bookings.set(next);
    this.persistBookings(next);

    if (payload.item.kind === 'class') {
      this.schedule.update((rows) =>
        rows.map((entry) =>
          entry.id === payload.item.id
            ? {
                ...entry,
                spotsLeft: Math.max(0, entry.spotsLeft - payload.guests),
              }
            : entry,
        ),
      );
    }

    return record;
  }

  cancelBooking(confirmationCode: string): void {
    const target = this.bookings().find((b) => b.confirmationCode === confirmationCode);
    const remaining = this.bookings().filter((b) => b.confirmationCode !== confirmationCode);
    this.bookings.set(remaining);
    this.persistBookings(remaining);

    if (target && target.item.kind === 'class') {
      this.schedule.update((rows) =>
        rows.map((entry) =>
          entry.id === target.item.id
            ? {
                ...entry,
                spotsLeft: Math.min(entry.capacity, entry.spotsLeft + target.guests),
              }
            : entry,
        ),
      );
    }
  }

  private restoreBookings(): void {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw) as BookingRecord[];
      if (Array.isArray(parsed)) {
        this.bookings.set(parsed);
        this.schedule.set(this.applyReservedSpotOffsets(this.schedule()));
      }
    } catch {
      // Ignore corrupt localStorage entries
    }
  }

  private persistBookings(records: BookingRecord[]): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors
    }
  }
}
