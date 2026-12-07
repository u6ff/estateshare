// Unit test 2 (Lab 07): the proposed share of each heir (FR5).
import type { Heir } from '../src/data/types';
import { calculateShares } from '../src/features/shares/calculateShares';

const heirs: Heir[] = [
  { id: 'h1', estateId: 'e1', name: 'Omar Ahmad', relationship: 'Son' },
  { id: 'h2', estateId: 'e1', name: 'Mona Ahmad', relationship: 'Daughter' },
  { id: 'h3', estateId: 'e1', name: 'Salma Youssef', relationship: 'Wife' },
];

describe('calculateShares', () => {
  test('splits the net estate equally and the shares add back up to it', () => {
    const shares = calculateShares(heirs, 2580000);

    expect(shares).toHaveLength(3);
    expect(shares[0]).toEqual({
      heirId: 'h1',
      name: 'Omar Ahmad',
      relationship: 'Son',
      fraction: '1/3',
      percentage: 33.3,
      amount: 860000,
    });
    const total = shares.reduce((sum, share) => sum + share.amount, 0);
    expect(total).toBe(2580000);
  });

  test('gives nobody a negative amount when debts are more than assets', () => {
    const shares = calculateShares(heirs, -50000);
    expect(shares.map((share) => share.amount)).toEqual([0, 0, 0]);
  });

  test('returns an empty list when no heirs are registered', () => {
    expect(calculateShares([], 2580000)).toEqual([]);
  });
});
