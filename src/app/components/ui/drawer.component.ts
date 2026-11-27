import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
} from '@angular/core';
import { IconComponent } from './icon-base.component';

/** Slide-in panel anchored to a screen edge. */
@Component({
  selector: 'app-drawer',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open) {
      <div class="fixed inset-0 z-[80] flex" (click)="onBackdrop($event)">
        <div [class]="'absolute inset-0 bg-gray-900/50 ' + (side === 'right' ? 'order-1' : 'order-2')" (click)="closed.emit()"></div>
        <div
          [class]="
            'surface-card relative flex h-full w-full flex-col border shadow-theme-xl ' +
            width +
            ' ' +
            (side === 'right' ? 'order-2 ml-auto' : 'order-1 mr-auto')
          "
        >
          <header class="flex items-center justify-between border-b border-themed px-5 py-4">
            @if (title) { <h3 class="text-base font-semibold text-heading">{{ title }}</h3> }
            <button
              type="button"
              aria-label="Fechar"
              (click)="closed.emit()"
              class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <app-icon name="x" [size]="20" />
            </button>
          </header>
          <div class="flex-1 overflow-y-auto px-5 py-5"><ng-content /></div>
          @if (hasFooter) {
            <footer class="border-t border-themed px-5 py-3"><ng-content select="[drawerFooter]" /></footer>
          }
        </div>
      </div>
    }
  `,
})
export class DrawerComponent {
  @Input() open = false;
  @Input() title?: string;
  @Input() side: 'right' | 'left' = 'right';
  @Input() width = 'max-w-md';
  @Input() hasFooter = false;
  @Output() closed = new EventEmitter<void>();

  onBackdrop(e: MouseEvent) {
    if (e.target === e.currentTarget) this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    if (this.open) this.closed.emit();
  }
}
