import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { IsoDay } from '../domain/diary/diaryDate';
import type { ItemKind } from '../domain/item';

export type AuthStackParamList = {
  /** `registeredUsername` is set after a (simulated) registration succeeds. */
  Login: { registeredUsername?: string } | undefined;
  Register: undefined;
};

/** Details only ever receives the ID and kind; it loads its own data. */
export type DetailsParams = { id: string; kind: ItemKind };

/**
 * Add (no entryId) or edit a diary entry about one favourite. A new entry can
 * start from a draft, e.g. a match summary.
 */
export type DiaryEntryParams = {
  id: string;
  kind: ItemKind;
  entryId?: string;
  draft?: { text: string; date: IsoDay };
};

/** One fixture or result, by TheSportsDB event ID. */
export type MatchDetailsParams = { id: string };

export type HomeStackParamList = {
  HomeList: undefined;
  Details: DetailsParams;
  DiaryEntry: DiaryEntryParams;
  /** Every diary entry, with search and filters. */
  DiaryList: undefined;
  /** IPL fixtures and results. */
  Matches: undefined;
  MatchDetails: MatchDetailsParams;
};

/** Favourites has its own Details, so Back returns to the Favourites list. */
export type FavouritesStackParamList = {
  FavouritesList: undefined;
  Details: DetailsParams;
  DiaryEntry: DiaryEntryParams;
  MatchDetails: MatchDetailsParams;
};

/** My XI has its own Details, so Back returns to the XI. */
export type MyXiStackParamList = {
  MyXiList: undefined;
  /** Search all squads and add players with one tap. */
  MyXiPicker: { swapOutId?: string } | undefined;
  Details: DetailsParams;
  DiaryEntry: DiaryEntryParams;
  MatchDetails: MatchDetailsParams;
};

export type MainTabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList>;
  Favourites: NavigatorScreenParams<FavouritesStackParamList>;
  MyXi: NavigatorScreenParams<MyXiStackParamList>;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};

// Screen prop helpers -------------------------------------------------------

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<AuthStackParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<HomeStackParamList, T>,
    MainTabScreenProps<keyof MainTabParamList>
  >;

export type FavouritesStackScreenProps<
  T extends keyof FavouritesStackParamList,
> = CompositeScreenProps<
  NativeStackScreenProps<FavouritesStackParamList, T>,
  MainTabScreenProps<keyof MainTabParamList>
>;

export type MyXiStackScreenProps<T extends keyof MyXiStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<MyXiStackParamList, T>,
    MainTabScreenProps<keyof MainTabParamList>
  >;
