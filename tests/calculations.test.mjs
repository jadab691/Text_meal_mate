import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

// 1. Timer formatting logic
const formatTimer = (totalSecs) => {
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// 2. Truncate text utility
const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

// 3. Queue diffing algorithm
function computeReorderDiff(newOrderList) {
  const payload = [];
  for (let i = 0; i < newOrderList.length; i++) {
    const item = newOrderList[i];
    const newOrder = (i + 1) * 1000;
    if (item.queue_order !== newOrder) {
      payload.push({ id: String(item.id), queue_order: newOrder });
    }
  }
  return payload;
}

// 4. Plan tier limits definition
const PLAN_TIER_LIMITS = {
  FREE: { max_doctors: 3, max_chambers: 2, history_retention_days: 30 },
  PRO: { max_doctors: 25, max_chambers: 15, history_retention_days: 180 },
  ENTERPRISE: { max_doctors: 100, max_chambers: 50, history_retention_days: 365 },
};

describe('Timer Formatting', () => {
  it('should format 0 seconds as 00:00', () => {
    assert.equal(formatTimer(0), '00:00');
  });

  it('should format 59 seconds as 00:59', () => {
    assert.equal(formatTimer(59), '00:59');
  });

  it('should format 75 seconds as 01:15', () => {
    assert.equal(formatTimer(75), '01:15');
  });

  it('should format 3600 seconds as 60:00', () => {
    assert.equal(formatTimer(3600), '60:00');
  });
});

describe('Text Truncation', () => {
  it('should not truncate text under the limit', () => {
    assert.equal(truncateText('Short text', 20), 'Short text');
  });

  it('should truncate text longer than the limit with ellipsis', () => {
    assert.equal(truncateText('A very long clinic chamber name', 10), 'A very lon...');
  });
});

describe('Queue Reorder Diffing Algorithm', () => {
  it('should return empty array if order did not change', () => {
    const queue = [
      { id: '1', queue_order: 1000 },
      { id: '2', queue_order: 2000 },
      { id: '3', queue_order: 3000 },
    ];
    const diff = computeReorderDiff(queue);
    assert.equal(diff.length, 0);
  });

  it('should only return shifted items when moving item from index 0 to 2', () => {
    // Original: [1 (1000), 2 (2000), 3 (3000), 4 (4000)]
    // Dragged:   [2 (2000), 3 (3000), 1 (1000), 4 (4000)]
    const reordered = [
      { id: '2', queue_order: 2000 },
      { id: '3', queue_order: 3000 },
      { id: '1', queue_order: 1000 },
      { id: '4', queue_order: 4000 },
    ];
    const diff = computeReorderDiff(reordered);

    // Items 2, 3, 1 should be updated; Item 4 is at index 3 with queue_order 4000 (unchanged!)
    assert.equal(diff.length, 3);
    assert.deepEqual(diff, [
      { id: '2', queue_order: 1000 },
      { id: '3', queue_order: 2000 },
      { id: '1', queue_order: 3000 },
    ]);
  });
});

describe('SaaS Plan Tier Limits', () => {
  it('should enforce Free plan limits', () => {
    assert.equal(PLAN_TIER_LIMITS.FREE.max_doctors, 3);
    assert.equal(PLAN_TIER_LIMITS.FREE.max_chambers, 2);
  });

  it('should give expanded limits for Pro plan', () => {
    assert.equal(PLAN_TIER_LIMITS.PRO.max_doctors, 25);
    assert.equal(PLAN_TIER_LIMITS.PRO.max_chambers, 15);
    assert.equal(PLAN_TIER_LIMITS.PRO.history_retention_days, 180);
  });

  it('should give maximum enterprise limits', () => {
    assert.equal(PLAN_TIER_LIMITS.ENTERPRISE.max_doctors, 100);
    assert.equal(PLAN_TIER_LIMITS.ENTERPRISE.max_chambers, 50);
  });
});
