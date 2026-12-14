const CODE: Record<string, string> = {
  "US Dollar": "USD",
  Euro: "EUR",
  "UK Pound": "GBP",
  Rupee: "INR",
  Yuan: "CNY",
  "Australian Dollar": "AUD",
  "Mexican Peso": "MXN",
  "Swiss Franc": "CHF",
  Yen: "JPY",
  Ruble: "RUB",
  "Saudi Riyal": "SAR",
  "Brazilian Real": "BRL",
  "Brazil Real": "BRL",
  Shekel: "ILS",
  "Canadian Dollar": "CAD",
};

export function money(amount: string, currency: string) {
  const value = Number(amount);
  const formatted = value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return `${formatted} ${CODE[currency] ?? currency}`;
}
