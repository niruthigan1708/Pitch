import type { ItemKind } from '../item';

/**
 * APP-ASSIGNED BASE RATINGS. These are NOT factual data and do NOT come from
 * TheSportsDB (which has no ratings). They are fixed starting values chosen by
 * the app so every item has a rating before the user adds their own stars.
 * Stage 6 blends them with the user's rating.
 */
export const DEFAULT_BASE_RATING = 3.0;

const APP_BASE_RATINGS: Readonly<Record<string, number>> = {
  // Teams
  'team:135800': 3.0, // Chennai Super Kings
  'team:135792': 3.0, // Delhi Capitals
  'team:145834': 4.0, // Gujarat Titans
  'team:135794': 4.0, // Kolkata Knight Riders
  'team:145835': 4.5, // Lucknow Super Giants
  'team:135795': 4.5, // Mumbai Indians
  'team:135793': 3.5, // Punjab Kings
  'team:135801': 3.5, // Rajasthan Royals
  'team:135796': 3.0, // Royal Challengers Bangalore
  'team:135797': 3.5, // Sunrisers Hyderabad
  // Players
  'player:34170751': 3.5, // Ajinkya Rahane
  'player:34170779': 4.5, // Ambati Rayudu
  'player:34170787': 3.0, // Deepak Chahar
  'player:34170764': 4.5, // Amit Mishra
  'player:34170755': 3.5, // Axar Patel
  'player:34170763': 4.0, // Ishant Sharma
  'player:34170919': 4.5, // David Miller
  'player:34170888': 4.0, // Hardik Pandya
  'player:34170986': 3.5, // Kane Williamson
  'player:34170839': 3.0, // Andre Russell
  'player:34170847': 3.5, // Chris Green
  'player:34170944': 4.5, // Devdutt Padikkal
  'player:34170815': 4.0, // KL Rahul
  'player:34170889': 4.5, // Krunal Pandya
  'player:34170902': 3.5, // Dhawal Kulkarni
  'player:34170890': 3.5, // Digvijay Deshmukh
  'player:34170892': 4.5, // Ishan Kishan
  'player:34170828': 3.0, // Arshdeep Singh
  'player:34170807': 3.5, // Chris Gayle
  'player:34166943': 4.5, // Chris Jordan
  'player:34170933': 4.5, // Andrew Tye
  'player:34170918': 4.0, // Aniruddha Joshi
  'player:34170946': 3.5, // Aaron Finch
  'player:34170945': 3.0, // AB de Villiers
  'player:34170923': 3.0, // Anuj Rawat
  'player:34170976': 4.0, // Bhuvneshwar Kumar
  'player:34170985': 3.0, // David Warner
  'player:34166906': 4.0, // Jason Holder
  // Grounds
  'ground:21083': 3.5, // M. A. Chidambaram Stadium
  'ground:21086': 3.0, // Arun Jaitley Stadium
  'ground:21085': 4.5, // Narendra Modi Stadium
  'ground:25883': 3.5, // Eden Gardens
  'ground:28585': 3.5, // BRSABV Ekana Cricket Stadium
  'ground:21084': 4.0, // Wankhede Stadium
  'ground:25973': 4.5, // Maharaja Yadavindra Singh International Cricket Stadium
  'ground:28589': 3.5, // Sawai Mansingh Stadium
  'ground:25974': 3.0, // M. Chinnaswamy Stadium
  'ground:28586': 4.0, // Rajiv Gandhi International Cricket Stadium
};

export function getBaseRating(kind: ItemKind, id: string): number {
  return APP_BASE_RATINGS[`${kind}:${id}`] ?? DEFAULT_BASE_RATING;
}
