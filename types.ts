
export type BodyPart = 'eyes' | 'neck' | 'shoulders' | 'lowerBack' | 'hips' | 'knees' | 'feet' | 'digestion' | 'brain' | 'mouth';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ReelScenario {
  title: string;
  description: string;
  failureCode: string;
  humorNote: string;
}

export interface ReelContent {
  id: string;
  title: string;
  description: string;
  scenario: ReelScenario;
  imageUrl?: string;
  category: BodyPart;
}

export interface BodyPartMetadata {
  id: BodyPart;
  name: string;
  description: string;
  icon: string;
}
