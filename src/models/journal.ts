export type Mood =
  | 'Happy'
  | 'Sad'
  | 'Angry'
  | 'Confused'
  | 'Excited'
  | 'Relaxed'
  | 'Anxious'
  | 'Grateful'
  | string;

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood?: Mood | null;
  tags?: string[];
  createdAt: Date;
  updatedAt?: Date;
}
