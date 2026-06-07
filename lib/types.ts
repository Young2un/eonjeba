export type Room = {
  id: string;
  title: string;
  dates: string[]; // YYYY-MM-DD
  startTime: number; // 0 ~ 24
  endTime: number;
};

export type User = {
  id: string;
  name: string;
};

// userId -> roomId -> Set of time strings ("YYYY-MM-DD-HH:MM")
export type AvailabilityMap = Record<string, Record<string, string[]>>;
