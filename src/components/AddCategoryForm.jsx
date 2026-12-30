import EntryDialog from "./EntryDialog";

export default function AddCategoryForm({
  onAddCategory,
  initialCategoryData,
  onClose,
}) {
  return (
    <EntryDialog
      kind="category"
      initial={initialCategoryData}
      onSave={onAddCategory}
      onClose={onClose}
    >
      <label>
        Category name
        <input
          name="name"
          defaultValue={initialCategoryData?.name}
          placeholder="Salary, travel or groceries"
          maxLength={255}
          required
        />
      </label>
      <fieldset className="typeChoice">
        <legend>Category type</legend>
        <div>
          {["income", "expense"].map((type) => (
            <label key={type}>
              <input
                type="radio"
                name="type"
                value={type}
                defaultChecked={
                  (initialCategoryData?.type || "income") === type
                }
              />
              {type === "income" ? "Income" : "Expense"}
            </label>
          ))}
        </div>
      </fieldset>
    </EntryDialog>
  );
}
