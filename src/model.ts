import Papa from "papaparse";
export type Kind = "income" | "expense" | "transfer";
export type Account = {
  id: string;
  name: string;
  type: string;
  color: string;
  accountNumber?: string;
  initialBalance: number;
  archived: boolean;
};
export type Tx = {
  id: string;
  type: Kind;
  amount: number;
  categoryId: string;
  accountId: string;
  toAccountId?: string;
  date: string;
  note: string;
  createdAt: string;
  fee?: number;
  adjustment?: boolean;
};
export type Data = {
  version: 1;
  name: string;
  hidden: boolean;
  accounts: Account[];
  transactions: Tx[];
  budgets: Record<string, number>;
};
export const labels = {
  income: "Pemasukan",
  expense: "Pengeluaran",
  transfer: "Transfer",
};
export const expense = [
    "Makan & Minum",
    "Transportasi",
    "Belanja",
    "Tagihan",
    "Hiburan",
    "Kesehatan",
    "Pendidikan",
    "Lainnya",
  ],
  income = ["Gaji", "Bonus", "Usaha", "Hadiah", "Lainnya"];
export const colors = [
  "#e38b47",
  "#5a97cf",
  "#956ac9",
  "#d1a63c",
  "#7375c6",
  "#d87996",
  "#45a597",
  "#83918a",
];
export const rp = (n: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(n);
export const uid = () =>
  globalThis.crypto?.randomUUID?.() ||
  Date.now().toString(36) + Math.random().toString(36).slice(2);
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" }).format(
    new Date(),
  );
export const dateObj = (s: string) => new Date(s + "T12:00:00Z");
export const day = (s: string, n: number) => {
  let d = dateObj(s);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const month = (s: string, n: number) => {
  let d = dateObj(s.slice(0, 7) + "-01");
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
};
export const fmt = (
  s: string,
  opt: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  },
) =>
  dateObj(s).toLocaleDateString("id-ID", { ...opt, timeZone: "Asia/Jakarta" });
export function fresh(): Data {
  return {
    version: 1,
    name: "",
    hidden: false,
    budgets: {},
    transactions: [],
    accounts: ["Wondr by BNI", "DANA", "OPay", "SeaBank", "Tunai"].map(
      (name, i) => ({
        name,
        id: "a" + i,
        type: ["Bank", "Dompet digital", "Dompet digital", "Bank", "Tunai"][i],
        color: ["#24837c", "#2686d9", "#239d71", "#e6823c", "#ab8052"][i],
        initialBalance: 0,
        archived: false,
      }),
    ),
  };
}
export function balance(a: Account, tx: Tx[]) {
  return tx.reduce(
    (s, t) =>
      s +
      (t.accountId === a.id
        ? t.type === "income"
          ? t.amount
          : -t.amount - (t.fee || 0)
        : 0) +
      (t.toAccountId === a.id ? t.amount : 0),
    a.initialBalance,
  );
}
export const flows = (t: Tx) => ({
  inc: t.type === "income" && !t.adjustment ? t.amount : 0,
  out: t.adjustment ? 0 : t.type === "expense" ? t.amount : t.fee || 0,
});
export const totals = (ts: Tx[]) =>
  ts.reduce(
    (s, t) => ({ inc: s.inc + flows(t).inc, out: s.out + flows(t).out }),
    { inc: 0, out: 0 },
  );
export const sorted = (ts: Tx[]) =>
  [...ts].sort(
    (a, b) =>
      b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  );
export function demo() {
  let d = fresh();
  d.name = "Raka";
  d.accounts.forEach(
    (a, i) =>
      (a.initialBalance = [2700000, 890000, 360000, 1850000, 450000][i]),
  );
  let now = today(),
    start = month(now, 0);
  const rows: [Kind, number, string, number, string][] = [
    ["income", 6500000, "Gaji", 0, "Gaji bulanan"],
    ["expense", 285000, "Belanja", 3, "Belanja bulanan"],
    ["expense", 145000, "Tagihan", 0, "Tagihan internet"],
    ["expense", 42000, "Transportasi", 2, "Perjalanan ke kampus"],
    ["income", 750000, "Usaha", 3, "Pesanan desain"],
    ["expense", 85000, "Hiburan", 1, "Nonton bioskop"],
    ["expense", 60000, "Makan & Minum", 4, "Beli bakso"],
  ];
  rows.forEach(([type, amount, categoryId, i, note], j) => {
    let date = day(start, Math.floor(((+now.slice(-2) - 1) * j) / 6));
    d.transactions.push({
      id: uid(),
      type,
      amount,
      categoryId,
      accountId: "a" + i,
      note,
      date,
      createdAt: date + "T" + String(8 + j).padStart(2, "0") + ":30:00+07:00",
    });
  });
  return d;
}
export const csv = (d: Data) =>
  Papa.unparse([
    [
      "jenis",
      "id",
      "nama",
      "tipe",
      "warna",
      "nomor",
      "saldo_awal",
      "arsip",
      "nominal",
      "kategori",
      "akun",
      "tujuan",
      "tanggal",
      "catatan",
      "dibuat",
      "biaya",
      "penyesuaian",
    ],
    ["profil", "", d.name, String(d.hidden)],
    ...d.accounts.map((a) => [
      "akun",
      a.id,
      a.name,
      a.type,
      a.color,
      a.accountNumber || "",
      a.initialBalance,
      String(a.archived),
    ]),
    ...d.transactions.map((t) => [
      "transaksi",
      t.id,
      "",
      t.type,
      "",
      "",
      "",
      "",
      t.amount,
      t.categoryId,
      t.accountId,
      t.toAccountId || "",
      t.date,
      t.note,
      t.createdAt,
      t.fee || 0,
      String(!!t.adjustment),
    ]),
    ...Object.entries(d.budgets).map(([k, v]) => [
      "anggaran",
      "",
      k,
      "",
      "",
      "",
      v,
    ]),
  ]);
export function importData(raw: string, isCsv: boolean): Data {
  let d: Data;
  if (isCsv) {
    const p = Papa.parse<string[]>(raw, { skipEmptyLines: true });
    if (p.errors.length || p.data.shift()?.[0] !== "jenis") throw Error();
    d = { ...fresh(), accounts: [] };
    for (const [
      k,
      id,
      name,
      type,
      color,
      num,
      bal,
      arch,
      amt,
      cat,
      acc,
      to,
      date,
      note,
      createdAt,
      fee,
      adj,
    ] of p.data) {
      if (k === "profil") {
        d.name = name;
        d.hidden = type === "true";
      } else if (k === "akun")
        d.accounts.push({
          id,
          name,
          type,
          color,
          accountNumber: num,
          initialBalance: +bal,
          archived: arch === "true",
        });
      else if (k === "transaksi")
        d.transactions.push({
          id,
          type: type as Kind,
          amount: +amt,
          categoryId: cat,
          accountId: acc,
          toAccountId: to || undefined,
          date,
          note,
          createdAt,
          fee: +fee,
          adjustment: adj === "true",
        });
      else if (k === "anggaran") d.budgets[name] = +bal;
      else throw Error();
    }
  } else d = JSON.parse(raw);
  const str = (x: unknown) => typeof x === "string",
    num = (x: unknown) => Number.isSafeInteger(x),
    validDate = (x: string) =>
      /^\d{4}-\d{2}-\d{2}$/.test(x) && dateObj(x).toISOString().startsWith(x);
  if (
    d.version !== 1 ||
    !str(d.name) ||
    typeof d.hidden !== "boolean" ||
    !Array.isArray(d.accounts) ||
    !Array.isArray(d.transactions) ||
    !d.budgets ||
    Array.isArray(d.budgets) ||
    typeof d.budgets !== "object"
  )
    throw Error();
  let ids = new Set(d.accounts.map((a) => a.id));
  if (
    !ids.size ||
    ids.size !== d.accounts.length ||
    d.accounts.some(
      (a) =>
        !str(a.id) ||
        !a.id ||
        !str(a.name) ||
        !a.name.trim() ||
        !["Bank", "Dompet digital", "Tunai"].includes(a.type) ||
        !/^#[a-f\d]{6}$/i.test(a.color) ||
        !num(a.initialBalance) ||
        typeof a.archived !== "boolean" ||
        (a.accountNumber != null && !str(a.accountNumber)),
    )
  )
    throw Error();
  if (
    new Set(d.transactions.map((t) => t.id)).size !== d.transactions.length ||
    d.transactions.some(
      (t) =>
        !str(t.id) ||
        !t.id ||
        !Object.hasOwn(labels, t.type) ||
        !num(t.amount) ||
        t.amount <= 0 ||
        !ids.has(t.accountId) ||
        !validDate(t.date) ||
        !str(t.note) ||
        !str(t.createdAt) ||
        !Number.isFinite(Date.parse(t.createdAt)) ||
        !str(t.categoryId) ||
        (t.fee != null && (!num(t.fee) || t.fee < 0)) ||
        (t.adjustment != null && typeof t.adjustment !== "boolean") ||
        (t.type === "transfer"
          ? !ids.has(t.toAccountId!) ||
            t.toAccountId === t.accountId ||
            t.adjustment
          : !!(t.fee || t.toAccountId)),
    )
  )
    throw Error();
  if (
    Object.entries(d.budgets).some(
      ([k, v]) => !expense.includes(k) || !num(v) || v < 0,
    )
  )
    throw Error();
  return d;
}
