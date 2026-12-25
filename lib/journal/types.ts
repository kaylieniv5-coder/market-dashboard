export interface JournalTopNewsItem {
  title: string;
  url: string;
  source: string;
}

export interface JournalEntry {
  date: string;
  equities: string;
  fixedIncome: string;
  commodities: string;
  currencies: string;
  crypto: string;
  marketSummary: string;
  themes: string[];
  topNews: JournalTopNewsItem[];
  interviewTakeaway: string;
}
