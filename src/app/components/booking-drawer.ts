import {ChangeDetectionStrategy, Component, computed, effect, inject, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {BookingRecord} from '../data/studio-data';
import {BookingStore} from '../services/booking-store';

@Component({
  selector: 'app-booking-drawer',
  imports: [ReactiveFormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.activeBookingItem(); as item) {
      <div
        class="fixed inset-0 z-50 flex justify-end"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-drawer-title"
        (keydown.escape)="close()"
      >
        <button
          type="button"
          aria-label="Close booking panel"
          (click)="close()"
          class="absolute inset-0 bg-[#171716]/45 heavy-glass-band cursor-default"
        ></button>
        <div
          class="relative z-10 flex h-full w-full max-w-lg flex-col bg-white text-[#171716] border-l border-[#e4e1da] shadow-xl overflow-y-auto"
        >
          <div class="flex items-start justify-between gap-4 border-b border-[#e4e1da] px-6 py-6 sm:px-8">
            <div>
              <p class="text-xs tracking-wide text-[#5a5853]">
                @if (item.kind === 'class') {
                  Class reservation
                } @else {
                  Pass inquiry & booking
                }
              </p>
              <h2
                id="booking-drawer-title"
                class="mt-1 font-display text-3xl font-normal tracking-tight text-[#171716]"
              >
                {{ item.title }}
              </h2>
              <p class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#5a5853]">
                <span>{{ item.subtitle }}</span>
                @if (item.instructor) {
                  <span aria-hidden="true">·</span>
                  <span>{{ item.instructor }}</span>
                }
                @if (item.room) {
                  <span aria-hidden="true">·</span>
                  <span>{{ item.room }}</span>
                }
              </p>
            </div>

            <button
              type="button"
              (click)="close()"
              aria-label="Close booking panel"
              class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#e4e1da] text-[#171716] transition-colors hover:bg-[#f0eee9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3a32]"
            >
              <mat-icon class="!text-[20px] !w-5 !h-5">close</mat-icon>
            </button>
          </div>

          <div class="flex-1 px-6 py-6 sm:px-8">
            @if (confirmedRecord(); as record) {
              <div class="space-y-6">
                <div class="border border-[#d3dcd7] bg-[#f4f7f5] p-6">
                  <div class="flex items-center gap-2 text-[#1f3a32]">
                    <mat-icon class="!text-[20px] !w-5 !h-5">check_circle</mat-icon>
                    <span class="text-sm font-semibold">Reservation confirmed</span>
                  </div>
                  <p class="mt-3 text-sm leading-relaxed text-[#2f3b37]">
                    We reserved
                    <span class="font-semibold tabular-nums">
                      {{ record.guests }} {{ record.guests === 1 ? 'mat' : 'mats' }}
                    </span>
                    for {{ record.guestName }}. A calendar summary was prepared for
                    <span class="font-medium">{{ record.guestEmail }}</span>.
                  </p>
                  <div class="mt-5 grid grid-cols-2 gap-4 border-t border-[#d3dcd7] pt-4 text-sm">
                    <div>
                      <p class="text-xs text-[#5a5853]">Confirmation</p>
                      <p class="mt-1 font-mono font-medium text-[#171716] tabular-nums">
                        {{ record.confirmationCode }}
                      </p>
                    </div>
                    <div>
                      <p class="text-xs text-[#5a5853]">Total due at studio</p>
                      <p class="mt-1 font-mono font-medium text-[#171716] tabular-nums">
                        &#36;{{ record.item.price * record.guests }}
                      </p>
                    </div>
                    <div>
                      <p class="text-xs text-[#5a5853]">Mat preference</p>
                      <p class="mt-1 text-[#171716]">{{ record.matPreference }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-[#5a5853]">Studio address</p>
                      <p class="mt-1 text-[#171716]">412 W. Alder St</p>
                    </div>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    (click)="openSavedBookings()"
                    class="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#1f3a32] bg-[#1f3a32] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#172d27] whitespace-nowrap shrink-0"
                  >
                    <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">event_note</mat-icon>
                    <span>View My Bookings</span>
                  </button>
                  <button
                    type="button"
                    (click)="close()"
                    class="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#e4e1da] px-5 py-2.5 text-sm font-medium text-[#171716] transition-colors hover:bg-[#f0eee9] whitespace-nowrap shrink-0"
                  >
                    Back to Studio
                  </button>
                </div>
              </div>
            } @else {
              <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-5" novalidate>
                <div>
                  <label for="booking-name" class="block text-sm font-medium text-[#171716]">
                    Full name
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    formControlName="guestName"
                    autocomplete="name"
                    placeholder="Claire Bennett"
                    class="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#d6d2c9] bg-[#fcfcfb] px-3.5 py-2.5 text-sm text-[#171716] placeholder:text-[#8c887f] focus:border-[#1f3a32] focus:outline-none focus:ring-1 focus:ring-[#1f3a32]"
                  />
                  @if (showError('guestName')) {
                    <p class="mt-1 text-xs text-[#8f2d26]">Please enter your full name.</p>
                  }
                </div>

                <div>
                  <label for="booking-email" class="block text-sm font-medium text-[#171716]">
                    Email address
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    formControlName="guestEmail"
                    autocomplete="email"
                    placeholder="claire@example.com"
                    class="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#d6d2c9] bg-[#fcfcfb] px-3.5 py-2.5 text-sm text-[#171716] placeholder:text-[#8c887f] focus:border-[#1f3a32] focus:outline-none focus:ring-1 focus:ring-[#1f3a32]"
                  />
                  @if (showError('guestEmail')) {
                    <p class="mt-1 text-xs text-[#8f2d26]">Please provide a valid email address.</p>
                  }
                </div>

                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label for="booking-phone" class="block text-sm font-medium text-[#171716]">
                      Phone (optional)
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      formControlName="phone"
                      autocomplete="tel"
                      placeholder="(503) 555-0194"
                      class="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#d6d2c9] bg-[#fcfcfb] px-3.5 py-2.5 text-sm text-[#171716] placeholder:text-[#8c887f] focus:border-[#1f3a32] focus:outline-none focus:ring-1 focus:ring-[#1f3a32]"
                    />
                  </div>

                  <div>
                    <label for="booking-guests" class="block text-sm font-medium text-[#171716]">
                      Number of mats
                    </label>
                    <select
                      id="booking-guests"
                      formControlName="guests"
                      class="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#d6d2c9] bg-[#fcfcfb] px-3.5 py-2.5 text-sm text-[#171716] focus:border-[#1f3a32] focus:outline-none focus:ring-1 focus:ring-[#1f3a32]"
                    >
                      <option [ngValue]="1">1 mat</option>
                      <option [ngValue]="2">2 mats</option>
                      <option [ngValue]="3">3 mats</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label for="booking-mat" class="block text-sm font-medium text-[#171716]">
                    Mat & props preference
                  </label>
                  <select
                    id="booking-mat"
                    formControlName="matPreference"
                    class="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#d6d2c9] bg-[#fcfcfb] px-3.5 py-2.5 text-sm text-[#171716] focus:border-[#1f3a32] focus:outline-none focus:ring-1 focus:ring-[#1f3a32]"
                  >
                    <option value="Studio cork mat">Studio cork mat (complimentary)</option>
                    <option value="Mat + bolster set">Mat + bolster & blanket set</option>
                    <option value="Bring my own">Bring my own mat</option>
                  </select>
                </div>

                <div>
                  <label for="booking-notes" class="block text-sm font-medium text-[#171716]">
                    Injuries or practice notes (optional)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows="3"
                    formControlName="notes"
                    placeholder="Wrist sensitivity, pregnancy, or first time at the studio..."
                    class="mt-1.5 w-full rounded-lg border border-[#d6d2c9] bg-[#fcfcfb] px-3.5 py-2.5 text-sm text-[#171716] placeholder:text-[#8c887f] focus:border-[#1f3a32] focus:outline-none focus:ring-1 focus:ring-[#1f3a32]"
                  ></textarea>
                </div>

                <div class="border-t border-[#e4e1da] pt-5 flex items-baseline justify-between">
                  <span class="text-sm text-[#5a5853]">Pay at arrival</span>
                  <span class="font-mono text-xl font-medium text-[#171716] tabular-nums">
                    &#36;{{ estimatedTotal() }}
                  </span>
                </div>

                <button
                  type="submit"
                  class="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1f3a32] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#172d27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3a32]"
                >
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">event_available</mat-icon>
                  <span>Confirm Reservation</span>
                </button>
              </form>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class BookingDrawer {
  readonly store = inject(BookingStore);
  readonly confirmedRecord = signal<BookingRecord | null>(null);
  private readonly submitted = signal<boolean>(false);

  readonly form = new FormGroup({
    guestName: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(2)]}),
    guestEmail: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    phone: new FormControl('', {nonNullable: true}),
    guests: new FormControl(1, {nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(3)]}),
    matPreference: new FormControl<'Bring my own' | 'Studio cork mat' | 'Mat + bolster set'>('Studio cork mat', {
      nonNullable: true,
    }),
    notes: new FormControl('', {nonNullable: true}),
  });

  readonly guestCount = signal<number>(1);

  readonly estimatedTotal = computed(() => {
    const item = this.store.activeBookingItem();
    if (!item) {
      return 0;
    }
    return item.price * this.guestCount();
  });

  constructor() {
    this.form.controls.guests.valueChanges.subscribe((value) => {
      this.guestCount.set(Number(value) || 1);
    });

    effect(() => {
      if (this.store.activeBookingItem()) {
        this.confirmedRecord.set(null);
        this.submitted.set(false);
        this.guestCount.set(this.form.controls.guests.value);
      }
    });
  }

  showError(controlName: 'guestName' | 'guestEmail'): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || this.submitted());
  }

  submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const item = this.store.activeBookingItem();
    if (!item) {
      return;
    }

    const raw = this.form.getRawValue();
    const record = this.store.confirmBooking({
      item,
      guestName: raw.guestName.trim(),
      guestEmail: raw.guestEmail.trim(),
      phone: raw.phone.trim(),
      guests: Number(raw.guests) || 1,
      matPreference: raw.matPreference,
      notes: raw.notes.trim(),
    });
    this.confirmedRecord.set(record);
  }

  close(): void {
    this.store.closeBookingDrawer();
  }

  openSavedBookings(): void {
    this.store.closeBookingDrawer();
    this.store.openMyBookings();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  stopPropagation(event: MouseEvent): void {
    event.stopPropagation();
  }
}
