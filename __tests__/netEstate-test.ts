// Unit test 1 (Lab 07): the net estate is total assets minus total debts (FR5).
// Uses the app's own sample data, so the numbers match what the screens show.
import { SAMPLE_ENTRIES } from '../src/data/sampleData';
import { netEstate, totalAssets, totalDebts } from '../src/features/estates/selectors';

describe('net estate (selectors)', () => {
  test('adds up the assets and debts of one estate and subtracts them', () => {
    // Ahmad Rahman (e1): 2,400,000 + 350,000 + 180,000 in assets, 300,000 + 50,000 in debts
    expect(totalAssets(SAMPLE_ENTRIES, 'e1')).toBe(2930000);
    expect(totalDebts(SAMPLE_ENTRIES, 'e1')).toBe(350000);
    expect(netEstate(SAMPLE_ENTRIES, 'e1')).toBe(2580000);
  });

  test("never mixes in another estate's entries", () => {
    // Fatma Hassan (e2): one car (620,000) and one credit card balance (20,000)
    expect(netEstate(SAMPLE_ENTRIES, 'e2')).toBe(600000);
  });

  test('is zero for an estate with no entries yet', () => {
    expect(netEstate(SAMPLE_ENTRIES, 'new-estate')).toBe(0);
  });
});
