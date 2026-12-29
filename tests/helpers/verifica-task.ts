import { test, expect } from '@playwright/test';
import type { Priority, TaskTrackerPage } from '../pages/TaskTrackerPage';

export type PriorityLabel = 'Scăzută' | 'Medie' | 'Ridicată';

export interface VerifyOptions {
  priority?: PriorityLabel;
  completed?: boolean;
}

const VALUE: Record<PriorityLabel, Priority> = {
  Scăzută: 'low',
  Medie: 'medium',
  Ridicată: 'high',
};

export async function verifyTask(
  tracker: TaskTrackerPage,
  name: string,
  options: VerifyOptions = {},
): Promise<void> {
  await test.step(`Checking task "${name}"`, async () => {
    const row = tracker.taskRow(name);
    const title = tracker.taskTitle(name);

    await expect(row, `Exactly one row "${name}"`).toHaveCount(1);
    await expect(title).toBeVisible();

    if (options.priority !== undefined) {
      await expect(row).toHaveAttribute(
        'data-priority',
        VALUE[options.priority],
      );
      await expect(row).toContainText(options.priority);
    }

    if (options.completed === true) {
      await expect(title).toContainClass('completed');
    } else if (options.completed === false) {
      await expect(title).not.toContainClass('completed');
    }
  });
}
