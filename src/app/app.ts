import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {BookingDrawer} from './components/booking-drawer';
import {MyBookingsModal} from './components/my-bookings-modal';
import {
  DAYS_FILTER,
  DayCode,
  DISCIPLINE_FILTER,
  Discipline,
  HERO_IMAGE_URL,
  INSTRUCTORS,
  MEMBERSHIPS,
  PRACTICES,
  PracticeCard,
} from './data/studio-data';
import {BookingStore} from './services/booking-store';
import {PerfProfile} from './services/perf-profile';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, MatIconModule, BookingDrawer, MyBookingsModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements AfterViewInit {
  readonly store = inject(BookingStore);
  readonly perfProfile = inject(PerfProfile);

  private readonly grainCanvasRef = viewChild<ElementRef<HTMLCanvasElement>>('grainCanvas');

  readonly heroImageUrl = HERO_IMAGE_URL;
  readonly practices = PRACTICES;
  readonly instructors = INSTRUCTORS;
  readonly memberships = MEMBERSHIPS;
  readonly daysFilter = DAYS_FILTER;
  readonly disciplineFilter = DISCIPLINE_FILTER;

  readonly mobileMenuOpen = signal<boolean>(false);
  readonly inquirySubmitted = signal<boolean>(false);
  readonly inquiryConfirmed = signal<boolean>(false);

  // Large decorative DOM cell index list for the subtle woven-linen texture layer
  readonly weaveCells: number[] = Array.from({length: 1400}, (_, index) => index);

  readonly inquiryForm = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(2)]}),
    email: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    topic: new FormControl<'First visit question' | 'Private instruction' | 'Studio membership'>(
      'First visit question',
      {nonNullable: true},
    ),
    message: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(8)]}),
  });

  ngAfterViewInit(): void {
    this.store.initialize();
    const canvas = this.grainCanvasRef()?.nativeElement;
    this.perfProfile.start(canvas);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  scrollToSection(sectionId: string): void {
    this.mobileMenuOpen.set(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }

  selectPractice(practice: PracticeCard): void {
    this.store.setDiscipline(practice.discipline);
    this.store.setDay('All');
    this.scrollToSection('schedule');
  }

  setDiscipline(discipline: 'All' | Discipline): void {
    this.store.setDiscipline(discipline);
  }

  setDay(day: 'All' | DayCode): void {
    this.store.setDay(day);
  }

  openFeaturedClass(): void {
    const firstAvailable = this.store.schedule().find((c) => c.spotsLeft > 0) ?? this.store.schedule()[0];
    if (firstAvailable) {
      this.store.openClassBooking(firstAvailable);
    }
  }

  inquiryHasError(field: 'name' | 'email' | 'message'): boolean {
    const control = this.inquiryForm.controls[field];
    return control.invalid && (control.touched || this.inquirySubmitted());
  }

  submitInquiry(): void {
    this.inquirySubmitted.set(true);
    if (this.inquiryForm.invalid) {
      this.inquiryForm.markAllAsTouched();
      return;
    }
    this.inquiryConfirmed.set(true);
    this.inquiryForm.reset({
      name: '',
      email: '',
      topic: 'First visit question',
      message: '',
    });
    this.inquirySubmitted.set(false);
  }

  resetInquiry(): void {
    this.inquiryConfirmed.set(false);
  }
}
