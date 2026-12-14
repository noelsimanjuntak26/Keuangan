import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  Pie,
  PieChart,
} from "recharts";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Data,
  Tx,
  day,
  month,
  today,
  fmt,
  totals,
  rp,
  flows,
  colors,
  expense,
  sorted,
} from "./model";
import { Summary, Row, Empty, Cat } from "./ui";
export function Analytics({ d, edit }: { d: Data; edit: (t: Tx) => void }) {
  let [mode, M] = useState("Bulan"),
    [anchor, A] = useState(today()),
    [picked, P] = useState(""),
    [hover, H] = useState(""),
    [filter, F] = useState("Semua");
  let start =
      mode === "Minggu"
        ? day(anchor, -6)
        : mode === "Tahun"
          ? anchor.slice(0, 4) + "-01-01"
          : month(anchor, 0),
    end =
      mode === "Minggu"
        ? day(anchor, 1)
        : month(start, mode === "Tahun" ? 12 : 1),
    prev =
      mode === "Minggu"
        ? day(start, -7)
        : month(start, mode === "Tahun" ? -12 : -1);
  let tx = sorted(
      d.transactions.filter((t) => t.date >= start && t.date < end),
    ),
    s = totals(tx),
    prior = totals(
      d.transactions.filter((t) => t.date >= prev && t.date < start),
    );
  let data = [];
  for (let k = start; k < end; k = mode === "Tahun" ? month(k, 1) : day(k, 1)) {
    let prefix = k.slice(0, mode === "Tahun" ? 7 : 10);
    data.push({
      key: prefix,
      axis: mode === "Tahun" ? fmt(k, { month: "short" }) : k.slice(-2),
      title: fmt(
        k,
        mode === "Tahun"
          ? { month: "long", year: "numeric" }
          : { day: "numeric", month: "long" },
      ),
      ...totals(tx.filter((t) => t.date.startsWith(prefix))),
    });
  }
  let cats = [...expense, "Biaya admin"]
    .map((c, i) => ({
      name: c,
      value: tx.reduce(
        (n, t) =>
          n +
          ((t.type === "transfer" ? "Biaya admin" : t.categoryId) === c
            ? flows(t).out
            : 0),
        0,
      ),
      color: colors[i] || "#689589",
    }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  let notes = tx.filter(
    (t) =>
      filter === "Semua" ||
      (filter === "Pengeluaran" ? flows(t).out : flows(t).inc) > 0,
  );
  const rows = (ts: Tx[], feeOnly = false) =>
    ts.length ? (
      ts.map((t) => (
        <Row
          key={t.id}
          t={
            feeOnly && t.type === "transfer"
              ? {
                  ...t,
                  type: "expense",
                  amount: t.fee!,
                  categoryId: "Biaya admin",
                  note: "Biaya admin · " + (t.note || "Transfer"),
                }
              : t
          }
          accounts={d.accounts}
          onClick={() => edit(t)}
        />
      ))
    ) : (
      <Empty />
    );
  function move(n: number) {
    A(
      mode === "Minggu"
        ? day(anchor, 7 * n)
        : month(anchor, mode === "Tahun" ? 12 * n : n),
    );
    P("");
    H("");
  }
  let selected = data.find((x) => x.key === picked);
  return (
    <>
      <div className="period">
        <div className="segments">
          {["Minggu", "Bulan", "Tahun"].map((k) => (
            <button
              key={k}
              className={mode === k ? "on" : ""}
              onClick={() => {
                M(k);
                A(today());
                P("");
                H("");
              }}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="pager">
          <button
            className="icon"
            aria-label="Periode sebelumnya"
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <b>
            {mode === "Minggu"
              ? fmt(start, { day: "numeric", month: "short" }) +
                " – " +
                fmt(anchor)
              : mode === "Tahun"
                ? anchor.slice(0, 4)
                : fmt(start, { month: "long", year: "numeric" })}
          </b>
          <button
            className="icon"
            aria-label="Periode berikutnya"
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <Summary {...s} prior={prior} />
      <section className="panel">
        <div className="sectionhead">
          <h2>Arus kas</h2>
          <div className="legend">
            <i /> Pemasukan <i /> Pengeluaran
          </div>
        </div>
        <div className="chart">
          <ResponsiveContainer>
            <BarChart
              data={data}
              barGap={1}
              onMouseMove={(e) =>
                H(data[Number(e.activeTooltipIndex)]?.key || "")
              }
              onMouseLeave={() => H("")}
              onClick={(e) => {
                if (data[Number(e.activeTooltipIndex)])
                  P(data[Number(e.activeTooltipIndex)].key);
              }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 5" />
              <XAxis
                dataKey="axis"
                tickLine={false}
                axisLine={false}
                minTickGap={7}
              />
              <YAxis
                width={48}
                tickFormatter={(n) =>
                  new Intl.NumberFormat("id-ID", {
                    notation: "compact",
                  }).format(n)
                }
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#eff6f1" }}
                labelFormatter={(_, p) => p?.[0]?.payload.title || ""}
                formatter={(v: number) => rp(v)}
                contentStyle={{ borderRadius: 14 }}
              />
              {(["inc", "out"] as const).map((k, i) => (
                <Bar
                  key={k}
                  dataKey={k}
                  name={i ? "Pengeluaran" : "Pemasukan"}
                  maxBarSize={25}
                  radius={[4, 4, 0, 0]}
                >
                  {data.map((x) => (
                    <Cell
                      key={x.key}
                      fill={
                        (hover || picked) === x.key
                          ? ["#086842", "#cd493d"][i]
                          : ["#25a575", "#f38373"][i]
                      }
                    />
                  ))}
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
        <label>
          Pilih {mode === "Tahun" ? "bulan" : "tanggal"} untuk melihat catatan
          <select value={picked} onChange={(e) => P(e.target.value)}>
            <option value="">Pilih periode catatan</option>
            {data.map((x) => (
              <option key={x.key} value={x.key}>
                {x.title}
              </option>
            ))}
          </select>
        </label>
        {selected && (
          <>
            <h3>Catatan {selected.title}</h3>
            {rows(tx.filter((t) => t.date.startsWith(picked)))}
          </>
        )}
      </section>
      <div className="two">
        <section className="panel">
          <h2>Pengeluaran per kategori</h2>
          {cats.length ? (
            <>
              <div className="donut">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={cats}
                      dataKey="value"
                      innerRadius="70%"
                      outerRadius="94%"
                      paddingAngle={2}
                    >
                      {cats.map((c) => (
                        <Cell key={c.name} fill={c.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div>
                  <small>Total</small>
                  <b>{rp(s.out)}</b>
                </div>
              </div>
              <div className="legend wrap">
                {cats.map((c) => (
                  <span key={c.name}>
                    <i style={{ background: c.color }} />
                    {c.name} {Math.round((c.value / s.out) * 100)}%
                  </span>
                ))}
              </div>
            </>
          ) : (
            <Empty>Belum ada pengeluaran.</Empty>
          )}
        </section>
        <section className="panel">
          <h2>Kategori Pengeluaran Teratas</h2>
          {cats.length ? (
            cats.map((c) => (
              <div className="item" key={c.name}>
                <Cat name={c.name} />
                <div className="grow">
                  <strong>{c.name}</strong>
                  <small>
                    {rp(c.value)} · {Math.round((c.value / s.out) * 100)}%
                  </small>
                  <progress max={s.out} value={c.value} />
                </div>
              </div>
            ))
          ) : (
            <Empty />
          )}
        </section>
      </div>
      <section className="panel">
        <h2>Catatan {mode} Ini</h2>
        <div className="chips">
          {["Semua", "Pemasukan", "Pengeluaran"].map((k) => (
            <button
              key={k}
              onClick={() => F(k)}
              className={filter === k ? "on" : ""}
            >
              {k}
            </button>
          ))}
        </div>
        {notes.length ? (
          notes.map((t, i) => (
            <div key={t.id}>
              {notes[i - 1]?.date !== t.date && <h4>{fmt(t.date)}</h4>}
              {rows([t], filter === "Pengeluaran")}
            </div>
          ))
        ) : (
          <Empty />
        )}
      </section>
    </>
  );
}
