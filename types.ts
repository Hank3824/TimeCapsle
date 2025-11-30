export enum TimePhase {
  MORNING = 'MORNING', // 6:00 - 11:00
  DAY = 'DAY',         // 11:00 - 17:00
  EVENING = 'EVENING', // 17:00 - 19:00
  NIGHT = 'NIGHT'      // 19:00 - 6:00
}

export interface Todo {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
}

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  note: string;
  timestamp: number;
}

export enum Tab {
  TODO = 'TODO',
  LEDGER = 'LEDGER'
}
