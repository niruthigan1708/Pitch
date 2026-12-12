import { Linking, PermissionsAndroid, Platform } from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  type CameraOptions,
  type ImageLibraryOptions,
} from 'react-native-image-picker';
import {
  cameraPermissionFromAndroid,
  outcomeFromPickerResponse,
  type PickOutcome,
} from '../../../domain/diary/photoPicking';

/** Photos are resized so diary storage stays small. */
const PHOTO_OPTIONS = {
  mediaType: 'photo',
  maxWidth: 1600,
  maxHeight: 1600,
  quality: 0.8,
} as const;

/**
 * Asks for camera permission (Android shows its prompt; iOS prompts inside
 * launchCamera), then opens the camera.
 */
export async function takePhoto(): Promise<PickOutcome> {
  if (Platform.OS === 'android') {
    const camera = PermissionsAndroid.PERMISSIONS.CAMERA;
    const alreadyGranted = await PermissionsAndroid.check(camera);
    if (!alreadyGranted) {
      const result = await PermissionsAndroid.request(camera);
      const permission = cameraPermissionFromAndroid(result);
      if (permission !== 'granted') {
        return { type: 'permission', permission };
      }
    }
  }
  const options: CameraOptions = { ...PHOTO_OPTIONS, saveToPhotos: false };
  try {
    return outcomeFromPickerResponse(await launchCamera(options));
  } catch {
    return { type: 'error', message: "Couldn't open the camera." };
  }
}

/**
 * Opens the gallery. On Android this is the system photo picker, which needs
 * no permission, so it works even when the camera is denied.
 */
export async function chooseFromGallery(): Promise<PickOutcome> {
  const options: ImageLibraryOptions = { ...PHOTO_OPTIONS, selectionLimit: 1 };
  try {
    return outcomeFromPickerResponse(await launchImageLibrary(options));
  } catch {
    return { type: 'error', message: "Couldn't open the gallery." };
  }
}

export function openAppSettings(): Promise<void> {
  return Linking.openSettings();
}
