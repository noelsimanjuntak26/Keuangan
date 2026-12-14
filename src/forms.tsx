import { useState } from "react";
import { Check, Trash2, Zap, ArrowRight } from "lucide-react";
import {
  Account,
  Data,
  Tx,
  Kind,
  expense,
  income,
  labels,
  today,
  uid,
  rp,
  balance,
} from "./model";
import { Cat, Bank } from "./ui";
export function Money({
  value,
  set,
  signed = false,
}: {
  value: number;
  set: (n: number) => void;
  signed?: boolean;
}) {
  const [minus, M] = useState(false);
  return (
    <input
      aria-label="Nominal rupiah"
      inputMode={signed ? "text" : "numeric"}
      className="money"
      value={
        value === 0
          ? signed && minus
            ? "-"
            : ""
          : value.toLocaleString("id-ID")
      }
      placeholder="0"
      onChange={(e) => {
        const s = e.target.value,
          n = Number(s.replace(/\D/g, ""));
        M(s.startsWith("-"));
        if (Number.isSafeInteger(n)) set(signed && s.startsWith("-") ? -n : n);
      }}
    />
  );
}
export function TxForm({
  d,
  initial,
  account,
  kind,
  save,
  remove,
}: {
  d: Data;
  initial?: Tx;
  account?: string;
  kind: Kind;
  save: (t: Tx) => void;
  remove: () => void;
}) {
  const [type, T] = useState(initial?.type || kind),
    [amount, A] = useState(initial?.amount || 0),
    [fee, F] = useState(initial?.fee || 0),
    [cat, C] = useState(
      initial?.categoryId || (kind === "income" ? income : expense)[0],
    ),
    [acc, S] = useState(
      initial?.accountId ||
        account ||
        d.accounts.find((a) => !a.archived)?.id ||
        "",
    ),
    [to, D] = useState(initial?.toAccountId || ""),
    [date, B] = useState(initial?.date || today()),
    [note, N] = useState(initial?.note || ""),
    [err, E] = useState(""),
    [quick, Q] = useState("");
  let accounts = d.accounts.filter(
      (a) =>
        !a.archived ||
        [initial?.accountId, initial?.toAccountId].includes(a.id),
    ),
    adj = initial?.adjustment;
  function change(k: Kind) {
    T(k);
    C((k === "income" ? income : expense)[0]);
    E("");
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (
          !amount ||
          !date ||
          !acc ||
          (type === "transfer" && (!to || acc === to))
        ) {
          E("Isi nominal dan akun. Untuk transfer, pilih dua akun berbeda.");
          return;
        }
        save({
          id: initial?.id || uid(),
          type,
          amount,
          categoryId: adj
            ? "Penyesuaian"
            : type === "transfer"
              ? "Transfer"
              : cat,
          accountId: acc,
          toAccountId: type === "transfer" ? to : undefined,
          date,
          note: note.trim(),
          createdAt: initial?.createdAt || new Date().toISOString(),
          fee: type === "transfer" ? fee : 0,
          adjustment: adj,
        });
      }}
    >
      {!initial && (
        <details>
          <summary>
            <Zap size={16} /> Catat cepat
          </summary>
          <div className="flex gap-2">
            <input
              aria-label="Kalimat transaksi"
              placeholder="beli bakso 60000"
              value={quick}
              onChange={(e) => Q(e.target.value)}
            />
            <button
              type="button"
              className="icon"
              aria-label="Gunakan kalimat"
              onClick={() => {
                let m = quick.trim().match(/^(.+?)\s+(?:rp\s*)?([\d.]+)$/i);
                if (
                  !m ||
                  !Number.isSafeInteger(+m[2].replaceAll(".", "")) ||
                  +m[2].replaceAll(".", "") < 1
                ) {
                  E(
                    "Tulis catatan diikuti nominal, misalnya beli bakso 60000.",
                  );
                  return;
                }
                let n = m[1],
                  isInc = /gaji|bonus|hadiah/i.test(n);
                change(isInc ? "income" : "expense");
                C(
                  isInc
                    ? income.find((c) =>
                        n.toLowerCase().includes(c.toLowerCase()),
                      ) || "Lainnya"
                    : /bakso|kopi|makan|minum|nasi/i.test(n)
                      ? expense[0]
                      : /ojek|bus|bensin/i.test(n)
                        ? expense[1]
                        : "Lainnya",
                );
                N(n[0].toUpperCase() + n.slice(1));
                A(+m[2].replaceAll(".", ""));
              }}
            >
              <ArrowRight />
            </button>
          </div>
        </details>
      )}
      {!adj && (
        <div className="segments">
          {(["expense", "income", "transfer"] as Kind[]).map((k) => (
            <button
              type="button"
              className={type === k ? "on" : ""}
              key={k}
              onClick={() => change(k)}
            >
              {labels[k]}
            </button>
          ))}
        </div>
      )}
      <label>
        Nominal{" "}
        <div className="amount">
          <span>Rp</span>
          <Money value={amount} set={A} />
        </div>
      </label>
      {type !== "transfer" && !adj && (
        <fieldset>
          <legend>Kategori</legend>
          <div className="catgrid">
            {(type === "income" ? income : expense).map((c) => (
              <button
                key={c}
                type="button"
                className={c === cat ? "chosen" : ""}
                onClick={() => C(c)}
              >
                <Cat name={c} />
                {c}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend>{type === "transfer" ? "Akun asal" : "Akun"}</legend>
        <div className="chips">
          {accounts.map((a) => (
            <button
              type="button"
              className={acc === a.id ? "on" : ""}
              key={a.id}
              onClick={() => S(a.id)}
            >
              {a.name}
            </button>
          ))}
        </div>
      </fieldset>
      {type === "transfer" && (
        <>
          <label>
            Akun tujuan
            <select
              required
              value={to === acc ? "" : to}
              onChange={(e) => D(e.target.value)}
            >
              <option value="">Pilih akun tujuan</option>
              {accounts
                .filter((a) => a.id !== acc)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Biaya admin (opsional)
            <Money value={fee} set={F} />
          </label>
        </>
      )}
      <label>
        Tanggal
        <input
          type="date"
          required
          value={date}
          onChange={(e) => B(e.target.value)}
        />
      </label>
      <label>
        Catatan
        <input
          placeholder="Contoh: Beli bakso"
          value={note}
          onChange={(e) => N(e.target.value)}
        />
      </label>
      {err && <p role="alert">{err}</p>}
      <div className="actions">
        {initial && (
          <button type="button" className="danger" onClick={remove}>
            <Trash2 size={16} /> Hapus
          </button>
        )}
        <button className="primary">
          <Check size={18} /> Simpan transaksi
        </button>
      </div>
    </form>
  );
}
export function AccountForm({
  initial,
  save,
  archive,
}: {
  initial?: Account;
  save: (a: Account) => void;
  archive: () => void;
}) {
  let [a, S] = useState<Account>(
    initial || {
      id: uid(),
      name: "",
      type: "Bank",
      color: "#24837c",
      accountNumber: "",
      initialBalance: 0,
      archived: false,
    },
  );
  let set = (key: string, v: unknown) => S({ ...a, [key]: v });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (a.name.trim()) save({ ...a, name: a.name.trim() });
      }}
    >
      <label>
        Nama akun
        <input
          required
          pattern=".*\S.*"
          value={a.name}
          onChange={(e) => set("name", e.target.value)}
        />
      </label>
      <label>
        Jenis
        <select value={a.type} onChange={(e) => set("type", e.target.value)}>
          {["Bank", "Dompet digital", "Tunai"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        Warna aksen
        <input
          type="color"
          value={a.color}
          onChange={(e) => set("color", e.target.value)}
        />
      </label>
      <label>
        Nomor rekening atau ID (opsional)
        <input
          value={a.accountNumber || ""}
          onChange={(e) => set("accountNumber", e.target.value)}
        />
      </label>
      <label>
        Saldo awal
        <Money
          signed
          value={a.initialBalance}
          set={(v) => set("initialBalance", v)}
        />
      </label>
      <div className="actions">
        {initial && (
          <button type="button" onClick={archive}>
            {a.archived ? "Aktifkan kembali" : "Arsipkan"}
          </button>
        )}
        <button className="primary">Simpan akun</button>
      </div>
    </form>
  );
}
export function Adjust({
  a,
  d,
  save,
}: {
  a: Account;
  d: Data;
  save: (t: Tx) => void;
}) {
  let b = balance(a, d.transactions),
    [v, S] = useState(b);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (v !== b)
          save({
            id: uid(),
            accountId: a.id,
            categoryId: "Penyesuaian",
            type: v > b ? "income" : "expense",
            amount: Math.abs(v - b),
            date: today(),
            note: "Penyesuaian saldo " + a.name,
            createdAt: new Date().toISOString(),
            adjustment: true,
          });
      }}
    >
      <div className="item">
        <Bank a={a} />
        <div>
          <strong>{a.name}</strong>
          <small>Saldo tercatat {d.hidden ? "••••" : rp(b)}</small>
        </div>
      </div>
      <label>
        Saldo sebenarnya
        <Money signed value={v} set={S} />
      </label>
      <p>Selisih {rp(v - b)} akan dicatat sebagai penyesuaian saldo.</p>
      <button disabled={v === b} className="primary">
        Sesuaikan saldo
      </button>
    </form>
  );
}
