import {
  cameraPermissionFromAndroid,
  cameraPermissionMessage,
  outcomeFromPickerResponse,
} from '../photoPicking';

describe('cameraPermissionFromAndroid', () => {
  it('maps every Android result to a camera state', () => {
    expect(cameraPermissionFromAndroid('granted')).toBe('granted');
    expect(cameraPermissionFromAndroid('denied')).toBe('denied');
    expect(cameraPermissionFromAndroid('never_ask_again')).toBe('blocked');
    expect(cameraPermissionFromAndroid('something-new')).toBe('denied');
  });
});

describe('outcomeFromPickerResponse', () => {
  it('returns the picked photo', () => {
    expect(
      outcomeFromPickerResponse({ assets: [{ uri: 'file:///cache/a.jpg' }] }),
    ).toEqual({ type: 'picked', uri: 'file:///cache/a.jpg' });
  });

  it('treats cancelling as "cancelled", not as an error', () => {
    expect(outcomeFromPickerResponse({ didCancel: true })).toEqual({
      type: 'cancelled',
    });
  });

  it('maps a missing camera to "unavailable"', () => {
    expect(
      outcomeFromPickerResponse({ errorCode: 'camera_unavailable' }),
    ).toEqual({ type: 'permission', permission: 'unavailable' });
  });

  it('maps an OS permission refusal to "blocked"', () => {
    expect(outcomeFromPickerResponse({ errorCode: 'permission' })).toEqual({
      type: 'permission',
      permission: 'blocked',
    });
  });

  it('reports other failures and empty results as errors', () => {
    expect(outcomeFromPickerResponse({ errorCode: 'others' }).type).toBe(
      'error',
    );
    expect(outcomeFromPickerResponse({ assets: [] }).type).toBe('error');
  });
});

describe('cameraPermissionMessage', () => {
  it('offers the right recovery for each state', () => {
    expect(cameraPermissionMessage('denied').action).toBe('retry');
    expect(cameraPermissionMessage('blocked').action).toBe('settings');
    expect(cameraPermissionMessage('unavailable').action).toBe('gallery');
  });

  it('always points to the gallery as an alternative', () => {
    for (const state of ['denied', 'blocked', 'unavailable'] as const) {
      expect(cameraPermissionMessage(state).message).toMatch(/gallery/i);
    }
  });
});
