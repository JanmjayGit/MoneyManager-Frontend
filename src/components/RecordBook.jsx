import { useState } from "react";
import Model from "./Model";
import axiosConfig from "../util/axiosConfig";
import API_ENDPOINTS from "../util/apiEndpoints";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  Download,
  Mail,
  Tag,
  Trash2,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import { motion as Motion, useReducedMotion } from "motion/react";
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});
const money = (n) => currency.format(n);
export function Rows({ rows, type, onDelete, onEdit }) {
  const Icon = type === "income" ? ArrowDownLeft : ArrowUpRight;
  return rows.map((r) => (
    <div className="bookRow" key={r.id}>
      <Icon size={20} />
      <div>
        {r.name}
        <small>
          {onEdit ? (
            <button
              className="editEntryCategory"
              aria-label={"Change category for " + r.name}
              onClick={() => onEdit(r)}
            >
              {r.categoryName} <Tag size={13} />
            </button>
          ) : (
            r.categoryName
          )}{" "}
          · {r.date}
        </small>
      </div>
      <strong>
        {type === "income" ? "+" : "−"}
        {money(r.amount)}
      </strong>
      {onDelete && (
        <button aria-label={"Delete " + r.name} onClick={() => onDelete(r)}>
          <Trash2 size={18} />
        </button>
      )}
    </div>
  ));
}
export default function RecordBook({
  type,
  categories,
  onUpdated,
  transactions,
  onAdd,
  onEmail,
  onDownload,
  onDelete,
  loading,
}) {
  const [editing, setEditing] = useState(null);
  const reduced = useReducedMotion();
  const rows = [...transactions].sort((a, b) => b.date.localeCompare(a.date));
  const byDate = new Map();
  let total = 0,
    peak = 0,
    current = 0;
  const now = new Date(),
    month =
      now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
  for (const r of rows) {
    const n = Number(r.amount);
    total += n;
    peak = Math.max(peak, n);
    if (r.date.startsWith(month)) current += n;
    byDate.set(r.date, (byDate.get(r.date) || 0) + n);
  }
  const points = Array.from(byDate, ([date, value]) => ({
    date,
    value,
  })).reverse();
  const title = type === "income" ? "Income" : "Expenses";
  return (
    <>
      <div className="bookTitle">
        <h1>{title}</h1>
        <button className="pill" onClick={onAdd}>
          Add {type}
        </button>
      </div>
      {loading ? (
        <section className="paper">Loading {type}…</section>
      ) : !rows.length ? (
        <section className="paper">
          No {type} entries yet. Add your first entry above.
        </section>
      ) : (
        <>
          <Motion.section
            className="paper bookStats"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div>
              <span>All-time {type}</span>
              <h2>{money(total)}</h2>
              <dl>
                {[
                  ["This month", current],
                  ["Average entry", total / rows.length],
                  ["Largest entry", peak],
                ].map(([label, n]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{money(n)}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3>Daily totals</h3>
              <ResponsiveContainer width="100%" height={216}>
                <BarChart
                  data={points}
                  margin={{ top: 24, right: 20, left: 20 }}
                >
                  <CartesianGrid vertical={false} stroke="var(--rule)" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "var(--secondary)", fontSize: 12 }}
                    minTickGap={24}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--rule)" }}
                    contentStyle={{
                      background: "var(--panel)",
                      borderRadius: 12,
                      border: "1px solid var(--rule)",
                    }}
                    itemStyle={{ color: "var(--ink)" }}
                    formatter={(v) => [money(v), title]}
                  />
                  <Bar
                    dataKey="value"
                    maxBarSize={64}
                    radius={[8, 8, 0, 0]}
                    fill={type === "income" ? "#56b698" : "#a399db"}
                    isAnimationActive={!reduced}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Motion.section>
          <section className="paper">
            <div className="bookTools">
              <h3>
                {title} · {rows.length}
              </h3>
              <button onClick={onEmail}>
                <Mail size={16} />
                Email
              </button>
              <button onClick={onDownload}>
                <Download size={16} />
                Download
              </button>
            </div>
            <Rows
              rows={rows}
              type={type}
              onDelete={onDelete}
              onEdit={setEditing}
            />
            {editing && (
              <CategoryEditor
                row={editing}
                type={type}
                categories={categories}
                onClose={() => setEditing(null)}
                onUpdated={onUpdated}
              />
            )}
          </section>
        </>
      )}
    </>
  );
}

function CategoryEditor({ row, type, categories, onClose, onUpdated }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const categoryId = Number(
      new FormData(event.currentTarget).get("categoryId"),
    );
    setBusy(true);
    setError("");
    try {
      await axiosConfig.patch(API_ENDPOINTS.ENTRY_CATEGORY(type, row.id), {
        categoryId,
      });
      onClose();
      onUpdated();
    } catch {
      setError(
        "Couldn’t change the category. Refresh your entries and try again.",
      );
      setBusy(false);
    }
  }
  return (
    <Model
      title="Change category"
      kind={type}
      icon={<Tag size={22} />}
      busy={busy}
      onClose={onClose}
    >
      <form onSubmit={save}>
        <fieldset disabled={busy}>
          <p>
            {row.name} · {money(row.amount)} · {row.date}
          </p>
          <label>
            Category
            <select
              required
              name="categoryId"
              defaultValue={row.categoryId}
              data-initial-focus
            >
              {categories.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <small>
            {!row.name || /^bank (credit|debit)$/i.test(row.name)
              ? "No payee was identified. This change applies only to this entry."
              : `Future SMS ${type === "income" ? "credits from" : "debits to"} ${row.name} will use this category.`}
          </small>
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <div className="entryActions">
          <button type="button" disabled={busy} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={busy || !categories.length}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </Model>
  );
}
