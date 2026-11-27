import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { eta } from '../../lib/format';
import type { ShipmentStatus } from '../../data/types';

/** ETA chip — turns red/overdue only for still-open shipments past their ETA. */
@Component({
  selector: 'app-eta-badge',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      *transloco="let t"
      [class]="
        'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ' +
        (late()
          ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
          : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300')
      "
    >
      <app-icon [name]="late() ? 'alert-triangle' : 'clock'" [size]="13" />
      {{ late() ? t('shipments.late') : t('shipments.etaLabel') }}: {{ label() }}
    </span>
  `,
})
export class EtaBadgeComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) iso!: string;
  @Input({ required: true }) status!: ShipmentStatus;

  private info() {
    return eta(this.iso, this.transloco.getActiveLang());
  }
  label() {
    return this.info().label;
  }
  late() {
    const isOpen = this.status !== 'entregue' && this.status !== 'falha';
    return this.info().overdue && isOpen;
  }
}
