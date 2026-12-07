const formatter = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short" });
export function date(value: string) { const d = new Date(value); return Number.isNaN(d.getTime()) ? "—" : formatter.format(d); }
export function bytes(value: number) {
  if (value >= 1024*1024) return (value/(1024*1024)).toFixed(1) + " МБ";
  if (value >= 1024) return (value/1024).toFixed(1) + " КБ";
  return value + " Б";
}
