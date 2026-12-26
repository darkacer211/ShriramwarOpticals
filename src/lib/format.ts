import type { Money } from "./shopify/types";

export function formatMoney(money: Money): string {
  const value = Number.parseFloat(money.amount);
  const code = money.currencyCode || "INR";
  if (Number.isNaN(value)) return `₹${money.amount}`;
  return new Intl.NumberFormat(code === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency: code,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
