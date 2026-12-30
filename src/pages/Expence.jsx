import { useCallback, useEffect, useState } from "react";
import Dashboard from "../components/Dashboard";
import UseUser from "../hooks/UseUser";
import axiosConfig from "../util/axiosConfig";
import API_ENDPOINTS from "../util/apiEndpoints";
import toast from "react-hot-toast";
import RecordBook from "../components/RecordBook";
import TransactionForm from "../components/TransactionForm";
import DeleteAlert from "../components/DeleteAlert";

const Expense = () => {
  UseUser();

  const [expenseData, setExpenseData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openAddExpenseModel, setOpenAddExpenseModal] = useState(false);

  const [pending, setPending] = useState(null);

  const fetchExpenseDetails = useCallback(async () => {
    setLoading(true);

    try {
      const response = await axiosConfig.get(API_ENDPOINTS.GET_ALL_EXPENSES);
      if (response.status === 200) {
        setExpenseData(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch expense details:", error);
      toast.error(
        error.response?.data?.message || "Failed to fetch expense details",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // fetch categories for expense
  const fetchExpenseCategories = async () => {
    try {
      const response = await axiosConfig.get(
        API_ENDPOINTS.CATEGORY_BY_TYPE("expense"),
      );
      if (response.status === 200) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch expense categories:", error);
      toast.error(
        error.data?.message ||
          "Failed to fetch expense categories for this category",
      );
    }
  };

  // Save the Expense details
  const handleAddExpense = async (expense) => {
    const { name, amount, date, icon, categoryId } = expense;

    try {
      const response = await axiosConfig.post(API_ENDPOINTS.ADD_EXPENSE, {
        name,
        amount: Number(amount),
        date,
        icon,
        categoryId,
      });
      if (response.status === 201) {
        toast.success("Expense added successfully");
        // Close the modal
        setOpenAddExpenseModal(false);
        // Refresh the expense list
        fetchExpenseDetails();
      }
    } catch (error) {
      console.error("Failed to add expense:", error);
      return error.response?.data?.message || "Failed to add expense";
    }
  };

  const deleteExpense = async (id) => {
    await axiosConfig.delete(API_ENDPOINTS.DELETE_EXPENSE(id));
    setPending(null);
    toast.success("Expense deleted successfully");
    fetchExpenseDetails();
  };

  // Download expense details as excel
  const handleDownloadExpenseDetails = async () => {
    try {
      const response = await axiosConfig.get(
        API_ENDPOINTS.EXPENSE_EXCEL_DOWNLOAD,
        {
          responseType: "blob", // Important
        },
      );
      let filename = "Expense_Details.xlsx";
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Expense details downloaded successfully");
    } catch (error) {
      console.error("Failed to download expense details", error);
      toast.error(
        error.response?.data?.message || "Failed to download expense details",
      );
    }
  };

  // Email expense details
  const handleEmailDetails = async () => {
    try {
      const response = await axiosConfig.get(API_ENDPOINTS.EMAIL_EXPENSE);
      if (response.status === 200) {
        toast.success("Expense details emailed successfully");
      }
    } catch (error) {
      console.error("Failed to email expense details", error);
      toast.error(
        error.response?.data?.message || "Failed to email expense details",
      );
    }
  };

  useEffect(() => {
    fetchExpenseDetails();
    fetchExpenseCategories();
  }, [fetchExpenseDetails]);

  return (
    <div>
      <Dashboard activeMenu="Expense">
        <div>
          <div className="book">
            <RecordBook
              type="expense"
              loading={loading}
              onAdd={() => setOpenAddExpenseModal(true)}
              categories={categories}
              onUpdated={fetchExpenseDetails}
              transactions={expenseData}
              onDelete={setPending}
              onDownload={handleDownloadExpenseDetails}
              onEmail={handleEmailDetails}
            />

            {openAddExpenseModel && (
              <TransactionForm
                kind="expense"
                categories={categories}
                onSave={handleAddExpense}
                onClose={() => setOpenAddExpenseModal(false)}
              />
            )}
            {pending && (
              <DeleteAlert
                kind="expense"
                item={pending}
                onDelete={deleteExpense}
                onClose={() => setPending(null)}
              />
            )}
          </div>
        </div>
      </Dashboard>
    </div>
  );
};

export default Expense;
