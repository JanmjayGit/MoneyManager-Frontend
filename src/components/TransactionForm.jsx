import { Link } from "react-router-dom";
import EntryDialog from "./EntryDialog";

export default function TransactionForm({ kind, categories, onSave, onClose }) {
  const income = kind === "income";
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  return (
    <EntryDialog kind={kind} onSave={onSave} onClose={onClose}>
      <label className="amountField">
        Amount
        <span>
          ₹
          <input
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            placeholder="0.00"
            required
          />
        </span>
      </label>
      <label>
        {income ? "Income source" : "Expense name"}
        <input
          name="name"
          placeholder={
            income ? "Salary or freelance work" : "Groceries or rent"
          }
          maxLength={255}
          required
        />
      </label>
      <div className="entryFields">
        <label>
          Category
          <select name="categoryId" required>
            {!categories.length && <option value="">No categories</option>}
            {categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" name="date" max={today} required />
        </label>
      </div>
      {!categories.length && (
        <Link to="/category">Create an {kind} category first</Link>
      )}
    </EntryDialog>
  );
}
