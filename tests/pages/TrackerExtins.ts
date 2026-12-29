import { type Page, type Locator } from '@playwright/test';
import { TaskTrackerPage } from './TaskTrackerPage';

// Derived classes for the 2.10 exercises (TaskTrackerPage stays untouched)
export class TrackerWithReport extends TaskTrackerPage {
  readonly reportLink: Locator;

  constructor(page: Page) {
    super(page);
    this.reportLink = page.getByRole('link', { name: 'Raport' });
  }
}

export class TrackerWithClear extends TaskTrackerPage {
  async clearInput() {
    await this.taskInput.fill('');
  }
}

export class TrackerWithCheckbox extends TaskTrackerPage {
  taskCheckbox(name: string): Locator {
    return this.taskRow(name).getByRole('checkbox');
  }
}
