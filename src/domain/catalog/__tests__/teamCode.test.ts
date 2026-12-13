import { initialsCode, teamShortCode } from '../teamCode';

describe('team codes', () => {
  it('prefers the Short name fact', () => {
    expect(
      teamShortCode({
        title: 'Chennai Super Kings',
        facts: [{ label: 'Short name', value: 'CSK' }],
      }),
    ).toBe('CSK');
  });

  it('falls back to initials of up to three words', () => {
    expect(teamShortCode({ title: 'Mumbai Indians', facts: [] })).toBe('MI');
    expect(initialsCode('Royal Challengers Bangalore')).toBe('RCB');
    expect(initialsCode('A B C D')).toBe('ABC');
    expect(initialsCode('  ')).toBe('');
  });
});
