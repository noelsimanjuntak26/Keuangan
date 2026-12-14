import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  ArrowRightLeft,
  ChartNoAxesColumn,
  Wallet,
  UserRound,
  Plus,
  ArrowRight,
  ArrowUpRight,
  ArrowDownLeft,
  Ellipsis,
  Eye,
  EyeOff,
  CalendarDays,
  ChevronRight,
  Search,
  Download,
  Upload,
  Trash2,
  ShieldCheck,
  Menu,
  Target,
  Check,
  Layers,
} from "lucide-react";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import {
  Account,
  Data,
  Tx,
  Kind,
  labels,
  expense,
  income,
  rp,
  today,
  day,
  fmt,
  balance,
  totals,
  sorted,
  demo,
  fresh,
  importData,
  csv,
  flows,
} from "./model";
import { Art, Brand, Row, Summary, Bank, Dialog, Empty } from "./ui";
import { Money, TxForm, AccountForm, Adjust } from "./forms";
import { Analytics } from "./Analytics";
import "./style.css";
const KEY = "kasku.v1",
  tabs = ["Beranda", "Transaksi", "Analitik", "Dompet", "Profil"],
  icons = [
    LayoutDashboard,
    ArrowRightLeft,
    ChartNoAxesColumn,
    Wallet,
    UserRound,
  ];
function Welcome({ start }: { start: (d: Data) => void }) {
  let [step, S] = useState(0),
    [d, D] = useState(fresh);
  return (
    <div className="welcome">
      <header>
        <Brand />
        <span>
          <ShieldCheck size={16} /> Keuangan pribadi
        </span>
      </header>
      <main>
        <div className="intro">
          <div className="eyebrow">
            <i /> {step ? "PENGATURAN AWAL" : "SELAMAT DATANG DI KASKU"}
          </div>
          <h1>
            {step ? (
              "Siapkan dompetmu."
            ) : (
              <>
                Kuasai
                <br />
                <em>Keuanganmu</em>
                <span>.</span>
              </>
            )}
          </h1>
          {step ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                start({ ...d, name: d.name.trim() || "Anda" });
              }}
            >
              <label>
                Nama panggilan
                <input
                  autoComplete="given-name"
                  value={d.name}
                  onChange={(e) => D({ ...d, name: e.target.value })}
                  placeholder="Nama Anda"
                />
              </label>
              <p>Masukkan saldo awal setiap akun dalam Rupiah.</p>
              <div className="opening">
                {d.accounts.map((a, i) => (
                  <label key={a.id}>
                    <span>{a.name}</span>
                    <Money
                      signed
                      value={a.initialBalance}
                      set={(n) =>
                        D({
                          ...d,
                          accounts: d.accounts.map((b, j) =>
                            j === i ? { ...b, initialBalance: n } : b,
                          ),
                        })
                      }
                    />
                  </label>
                ))}
              </div>
              <div className="actions">
                <button type="button" onClick={() => S(0)}>
                  Kembali
                </button>
                <button className="primary">
                  Buka Beranda <ArrowRight size={18} />
                </button>
              </div>
            </form>
          ) : (
            <>
              <p>
                Catat uang masuk dan keluar, pantau semua dompet, dan lihat ke
                mana uangmu pergi.
              </p>
              <div className="welcome-actions">
                <button className="primary" onClick={() => S(1)}>
                  Mulai <ArrowRight size={18} />
                </button>
                <button className="secondary" onClick={() => start(demo())}>
                  Isi data contoh <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
        <div className="poster">
          <div className="poster-top">
            <span>
              <i /> DOMPET PRIBADI
            </span>
            <Layers />
          </div>
          <div className="rings" />
          <Art />
          <div className="poster-foot">
            <div>
              <small>Ringkasan saldo</small>
              <strong>{rp(6250000)}</strong>
            </div>
            <span>Contoh</span>
          </div>
        </div>
      </main>
      <footer>
        <ShieldCheck size={16} /> Data keuangan tersimpan di perangkat Anda.
      </footer>
    </div>
  );
}
type Modal = {
  view: "tx" | "account" | "adjust" | "more" | "budget";
  kind?: Kind;
  t?: Tx;
  a?: Account;
};
function App() {
  const [load] = useState(() => {
      try {
        let raw = localStorage.getItem(KEY);
        return { data: raw ? importData(raw, false) : null, error: false };
      } catch {
        return { data: null, error: true };
      }
    }),
    [d, D] = useState<Data | null>(load.data),
    [tab, T] = useState("Beranda"),
    [detail, I] = useState(""),
    [m, M] = useState<Modal | null>(null),
    [msg, G] = useState(""),
    [confirm, C] = useState<{ title: string; act: () => void } | null>(null),
    [err, E] = useState(
      load.error
        ? "Cadangan lokal gagal dibaca. Unduh salinan sebelum memulai ulang."
        : "",
    ),
    [filter, F] = useState("Semua"),
    [accountFilter, AF] = useState(""),
    [catFilter, CF] = useState(""),
    [query, Q] = useState(""),
    [budgetCat, BC] = useState(expense[0]),
    [budgetValue, BV] = useState(0);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (msg) {
      let timer = setTimeout(() => G(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [msg]);
  useEffect(() => {
    let f = (e: StorageEvent) => {
      if (e.key === KEY || e.key === null) {
        try {
          D(e.newValue ? importData(e.newValue, false) : null);
          M(null);
          I("");
          C(null);
        } catch {
          E("Perubahan dari tab lain gagal dibaca.");
        }
      }
    };
    window.addEventListener("storage", f);
    return () => window.removeEventListener("storage", f);
  }, []);
  function write(data: Data, message = "") {
    try {
      if (d) {
        const raw = localStorage.getItem(KEY);
        if (
          !raw ||
          JSON.stringify(importData(raw, false)) !== JSON.stringify(d)
        ) {
          D(raw ? importData(raw, false) : null);
          M(null);
          C(null);
          G("Data berubah di tab lain. Periksa kembali sebelum menyimpan.");
          return;
        }
      }
      localStorage.setItem(KEY, JSON.stringify(data));
      D(data);
      E("");
      M(null);
      C(null);
      if (message) G(message);
    } catch {
      E(
        "Perubahan gagal disimpan. Periksa ruang penyimpanan dan izin browser.",
      );
      C(null);
    }
  }
  function nav(k: string) {
    T(k);
    I("");
    M(null);
    window.scrollTo(0, 0);
  }
  function download(raw: string, ext: string) {
    let u = URL.createObjectURL(
        new Blob([raw], {
          type: ext === "csv" ? "text/csv;charset=utf-8" : "application/json",
        }),
      ),
      a = document.createElement("a");
    a.href = u;
    a.download = "Kasku-" + today() + "." + ext;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  if (!d)
    return (
      <>
        {err && (
          <div className="alert" role="alert">
            {err}{" "}
            <button
              onClick={() => download(localStorage.getItem(KEY) || "", "json")}
            >
              Unduh salinan
            </button>
          </div>
        )}
        <Welcome start={write} />
      </>
    );
  let ds = d,
    now = today(),
    mon = now.slice(0, 7),
    monthTx = d.transactions.filter((t) => t.date.startsWith(mon)),
    s = totals(monthTx),
    active = d.accounts.filter((a) => !a.archived),
    a = d.accounts.find((x) => x.id === detail),
    sum = d.accounts.reduce((n, a) => n + balance(a, d.transactions), 0),
    mask = (n: number) => (ds.hidden ? "••••••" : rp(n)),
    change = monthTx.reduce(
      (n, t) =>
        n +
        (t.type === "income"
          ? t.amount
          : t.type === "expense"
            ? -t.amount
            : -(t.fee || 0)),
      0,
    ),
    hour = +new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date()),
    greet =
      "Selamat " +
      (hour < 11 ? "pagi" : hour < 15 ? "siang" : hour < 18 ? "sore" : "malam"),
    edit = (t: Tx) => M({ view: "tx", t, kind: t.type }),
    newTx = (kind: Kind = "expense", acc?: Account) =>
      M({ view: "tx", kind, a: acc }),
    saveTx = (t: Tx) =>
      write(
        {
          ...ds,
          transactions: [...ds.transactions.filter((x) => x.id !== t.id), t],
        },
        "Transaksi tersimpan",
      ),
    ask = (title: string, act: () => void) => C({ title, act });
  function rows(ts: Tx[], group = false) {
    return ts.length ? (
      ts.map((t, i) => (
        <React.Fragment key={t.id}>
          {group && t.date !== ts[i - 1]?.date && (
            <h4>
              {t.date === now
                ? "Hari ini"
                : t.date === day(now, -1)
                  ? "Kemarin"
                  : fmt(t.date)}
            </h4>
          )}
          <Row t={t} accounts={ds.accounts} onClick={() => edit(t)} />
        </React.Fragment>
      ))
    ) : (
      <Empty />
    );
  }
  function openAccount(a: Account) {
    nav("Dompet");
    I(a.id);
  }
  function accountTile(a: Account) {
    return (
      <button
        className="account-card"
        key={a.id}
        onClick={() => openAccount(a)}
      >
        <div className="item">
          <Bank a={a} />
          <div>
            <strong>{a.name}</strong>
            <small>{a.archived ? "Diarsipkan" : a.type}</small>
          </div>
          <ChevronRight size={15} />
        </div>
        <b>{mask(balance(a, ds.transactions))}</b>
        {a.accountNumber && <small>••••{a.accountNumber.slice(-4)}</small>}
      </button>
    );
  }
  function hero() {
    return (
      <div className="balance">
        <div className="hero-lines" />
        <div className="relative">
          <div className="hero-label">
            <Wallet size={18} /> Total Saldo{" "}
            <button
              aria-label={ds.hidden ? "Tampilkan saldo" : "Sembunyikan saldo"}
              onClick={() => write({ ...ds, hidden: !ds.hidden })}
            >
              {ds.hidden ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <strong>{mask(sum)}</strong>
          <div className="change">
            <span>
              {change >= 0 ? "↗" : "↘"} {mask(Math.abs(change))}
            </span>{" "}
            bulan ini
          </div>
        </div>
        <Art />
      </div>
    );
  }
  let applicable = sorted(
    d.transactions.filter(
      (t) =>
        (filter === "Semua" || labels[t.type] === filter) &&
        (!accountFilter ||
          [t.accountId, t.toAccountId].includes(accountFilter)) &&
        (!catFilter || t.categoryId === catFilter) &&
        t.note.toLocaleLowerCase("id").includes(query.toLocaleLowerCase("id")),
    ),
  );
  let quick = [
    { n: "Pemasukan", icon: ArrowDownLeft, k: "income" },
    { n: "Pengeluaran", icon: ArrowUpRight, k: "expense" },
    { n: "Transfer", icon: ArrowRightLeft, k: "transfer" },
    { n: "Lainnya", icon: Ellipsis, k: "" },
  ];
  return (
    <div className="shell">
      <aside>
        <Brand />
        <small className="navlabel">MENU UTAMA</small>
        <nav>
          {tabs.map((k, i) => {
            let Icon = icons[i];
            return (
              <button
                key={k}
                className={k === tab ? "active" : ""}
                onClick={() => nav(k)}
              >
                <Icon size={20} />
                {k}
              </button>
            );
          })}
        </nav>
        <button className="identity" onClick={() => nav("Profil")}>
          <span className="avatar">{d.name.slice(0, 1).toUpperCase()}</span>
          <div>
            <strong>{d.name}</strong>
            <small>Akun pribadi</small>
          </div>
          <ChevronRight size={16} />
        </button>
      </aside>
      <div className="workspace">
        <header className="top">
          <div>
            <Menu size={17} />
            <b>Ruang keuangan</b>
            <span>/</span>
            {tab}
          </div>
          <span>
            <CalendarDays size={16} />
            {fmt(now, { day: "numeric", month: "long", year: "numeric" })}
          </span>
        </header>
        <main className="pages" key={tab}>
          <div className="page-title">
            <div>
              <div className="eyebrow">
                <i />
                {tab === "Beranda"
                  ? "RINGKASAN KEUANGAN"
                  : tab.toLocaleUpperCase("id")}
              </div>
              <h1>
                {tab === "Beranda"
                  ? greet + ", " + d.name
                  : tab === "Dompet" && a
                    ? a.name
                    : tab === "Profil"
                      ? "Profil & Pengaturan"
                      : tab}
              </h1>
            </div>
            {tab === "Dompet" && !a && (
              <button
                className="primary"
                onClick={() => M({ view: "account" })}
              >
                <Plus size={17} /> Tambah akun
              </button>
            )}
          </div>
          {err && <p role="alert">{err}</p>}
          {tab === "Beranda" && (
            <>
              <div className="home-top">
                {hero()}
                <section className="panel quick">
                  <h2>Aksi cepat</h2>
                  <div>
                    {quick.map(({ n, icon: Icon, k }) => (
                      <button
                        key={n}
                        onClick={() =>
                          k ? newTx(k as Kind) : M({ view: "more" })
                        }
                      >
                        <span>
                          <Icon />
                        </span>
                        {n}
                      </button>
                    ))}
                  </div>
                </section>
              </div>
              <div className="sectionhead">
                <h2>Ringkasan bulan ini</h2>
                <small>{fmt(now, { month: "long", year: "numeric" })}</small>
              </div>
              <Summary {...s} />
              <div className="sectionhead">
                <h2>Dompet saya</h2>
                <button className="link" onClick={() => nav("Dompet")}>
                  Lihat semua <ArrowRight size={15} />
                </button>
              </div>
              <div className="account-strip">{active.map(accountTile)}</div>
              <section className="panel">
                <div className="sectionhead">
                  <h2>Transaksi Terbaru</h2>
                  <button className="link" onClick={() => nav("Transaksi")}>
                    Lihat Semua <ArrowRight size={15} />
                  </button>
                </div>
                {rows(sorted(d.transactions).slice(0, 5))}
              </section>
            </>
          )}
          {tab === "Transaksi" && (
            <section className="panel">
              <div className="search">
                <Search size={18} />
                <input
                  placeholder="Cari catatan transaksi"
                  value={query}
                  onChange={(e) => Q(e.target.value)}
                />
              </div>
              <div className="chips">
                {["Semua", ...Object.values(labels)].map((k) => (
                  <button
                    key={k}
                    className={filter === k ? "on" : ""}
                    onClick={() => F(k)}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <div className="filters">
                <label>
                  Akun
                  <select
                    value={accountFilter}
                    onChange={(e) => AF(e.target.value)}
                  >
                    <option value="">Semua akun</option>
                    {d.accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Kategori
                  <select
                    value={catFilter}
                    onChange={(e) => CF(e.target.value)}
                  >
                    <option value="">Semua kategori</option>
                    {[
                      ...new Set([
                        ...expense,
                        ...income,
                        "Transfer",
                        "Penyesuaian",
                      ]),
                    ].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
              </div>
              {rows(applicable, true)}
            </section>
          )}
          {tab === "Analitik" && <Analytics d={d} edit={edit} />}
          {tab === "Dompet" &&
            (a ? (
              <>
                <button className="link" onClick={() => I("")}>
                  ← Semua dompet
                </button>
                <section className="panel">
                  <div className="sectionhead">
                    <div className="item">
                      <Bank a={a} />
                      <div>
                        <strong>
                          {a.type}
                          {a.archived ? " · Diarsipkan" : ""}
                        </strong>
                        <small>
                          {a.accountNumber
                            ? "••••" + a.accountNumber.slice(-4)
                            : a.name}
                        </small>
                      </div>
                    </div>
                    <button onClick={() => M({ view: "account", a })}>
                      Edit akun
                    </button>
                  </div>
                  <small>Saldo saat ini</small>
                  <h1>{mask(balance(a, d.transactions))}</h1>
                  {!a.archived && (
                    <div className="chips">
                      <button onClick={() => newTx("income", a)}>
                        Tambah Saldo
                      </button>
                      <button onClick={() => newTx("transfer", a)}>
                        Transfer
                      </button>
                      <button onClick={() => M({ view: "adjust", a })}>
                        Sesuaikan Saldo
                      </button>
                    </div>
                  )}
                </section>
                <h2>Bulan ini</h2>
                <Summary
                  {...totals(monthTx.filter((t) => t.accountId === a.id))}
                />
                <section className="panel">
                  <h2>Riwayat akun</h2>
                  {rows(
                    sorted(
                      d.transactions.filter((t) =>
                        [t.accountId, t.toAccountId].includes(a.id),
                      ),
                    ),
                    true,
                  )}
                </section>
              </>
            ) : (
              <>
                {hero()}
                <section className="panel">
                  <h2>Proporsi saldo</h2>
                  <div className="proportion">
                    {d.accounts.map((a) => (
                      <i
                        key={a.id}
                        style={{
                          background: a.color,
                          flex: Math.max(0, balance(a, d.transactions)),
                        }}
                      />
                    ))}
                  </div>
                  <div className="legend wrap">
                    {d.accounts.map((a) => (
                      <span key={a.id}>
                        <i style={{ background: a.color }} />
                        {a.name}
                      </span>
                    ))}
                  </div>
                  <small>
                    Berdasarkan saldo positif setiap akun, termasuk akun arsip.
                  </small>
                </section>
                <h2>Akun saya</h2>
                <div className="account-grid">
                  {d.accounts.map(accountTile)}
                </div>
              </>
            ))}
          {tab === "Profil" && (
            <>
              <section className="panel">
                <h2>Pengaturan pribadi</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    let name = String(
                      new FormData(e.currentTarget).get("nama"),
                    ).trim();
                    if (name) write({ ...ds, name }, "Nama tersimpan");
                  }}
                >
                  <label>
                    Nama pengguna
                    <input
                      name="nama"
                      required
                      pattern=".*\S.*"
                      defaultValue={d.name}
                    />
                  </label>
                  <button className="primary">Simpan nama</button>
                </form>
                <label className="toggle">
                  <span>Sembunyikan saldo dompet</span>
                  <input
                    type="checkbox"
                    checked={d.hidden}
                    onChange={() => write({ ...ds, hidden: !ds.hidden })}
                  />
                </label>
              </section>
              <section className="panel">
                <div className="sectionhead">
                  <h2>Anggaran bulanan</h2>
                  <button
                    className="link"
                    onClick={() => {
                      BV(ds.budgets[budgetCat] || 0);
                      M({ view: "budget" });
                    }}
                  >
                    Atur anggaran
                  </button>
                </div>
                {Object.entries(d.budgets).length ? (
                  Object.entries(d.budgets).map(([k, v]) => {
                    let used = monthTx
                      .filter((t) => t.categoryId === k)
                      .reduce((n, t) => n + flows(t).out, 0);
                    return (
                      <div className="budget" key={k}>
                        <strong>{k}</strong>
                        <small>
                          {rp(used)} dari {rp(v)}
                        </small>
                        <progress max={v} value={used} />
                      </div>
                    );
                  })
                ) : (
                  <p>Atur batas pengeluaran per kategori untuk setiap bulan.</p>
                )}
              </section>
              <section className="panel">
                <h2>Cadangan data</h2>
                <p>
                  Ekspor semua akun, transaksi, dan anggaran. Impor mengganti
                  data yang tersimpan di perangkat ini.
                </p>
                <div className="chips">
                  <button
                    onClick={() =>
                      download(JSON.stringify(ds, null, 2), "json")
                    }
                  >
                    <Download size={16} /> Ekspor JSON
                  </button>
                  <button onClick={() => download(csv(ds), "csv")}>
                    <Download size={16} /> Ekspor CSV
                  </button>
                  <button onClick={() => file.current?.click()}>
                    <Upload size={16} /> Impor JSON / CSV
                  </button>
                </div>
                <input
                  hidden
                  type="file"
                  ref={file}
                  accept=".json,.csv"
                  onChange={async (e) => {
                    let f = e.target.files?.[0];
                    e.target.value = "";
                    if (!f) return;
                    try {
                      let incoming = importData(
                        (await f.text()).replace(/^\uFEFF/, ""),
                        f.name.toLowerCase().endsWith(".csv"),
                      );
                      ask(
                        "Ganti semua data dengan " +
                          incoming.accounts.length +
                          " akun dan " +
                          incoming.transactions.length +
                          " transaksi dari cadangan?",
                        () => write(incoming, "Cadangan berhasil diimpor"),
                      );
                    } catch {
                      G(
                        "Cadangan tidak valid. Gunakan JSON atau CSV hasil ekspor Kasku.",
                      );
                    }
                  }}
                />
              </section>
              <section className="panel">
                <button
                  className="danger"
                  onClick={() =>
                    ask("Hapus semua data Kasku di perangkat ini?", () => {
                      try {
                        localStorage.removeItem(KEY);
                        C(null);
                        M(null);
                        D(null);
                        nav("Beranda");
                      } catch {
                        E("Data gagal dihapus.");
                        C(null);
                      }
                    })
                  }
                >
                  <Trash2 size={17} /> Hapus semua data
                </button>
              </section>
            </>
          )}
        </main>
      </div>
      <button
        className="fab"
        aria-label="Catat transaksi"
        onClick={() => newTx("expense", a && !a.archived ? a : undefined)}
      >
        <Plus />
      </button>
      <nav className="mobile-nav">
        {tabs.map((k, i) => {
          let Icon = icons[i];
          return (
            <button
              key={k}
              className={tab === k ? "active" : ""}
              onClick={() => nav(k)}
            >
              <Icon size={20} />
              {k}
            </button>
          );
        })}
      </nav>
      {m && !confirm && (
        <Dialog
          key={m.view}
          title={
            m.view === "tx"
              ? m.t
                ? "Edit transaksi"
                : "Catat transaksi"
              : m.view === "more"
                ? "Aksi lainnya"
                : m.view === "budget"
                  ? "Anggaran bulanan"
                  : m.view === "adjust"
                    ? "Sesuaikan Saldo"
                    : m.a
                      ? "Edit akun"
                      : "Tambah akun"
          }
          close={() => M(null)}
        >
          {m.view === "tx" && (
            <TxForm
              d={d}
              initial={m.t}
              kind={m.kind || "expense"}
              account={m.a?.id}
              save={saveTx}
              remove={() =>
                ask("Hapus transaksi ini beserta pengaruhnya pada saldo?", () =>
                  write(
                    {
                      ...ds,
                      transactions: ds.transactions.filter(
                        (t) => t.id !== m.t!.id,
                      ),
                    },
                    "Transaksi dihapus",
                  ),
                )
              }
            />
          )}
          {m.view === "account" && (
            <AccountForm
              initial={m.a}
              save={(a) =>
                write(
                  {
                    ...ds,
                    accounts: m.a
                      ? ds.accounts.map((x) => (x.id === a.id ? a : x))
                      : [...ds.accounts, a],
                  },
                  "Akun tersimpan",
                )
              }
              archive={() =>
                ask(
                  m.a!.archived
                    ? "Aktifkan kembali akun ini?"
                    : "Arsipkan akun ini? Saldonya tetap masuk dalam total.",
                  () =>
                    write(
                      {
                        ...ds,
                        accounts: ds.accounts.map((x) =>
                          x.id === m.a!.id
                            ? { ...x, archived: !x.archived }
                            : x,
                        ),
                      },
                      "Status akun diperbarui",
                    ),
                )
              }
            />
          )}
          {m.view === "adjust" && <Adjust a={m.a!} d={d} save={saveTx} />}
          {m.view === "more" && (
            <div className="menu-list">
              {[
                [Wallet, "Kelola dompet", "Dompet"],
                [ChartNoAxesColumn, "Lihat analitik", "Analitik"],
                [Target, "Anggaran bulanan", "Profil"],
              ].map(([Icon, label, k]) => {
                const Z = Icon as typeof Wallet;
                return (
                  <button key={String(k)} onClick={() => nav(String(k))}>
                    <Z size={18} />
                    {String(label)}
                    <ChevronRight size={16} />
                  </button>
                );
              })}
            </div>
          )}
          {m.view === "budget" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                let budgets = { ...ds.budgets };
                if (budgetValue) budgets[budgetCat] = budgetValue;
                else delete budgets[budgetCat];
                write({ ...ds, budgets }, "Anggaran tersimpan");
              }}
            >
              <label>
                Kategori
                <select
                  value={budgetCat}
                  onChange={(e) => {
                    BC(e.target.value);
                    BV(ds.budgets[e.target.value] || 0);
                  }}
                >
                  {expense.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Batas per bulan (0 untuk menghapus)
                <Money value={budgetValue} set={BV} />
              </label>
              <button className="primary">Simpan anggaran</button>
            </form>
          )}
          {err && <p role="alert">{err}</p>}
        </Dialog>
      )}
      {confirm && (
        <Dialog title="Konfirmasi" close={() => C(null)}>
          <p>{confirm.title}</p>
          <div className="actions">
            <button onClick={() => C(null)}>Batal</button>
            <button className="primary" onClick={confirm.act}>
              Ya, lanjutkan
            </button>
          </div>
        </Dialog>
      )}
      {msg && (
        <div className="toast" role="status">
          <Check size={16} />
          {msg}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () =>
    navigator.serviceWorker
      .register("./sw.js")
      .catch(() => console.warn("Mode luring belum tersedia.")),
  );
