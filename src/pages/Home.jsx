import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, RefreshCw, Repeat2 } from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Tooltip,
} from "recharts";
import Dashboard from "../components/Dashboard";
import UseUser from "../hooks/UseUser";
import api from "../util/axiosConfig";
import routes from "../util/apiEndpoints";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});
const money = (cents) => currency.format(cents / 100);
const sum = (rows) =>
  rows.reduce((n, r) => n + Math.round(Number(r.amount) * 100), 0);
const pad = (n) => String(n).padStart(2, "0");
const monthKey = (d) => [d.getFullYear(), pad(d.getMonth() + 1)].join("-");
const recent = (a, b) =>
  b.date.localeCompare(a.date) ||
  String(b.createdAt).localeCompare(String(a.createdAt));
const match = (r) => r.name.trim().toLowerCase() + "|" + Number(r.amount);
function categories(rows) {
  const groups = new Map();
  for (const row of rows) {
    const key = row.categoryId;
    if (!groups.has(key)) groups.set(key, { name: row.categoryName, value: 0 });
    groups.get(key).value += sum([row]);
  }
  return [...groups.values()]
    .sort((a, b) => b.value - a.value)
    .map((g, i) => ({
      ...g,
      color: "hsl(" + ((164 + i * 137.5) % 360) + " 43% 54%)",
    }));
}

const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
});

function Entries({ title, rows, to, kind }) {
  const [expanded, setExpanded] = useState(false);
  const repeating = kind === "recurring";
  const mixed = kind === "all";
  const shown = expanded ? rows : rows.slice(0, 5);
  const incoming = sum(rows.filter((r) => r.type === "income"));
  const outgoing = sum(rows.filter((r) => r.type === "expense"));
  const total = mixed ? incoming - outgoing : incoming + outgoing;
  const color =
    kind === "income" ? "#56bba1" : kind === "expense" ? "#c25bbc" : "#a9a0ee";
  return (
    <section className="activityCard">
      <div className="line">
        <h2>{title}</h2>
        {to && <Link to={to}>View all</Link>}
      </div>
      {rows.length === 0 ? (
        <p className="emptyActivity">
          {repeating
            ? "No expenses matched last month’s name and amount."
            : "No entries this month."}
        </p>
      ) : (
        <>
          <div className="activitySummary">
            <span>
              <i style={{ background: color }} />
              {mixed
                ? "Monthly net"
                : repeating
                  ? "Possible repeats"
                  : "Monthly total"}
            </span>
            <strong>{money(total)}</strong>
          </div>
          <ul>
            {shown.map((row) => {
              const credit = row.type === "income";
              const Icon = repeating
                ? Repeat2
                : credit
                  ? ArrowDownLeft
                  : ArrowUpRight;
              return (
                <li
                  className="entry"
                  key={row.type + row.id}
                  data-kind={repeating ? "recurring" : row.type}
                >
                  <span className="activityIcon">
                    <Icon aria-hidden="true" />
                  </span>
                  <div>
                    {row.name}
                    <small>
                      {row.categoryName} ·{" "}
                      <time dateTime={row.date}>
                        {shortDate.format(new Date(row.date + "T12:00"))}
                      </time>
                    </small>
                  </div>
                  <b>
                    {credit ? "+" : "−"}
                    {money(sum([row]))}
                  </b>
                </li>
              );
            })}
          </ul>
          {repeating && rows.length > 5 && (
            <button
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Show fewer" : "Show all " + rows.length}
            </button>
          )}
        </>
      )}
      <p className="activityNote">
        {repeating
          ? "Matches last month by name and amount."
          : rows.length > 5
            ? "Latest 5 of " + rows.length + " entries this month"
            : rows.length +
              " " +
              (rows.length === 1 ? "entry" : "entries") +
              " this month"}
      </p>
    </section>
  );
}

function Review({ sms, options, refresh }) {
  const [type, setType] = useState(sms.type || "");
  const [status, setStatus] = useState("");
  async function save(e) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const category = options.find((c) => String(c.id) === values.categoryId);
    setStatus("Saving…");
    try {
      await api.post(
        type === "income" ? routes.ADD_INCOME : routes.ADD_EXPENSE,
        { ...values, smsReviewId: sms.id, icon: category.icon },
      );
      refresh();
    } catch {
      setStatus(
        "Could not save. Refresh to check whether this entry was already reviewed.",
      );
    }
  }
  return (
    <section>
      <h2>Needs review</h2>
      <p>{sms.message}</p>
      <form onSubmit={save}>
        <label>
          Type
          <select
            required
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">Choose type</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </label>
        <label>
          Category
          <select key={type} required name="categoryId">
            <option value="">Choose category</option>
            {options
              .filter((c) => c.type === type)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          Payee or source
          <input name="name" required maxLength={255} defaultValue={sms.name} />
        </label>
        <label>
          Amount (₹)
          <input
            name="amount"
            required
            type="number"
            min="0.01"
            step="0.01"
            defaultValue={sms.amount}
          />
        </label>
        <label>
          Date
          <input name="date" required type="date" defaultValue={sms.date} />
        </label>
        <button disabled={status === "Saving…"}>Save entry</button>
      </form>
      <p role="status">{status}</p>
    </section>
  );
}

const series = [
  { name: "Income", color: "#56bba1" },
  { name: "Expenses", color: "#c25bbc" },
  { name: "Savings", color: "#a9a0ee" },
];

function CashFlow({ income, expense, month }) {
  const [year, number] = month.split("-").map(Number);
  const days = new Date(year, number, 0).getDate();
  const periods = Array.from({ length: Math.ceil(days / 7) }, (_, i) => {
    const first = 7 * i + 1,
      last = Math.min(first + 6, days);
    return {
      days: first === last ? String(first) : first + "–" + last,
      Income: 0,
      Expenses: 0,
      Savings: 0,
    };
  });
  for (const row of [...income, ...expense]) {
    const period = periods[Math.floor((Number(row.date.slice(-2)) - 1) / 7)];
    const value = sum([row]);
    const credit = row.type === "income";
    period[credit ? "Income" : "Expenses"] += value;
    period.Savings += credit ? value : -value;
  }
  const totals = { Income: sum(income), Expenses: sum(expense) };
  totals.Savings = totals.Income - totals.Expenses;
  const salary = sum(
    income.filter((r) => r.categoryName?.trim().toLowerCase() === "salary"),
  );
  return (
    <section className="flowCard">
      <h2>Cash flow</h2>
      <div className="flowTotals">
        {series.map(({ name, color }) => (
          <div key={name}>
            <span>
              <i style={{ background: color }} />
              {name}
            </span>
            <b>{money(totals[name])}</b>
          </div>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart
          data={periods}
          barCategoryGap="14%"
          barGap={2}
          margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--rule)"
            strokeDasharray="3 5"
          />
          <XAxis
            dataKey="days"
            tickLine={false}
            axisLine={false}
            interval={0}
            tick={{ fontSize: 11, fill: "var(--secondary)" }}
          />
          <YAxis
            width={48}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "var(--secondary)" }}
            tickFormatter={(n) =>
              new Intl.NumberFormat("en-IN", {
                notation: "compact",
                maximumFractionDigits: 1,
              }).format(n / 100)
            }
          />
          <ReferenceLine y={0} stroke="#88847c" />
          <Tooltip
            cursor={{ fill: "#ffffff08" }}
            formatter={money}
            labelFormatter={(days) => "Days " + days}
            contentStyle={{
              background: "var(--paper)",
              borderRadius: 16,
              border: "1px solid var(--rule)",
              fontSize: 13,
            }}
          />
          {series.map(({ name, color }) => (
            <Bar
              key={name}
              dataKey={name}
              fill={color}
              maxBarSize={22}
              radius={4}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
      <div className="line salary">
        Salary this month<b>{money(salary)}</b>
      </div>
    </section>
  );
}

function Report({ data, selectMonth, month }) {
  const { income, expense, previous } = data;
  const spent = sum(expense);
  const groups = categories(expense),
    top = groups[0];
  const prior = top
    ? sum(previous.filter((r) => r.categoryName === top.name))
    : 0;
  const last = new Set(previous.map(match));
  const recurring = expense.filter((r) => last.has(match(r)));
  if (!income.length && !expense.length) {
    const latest = data.recentTransactions?.[0]?.date?.slice(0, 7);
    return (
      <section className="blankMonth">
        <div>
          <h2>No transactions this month</h2>
          <p>
            Your balance includes all dates. Choose another month or record a
            payment.
          </p>
        </div>
        <div>
          {latest && (
            <button onClick={() => selectMonth(latest)}>
              View{" "}
              {new Date(latest + "-01T12:00").toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </button>
          )}
          <Link to="/income">Add income</Link>
          <Link to="/expense">Add expense</Link>
        </div>
      </section>
    );
  }
  return (
    <>
      <div className="pair cash">
        <CashFlow income={income} expense={expense} month={month} />
        <section className="spendingCard">
          <h2>Spending by category</h2>
          {!spent ? (
            <p>No expenses this month</p>
          ) : (
            <div className="split">
              <ResponsiveContainer width="100%" height={196}>
                <PieChart>
                  <Pie
                    data={groups}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                    innerRadius="64%"
                    outerRadius="95%"
                    paddingAngle={Math.min(5, 24 / groups.length)}
                    cornerRadius={8}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {groups.map((g) => (
                      <Cell key={g.name} fill={g.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div>
                {groups.map((g) => (
                  <div key={g.name} className="barRow">
                    <div className="line">
                      <span>{g.name}</span>
                      <b>{money(g.value)}</b>
                    </div>
                    <div className="track">
                      <div
                        style={{
                          background: g.color,
                          width: (g.value / top.value) * 100 + "%",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {top && spent > 0 && (
            <p className="insight">
              <b>Monthly insight</b> · {top.name} led at{" "}
              {((100 * top.value) / spent).toFixed(1)}% of spending.{" "}
              {prior
                ? (((top.value - prior) / prior) * 100).toFixed(1) +
                  "% change from last month in this category."
                : "No spending in this category last month."}
            </p>
          )}
        </section>
      </div>
      <div className="pair">
        <Entries
          title="Recent transactions"
          kind="all"
          rows={[...income, ...expense].sort(recent)}
          to="/filter"
        />
        <Entries
          title="Recurring expenses"
          kind="recurring"
          key={month}
          rows={recurring}
        />
      </div>
      <div className="pair">
        <Entries
          title="Recent incomes"
          kind="income"
          rows={income}
          to="/income"
        />
        <Entries
          title="Recent expenses"
          kind="expense"
          rows={expense}
          to="/expense"
        />
      </div>
    </>
  );
}

export default function Home() {
  UseUser();
  const [month, setMonth] = useState(() => monthKey(new Date()));
  const [version, setVersion] = useState(0);
  const [data, setData] = useState(null);
  const refresh = () => {
    setData(null);
    setVersion((v) => v + 1);
  };
  useEffect(() => {
    let active = true;
    const [y, m] = month.split("-").map(Number);
    const start = month + "-01",
      end = month + "-" + new Date(y, m, 0).getDate();
    const prior = monthKey(new Date(y, m - 2, 1)) + "-01";
    const load = (type, startDate) =>
      api
        .post(routes.APPLY_FILTERS, {
          type,
          startDate,
          endDate: end,
          sortOrder: "desc",
        })
        .then((res) => res.data.map((row) => ({ ...row, type })).sort(recent));
    Promise.all([
      api.get(routes.DASHBOARD_DATA),
      load("income", start),
      load("expense", prior),
      api.get(routes.GET_CATEGORIES),
    ])
      .then(([summary, income, rows, options]) => {
        if (active)
          setData({
            ...summary.data,
            income,
            expense: rows.filter((r) => r.date >= start),
            previous: rows.filter((r) => r.date < start),
            options: options.data,
          });
      })
      .catch(() => {
        if (active) setData({ error: true });
      });
    return () => {
      active = false;
    };
  }, [month, version]);
  const total = (key) =>
    data?.[key] != null ? currency.format(data[key]) : "—";
  const hero = (
    <div className="balances">
      <div>
        <h1>All-time balance</h1>
        <strong>{total("totalBalance")}</strong>
      </div>
      <div className="totals">
        <div>
          Total income<b>{total("totalIncome")}</b>
        </div>
        <div>
          Total expenses<b>{total("totalExpense")}</b>
        </div>
      </div>
    </div>
  );
  return (
    <Dashboard hero={hero}>
      <div className="line period">
        <h2>
          Monthly <span>overview</span>
        </h2>
        <div>
          <input
            aria-label="Month"
            type="month"
            required
            value={month}
            onChange={(e) => {
              if (
                month !== e.target.value &&
                /^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value)
              ) {
                setMonth(e.target.value);
                setData(null);
              }
            }}
          />
          <button aria-label="Refresh" onClick={refresh}>
            <RefreshCw />
          </button>
        </div>
      </div>
      {!data ? (
        <p role="status">Loading transactions…</p>
      ) : data.error ? (
        <section role="alert">
          Could not load your dashboard.{" "}
          <button onClick={refresh}>Try again</button>
        </section>
      ) : (
        <>
          {data.smsReviews?.map((sms) => (
            <Review
              key={sms.id}
              sms={sms}
              options={data.options}
              refresh={refresh}
            />
          ))}
          <Report
            month={month}
            data={data}
            selectMonth={(value) => {
              if (value !== month) {
                setMonth(value);
                setData(null);
              }
            }}
          />
        </>
      )}
    </Dashboard>
  );
}
