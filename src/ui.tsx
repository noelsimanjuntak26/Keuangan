import { useEffect, useRef, ReactNode } from "react";
import {
  Utensils,
  Bus,
  ShoppingBag,
  ReceiptText,
  Clapperboard,
  HeartPulse,
  GraduationCap,
  Shapes,
  BriefcaseBusiness,
  Gift,
  Store,
  Sparkles,
  ArrowLeftRight,
  SlidersHorizontal,
  X,
  WalletCards,
  ChevronRight,
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  Wallet,
  Banknote,
} from "lucide-react";
import { Account, Tx, expense, income, colors, rp } from "./model";
export function Mark() {
  return (
    <svg viewBox="0 0 36 36" width="34" height="34" aria-hidden="true">
      <rect width="36" height="36" rx="11" fill="#0c6145" />
      <g fill="#d4f79f" transform="rotate(34 18 18)">
        <rect x="8" y="19" width="5" height="10" rx="2" />
        <rect x="15" y="9" width="5" height="18" rx="2" />
        <rect x="22" y="5" width="5" height="17" rx="2" />
      </g>
    </svg>
  );
}
export function Brand() {
  return (
    <div className="brand">
      <Mark /> Kasku<span>.</span>
    </div>
  );
}
export function Art() {
  return (
    <svg
      className="wallet-art"
      viewBox="0 0 400 290"
      role="img"
      aria-label="Ilustrasi dompet hijau dengan uang kertas rupiah"
    >
      <defs>
        <linearGradient id="front" x2="1" y2="1">
          <stop stopColor="#3b956c" />
          <stop offset=".5" stopColor="#247455" />
          <stop offset="1" stopColor="#104c39" />
        </linearGradient>
        <linearGradient id="bill" x2="1" y2="1">
          <stop stopColor="#e6f8b4" />
          <stop offset="1" stopColor="#a4cc77" />
        </linearGradient>
        <pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".7" fill="#e5ffd0" opacity=".22" />
        </pattern>
      </defs>
      <ellipse
        cx="211"
        cy="248"
        rx="128"
        ry="14"
        fill="#174a38"
        opacity=".14"
      />
      <g transform="rotate(-10 210 160)">
        <rect x="83" y="95" width="229" height="144" rx="24" fill="#103f31" />
        <g transform="rotate(-13 164 139)">
          <rect x="116" y="43" width="147" height="105" rx="9" fill="#76ab68" />
          <rect
            x="123"
            y="48"
            width="145"
            height="100"
            rx="7"
            fill="url(#bill)"
          />
          <rect
            x="131"
            y="55"
            width="129"
            height="85"
            rx="6"
            fill="none"
            stroke="#79a567"
            strokeWidth="2"
          />
          <ellipse
            cx="201"
            cy="96"
            rx="26"
            ry="32"
            fill="none"
            stroke="#88b173"
            strokeWidth="5"
          />
          <text x="138" y="76" fill="#5a8652" fontSize="15" fontWeight="800">
            Rp
          </text>
        </g>
        <g transform="rotate(9 205 109)">
          <rect x="148" y="66" width="140" height="90" rx="7" fill="#d7e8aa" />
          <rect
            x="155"
            y="72"
            width="126"
            height="77"
            rx="4"
            fill="none"
            stroke="#8eb276"
            strokeWidth="2"
          />
          <circle
            cx="225"
            cy="110"
            r="24"
            fill="none"
            stroke="#a5c288"
            strokeWidth="5"
          />
        </g>
        <path
          d="M84 112 Q86 123 106 123 L290 113 Q311 112 311 134 L311 220 Q311 240 290 242 L106 253 Q84 252 84 231Z"
          fill="url(#front)"
          stroke="#205b44"
          strokeWidth="2"
        />
        <path
          d="M84 112 Q86 123 106 123 L290 113 Q311 112 311 134 L311 220 Q311 240 290 242 L106 253 Q84 252 84 231Z"
          fill="url(#grain)"
        />
        <path
          d="M93 134 L286 123 Q301 122 302 137 L302 219 Q302 230 288 232 L109 243 Q94 244 94 231Z"
          fill="none"
          stroke="#a9c9a0"
          opacity=".62"
          strokeDasharray="3 4"
        />
        <rect
          x="259"
          y="158"
          width="61"
          height="37"
          rx="13"
          fill="#8ab477"
          stroke="#2f704e"
          strokeWidth="3"
        />
        <circle
          cx="279"
          cy="176"
          r="7"
          fill="#f4dea2"
          stroke="#8f8b5a"
          strokeWidth="3"
        />
        <text x="111" y="219" fontSize="19" fontWeight="800" fill="#bcdeac">
          Kasku.
        </text>
      </g>
      <g fill="#ffedb3" stroke="#c7ad6c" strokeWidth="3">
        <ellipse cx="307" cy="241" rx="31" ry="11" />
        <ellipse cx="307" cy="236" rx="31" ry="10" />
        <ellipse cx="307" cy="231" rx="31" ry="9" />
      </g>
      <g fill="#759e61">
        <path d="m73 58 3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
        <path d="m331 86 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
      </g>
    </svg>
  );
}
export function Cat({ name }: { name: string }) {
  let i = expense.indexOf(name),
    j = income.indexOf(name);
  let Icon =
    [
      Utensils,
      Bus,
      ShoppingBag,
      ReceiptText,
      Clapperboard,
      HeartPulse,
      GraduationCap,
      Shapes,
    ][i] ||
    [BriefcaseBusiness, Sparkles, Store, Gift, Shapes][j] ||
    (name === "Transfer" ? ArrowLeftRight : SlidersHorizontal);
  let color = colors[i] || "#3b8669";
  return (
    <span className="tile" style={{ background: color + "19", color }}>
      <Icon size={20} />
    </span>
  );
}
export function Bank({ a }: { a: Account }) {
  const I =
    a.type === "Bank" ? Landmark : a.type === "Tunai" ? Banknote : Wallet;
  return (
    <span
      className="tile"
      style={{ background: a.color + "18", color: a.color }}
    >
      <I size={20} />
    </span>
  );
}
export function Empty({ children }: { children?: ReactNode }) {
  return (
    <div className="empty">
      <WalletCards />
      {children || "Belum ada transaksi pada periode ini."}
    </div>
  );
}
export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  let ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let el = ref.current!;
    el.showModal();
    let prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      el.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog-body">
        <header>
          <h2>{title}</h2>
          <button className="icon" aria-label="Tutup" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
export function Row({
  t,
  accounts,
  onClick,
}: {
  t: Tx;
  accounts: Account[];
  onClick: () => void;
}) {
  let a = accounts.find((a) => a.id === t.accountId),
    cat = t.adjustment ? "Penyesuaian" : t.categoryId;
  let tm = new Date(t.createdAt).toLocaleTimeString("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <button className="row" onClick={onClick}>
      <Cat name={cat} />
      <span className="grow">
        <strong>{t.note || cat}</strong>
        <small>
          {cat} • {a?.name}
          {t.type === "transfer"
            ? " → " + accounts.find((a) => a.id === t.toAccountId)?.name
            : ""}
        </small>
      </span>
      <span className="end">
        <b className={t.type === "income" ? "green" : ""}>
          {t.type === "income" ? "+" : t.type === "expense" ? "−" : ""}
          {rp(t.amount)}
        </b>
        <small>{tm} WIB</small>
        {!!t.fee && t.type === "transfer" && <small>Admin {rp(t.fee)}</small>}
      </span>
      <ChevronRight size={14} className="chev" />
    </button>
  );
}
export function Summary({
  inc,
  out,
  prior,
}: {
  inc: number;
  out: number;
  prior?: { inc: number; out: number };
}) {
  return (
    <div className="summary">
      {["Pemasukan", "Pengeluaran", "Selisih"].map((l, i) => {
        const I = [ArrowDownLeft, ArrowUpRight, ArrowLeftRight][i],
          v = [inc, out, inc - out][i],
          p = prior && [prior.inc, prior.out, prior.inc - prior.out][i];
        return (
          <div key={l}>
            <span className={"mini mini" + i}>
              <I size={16} />
            </span>
            <small>{l}</small>
            <b>{rp(v)}</b>
            {p !== undefined && (
              <small className={(i === 1 ? v < p : v > p) ? "green" : ""}>
                {p === 0
                  ? v === 0
                    ? "0%"
                    : "Tanpa pembanding"
                  : (v >= p ? "↑ " : "↓ ") +
                    Math.abs((100 * (v - p)) / Math.abs(p)).toLocaleString(
                      "id-ID",
                      { maximumFractionDigits: 1 },
                    ) +
                    "%"}{" "}
                · periode lalu
              </small>
            )}
          </div>
        );
      })}
    </div>
  );
}
