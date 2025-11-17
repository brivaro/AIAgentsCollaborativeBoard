export interface Position {
  x: number;
  y: number;
}

export interface Note {
  id: string;
  content: string | null;
  position: Position;
  color: string;
  created_at: string;
}
