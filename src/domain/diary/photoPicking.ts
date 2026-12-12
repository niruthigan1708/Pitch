/**
 * Pure rules for camera permission and picker results, so every state can be
 * unit-tested without a device. The native calls live in
 * features/diary/services/photoPicker.ts.
 */

/** What the diary screen shows for the camera. */
export type CameraPermission = 'granted' | 'denied' | 'blocked' | 'unavailable';

/** Android PermissionsAndroid results, as plain strings. */
export type AndroidPermissionResult = 'granted' | 'denied' | 'never_ask_again';

export function cameraPermissionFromAndroid(
  result: AndroidPermissionResult | string,
): CameraPermission {
  switch (result) {
    case 'granted':
      return 'granted';
    case 'never_ask_again':
      // "Don't ask again": Android will not show the prompt any more.
      return 'blocked';
    default:
      return 'denied';
  }
}

/** The subset of react-native-image-picker's response that matters here. */
export interface PickerResponseLike {
  didCancel?: boolean;
  errorCode?: 'camera_unavailable' | 'permission' | 'others' | string;
  errorMessage?: string;
  assets?: readonly { uri?: string }[];
}

export type PickOutcome =
  | { type: 'picked'; uri: string }
  /** The user closed the camera or gallery. Not an error: change nothing. */
  | { type: 'cancelled' }
  | { type: 'permission'; permission: Exclude<CameraPermission, 'granted'> }
  | { type: 'error'; message: string };

export function outcomeFromPickerResponse(
  response: PickerResponseLike,
): PickOutcome {
  if (response.didCancel) {
    return { type: 'cancelled' };
  }
  switch (response.errorCode) {
    case undefined:
      break;
    case 'camera_unavailable':
      return { type: 'permission', permission: 'unavailable' };
    case 'permission':
      // The OS refused without a prompt (e.g. iOS after a denial): Settings only.
      return { type: 'permission', permission: 'blocked' };
    default:
      return {
        type: 'error',
        message: "Couldn't get the photo. Please try again.",
      };
  }
  const uri = response.assets?.[0]?.uri;
  return uri
    ? { type: 'picked', uri }
    : { type: 'error', message: "Couldn't get the photo. Please try again." };
}

export interface PermissionMessage {
  title: string;
  message: string;
  /** Which recovery button to show. */
  action: 'retry' | 'settings' | 'gallery';
}

/** User-facing text for each camera state that needs one. */
export function cameraPermissionMessage(
  permission: Exclude<CameraPermission, 'granted'>,
): PermissionMessage {
  switch (permission) {
    case 'denied':
      return {
        title: 'Camera permission needed',
        message:
          'PITCH needs the camera to take a diary photo. You can still choose a photo from your gallery.',
        action: 'retry',
      };
    case 'blocked':
      return {
        title: 'Camera access is turned off',
        message:
          'Turn on camera access for PITCH in Settings to take photos. You can still choose a photo from your gallery.',
        action: 'settings',
      };
    case 'unavailable':
      return {
        title: 'No camera available',
        message:
          "This device doesn't have a camera PITCH can use. Choose a photo from your gallery instead.",
        action: 'gallery',
      };
  }
}
