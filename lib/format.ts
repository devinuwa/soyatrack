export const money = (n: number) => "₦" + Number(n || 0).toLocaleString("en-NG", { maximumFractionDigits: 2 });
export const tonnesFmt = (n: number) => Number(n || 0).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 3 }) + " t";
