import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

/** Standalone pagination control for server-style / manual paging. */
@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center justify-between gap-3 text-sm text-muted" *transloco="let t">
      <span>{{ t('common.showing', { from: from, to: to, total: total }) }}</span>
      <div class="flex items-center gap-1">
        <button
          type="button"
          (click)="changed.emit(page - 1)"
          [disabled]="page <= 1"
          class="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
        >
          {{ t('common.previous') }}
        </button>
        <span class="px-2 font-medium text-body">{{ page }} / {{ pageCount }}</span>
        <button
          type="button"
          (click)="changed.emit(page + 1)"
          [disabled]="page >= pageCount"
          class="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
        >
          {{ t('common.next') }}
        </button>
      </div>
    </div>
  `,
})
export class PaginationComponent {
  @Input() page = 1;
  @Input() pageCount = 1;
  @Input() total = 0;
  @Input() pageSize = 10;
  @Output() changed = new EventEmitter<number>();

  get from() {
    return this.total === 0 ? 0 : (this.page - 1) * this.pageSize + 1;
  }
  get to() {
    return Math.min(this.page * this.pageSize, this.total);
  }
}
