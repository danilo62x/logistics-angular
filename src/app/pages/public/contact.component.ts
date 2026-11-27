import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../../components/ui/icon-base.component';
import { UiService } from '../../core/services/ui.service';
import { usePageTitle } from '../../core/page-title';

const CHANNELS = [
  { icon: 'phone', key: 'phone', value: '0800 123 4567' },
  { icon: 'mail', key: 'email', value: 'contato@translog.com' },
  { icon: 'map-pin', key: 'address', value: 'Av. das Nações, 900 — São Paulo, SP' },
];

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-title-sm font-bold text-heading">{{ t('contact.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="mt-12 grid gap-8 lg:grid-cols-2">
        <div class="space-y-4">
          @for (c of channels; track c.key) {
            <div class="surface-card flex items-center gap-4 rounded-2xl border p-5 shadow-theme-sm">
              <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="c.icon" [size]="20" />
              </span>
              <div>
                <p class="text-sm font-medium text-heading">{{ t('contact.channels.' + c.key) }}</p>
                <p class="text-sm text-muted">{{ c.value }}</p>
              </div>
            </div>
          }
        </div>

        <form (ngSubmit)="handleSubmit(form)" #form="ngForm" class="surface-card space-y-4 rounded-2xl border p-6 shadow-theme-sm">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.form.name') }}</label>
            <input required name="name" ngModel [class]="inputClass" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.form.email') }}</label>
            <input type="email" required name="email" ngModel [class]="inputClass" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.form.message') }}</label>
            <textarea rows="4" required name="message" ngModel class="w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body focus-ring"></textarea>
          </div>
          <button type="submit" class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">
            <app-icon name="mail" [size]="16" /> {{ t('contact.form.submit') }}
          </button>
        </form>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly channels = CHANNELS;
  readonly inputClass = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring';

  constructor() {
    usePageTitle('nav.contact');
  }

  handleSubmit(form: { resetForm: () => void }) {
    this.ui.notifySuccess(this.transloco.translate('contact.sent'));
    form.resetForm();
  }
}
