import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {BookingStore} from '../services/booking-store';

@Component({
  selector: 'app-my-bookings-modal',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.myBookingsOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="my-bookings-title"
        (keydown.escape)="store.closeMyBookings()"
      >
        <button
          type="button"
          aria-label="Close saved reservations"
          (click)="store.closeMyBookings()"
          class="absolute inset-0 bg-[#171716]/45 heavy-glass-band cursor-default"
        ></button>
        <div
          class="relative z-10 w-full max-w-xl border border-[#e4e1da] bg-white text-[#171716] shadow-xl max-h-[85vh] flex flex-col"
        >
          <div class="flex items-center justify-between border-b border-[#e4e1da] px-6 py-5">
            <div>
              <h2 id="my-bookings-title" class="font-display text-3xl font-normal tracking-tight">
                Saved Reservations
              </h2>
              <p class="mt-0.5 text-sm text-[#5a5853]">
                Stored locally in this browser session
              </p>
            </div>
            <button
              type="button"
              (click)="store.closeMyBookings()"
              aria-label="Close saved reservations"
              class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#e4e1da] transition-colors hover:bg-[#f0eee9]"
            >
              <mat-icon class="!text-[20px] !w-5 !h-5">close</mat-icon>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto px-6 py-5">
            @if (store.bookings().length === 0) {
              <div class="py-12 text-center">
                <mat-icon class="!text-[32px] !w-8 !h-8 text-[#8c887f]">calendar_today</mat-icon>
                <p class="mt-3 text-base font-medium text-[#171716]">No mats reserved yet</p>
                <p class="mt-1 text-sm text-[#5a5853]">
                  Select any weekly class or membership pass to reserve your spot.
                </p>
              </div>
            } @else {
              <div class="divide-y divide-[#e4e1da]">
                @for (record of store.bookings(); track record.confirmationCode) {
                  <div class="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                    <div class="min-w-0">
                      <p class="text-xs font-mono text-[#5a5853] tabular-nums">
                        {{ record.confirmationCode }}
                        <span aria-hidden="true" class="mx-1.5">·</span>
                        {{ record.item.subtitle }}
                      </p>
                      <h3 class="mt-1 font-display text-xl font-semibold text-[#171716]">
                        {{ record.item.title }}
                      </h3>
                      <p class="mt-1 text-sm text-[#5a5853]">
                        {{ record.guestName }} · {{ record.guests }}
                        {{ record.guests === 1 ? 'mat' : 'mats' }} · {{ record.matPreference }}
                      </p>
                    </div>
                    <button
                      type="button"
                      (click)="store.cancelBooking(record.confirmationCode)"
                      class="inline-flex min-h-[40px] items-center justify-center gap-1.5 self-start rounded-lg border border-[#d6d2c9] px-3.5 py-2 text-xs font-medium text-[#5a5853] transition-colors hover:border-[#8f2d26] hover:text-[#8f2d26] whitespace-nowrap shrink-0"
                    >
                      <mat-icon class="!text-[16px] !w-4 !h-4">delete_outline</mat-icon>
                      <span>Cancel</span>
                    </button>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class MyBookingsModal {
  readonly store = inject(BookingStore);

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.store.closeMyBookings();
    }
  }

  stopPropagation(event: MouseEvent): void {
    event.stopPropagation();
  }
}
