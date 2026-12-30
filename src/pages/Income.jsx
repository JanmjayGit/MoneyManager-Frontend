import { useCallback, useEffect, useState } from "react";
import Dashboard from "../components/Dashboard";
import UseUser from "../hooks/UseUser";
import axiosConfig from "../util/axiosConfig";
import API_ENDPOINTS from "../util/apiEndpoints";
import toast from "react-hot-toast";
import RecordBook from "../components/RecordBook";
import TransactionForm from "../components/TransactionForm";
import DeleteAlert from "../components/DeleteAlert";

const Income = () => {
  UseUser();

  const [incomeData, setIncomeData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openAddIncomeModel, setOpenAddIncomeModal] = useState(false);

  const [pending, setPending] = useState(null);

  const fetchIncomeDetails = useCallback(async () => {
    setLoading(true);

    try {
      const response = await axiosConfig.get(API_ENDPOINTS.GET_ALL_INCOMES);
      if (response.status === 200) {
        setIncomeData(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch income details:", error);
      toast.error(
        error.response?.data?.message || "Failed to fetch income details",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // fetch categories for income
  const fetchIncomeCategories = async () => {
    try {
      const response = await axiosConfig.get(
        API_ENDPOINTS.CATEGORY_BY_TYPE("income"),
      );
      if (response.status === 200) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch income categories:", error);
      toast.error(
        error.data?.message ||
          "Failed to fetch income categories for this category",
      );
    }
  };

  // Save the Income details
  const handleAddIncome = async (income) => {
    const { name, amount, date, icon, categoryId } = income;

    try {
      const response = await axiosConfig.post(API_ENDPOINTS.ADD_INCOME, {
        name,
        amount: Number(amount),
        date,
        icon,
        categoryId,
      });
      if (response.status === 201) {
        toast.success("Income added successfully");
        // Close the modal
        setOpenAddIncomeModal(false);
        // Refresh the income list
        fetchIncomeDetails();
      }
    } catch (error) {
      console.error("Failed to add income:", error);
      return error.response?.data?.message || "Failed to add income";
    }
  };

  const deleteIncome = async (id) => {
    await axiosConfig.delete(API_ENDPOINTS.DELETE_INCOME(id));
    setPending(null);
    toast.success("Income deleted successfully");
    fetchIncomeDetails();
  };

  // Download income details as excel
  const handleDownloadIncomeDetails = async () => {
    try {
      const response = await axiosConfig.get(
        API_ENDPOINTS.INCOME_EXCEL_DOWNLOAD,
        {
          responseType: "blob", // Important
        },
      );
      let filename = "Income_Details.xlsx";
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Income details downloaded successfully");
    } catch (error) {
      console.error("Failed to download income details", error);
      toast.error(
        error.response?.data?.message || "Failed to download income details",
      );
    }
  };

  // Email income details
  const handleEmailDetails = async () => {
    try {
      const response = await axiosConfig.get(API_ENDPOINTS.EMAIL_INCOME);
      if (response.status === 200) {
        toast.success("Income details emailed successfully");
      }
    } catch (error) {
      console.error("Failed to email income details", error);
      toast.error(
        error.response?.data?.message || "Failed to email income details",
      );
    }
  };

  useEffect(() => {
    fetchIncomeDetails();
    fetchIncomeCategories();
  }, [fetchIncomeDetails]);

  return (
    <div>
      <Dashboard activeMenu="Income">
        <div>
          <div className="book">
            <RecordBook
              type="income"
              loading={loading}
              onAdd={() => setOpenAddIncomeModal(true)}
              categories={categories}
              onUpdated={fetchIncomeDetails}
              transactions={incomeData}
              onDelete={setPending}
              onDownload={handleDownloadIncomeDetails}
              onEmail={handleEmailDetails}
            />

            {openAddIncomeModel && (
              <TransactionForm
                kind="income"
                categories={categories}
                onSave={handleAddIncome}
                onClose={() => setOpenAddIncomeModal(false)}
              />
            )}
            {pending && (
              <DeleteAlert
                kind="income"
                item={pending}
                onDelete={deleteIncome}
                onClose={() => setPending(null)}
              />
            )}
          </div>
        </div>
      </Dashboard>
    </div>
  );
};

export default Income;
