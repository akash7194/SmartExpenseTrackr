import { create } from 'zustand';
import { fetchTransactions } from '../db/sqlite';

interface Transaction {
  id?: number;
  amount: number;
  type: string;
  category: string;
  date: string;
  bankName?: string;
}

interface ExpenseStore {
  transactions: Transaction[];
  balance: number;
  refreshData: () => Promise<void>;
}

export const useExpenseStore = create<ExpenseStore>((set) => ({
  transactions: [],
  balance: 0,
  refreshData: async () => {
    const data = await fetchTransactions();
    const balance = data.reduce((acc, curr) => 
      curr.type === 'CREDIT' ? acc + curr.amount : acc - curr.amount, 0
    );
    set({ transactions: data, balance });
  },
}));