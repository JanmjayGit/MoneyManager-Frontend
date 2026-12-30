import { useCallback, useEffect, useState } from "react";
import DeleteAlert from "../components/DeleteAlert";
import Dashboard from "../components/Dashboard";
import Categorylist from "../components/Categorylist";
import axiosConfig from "../util/axiosConfig";
import API_ENDPOINTS from "../util/apiEndpoints";
import toast from "react-hot-toast";

import AddCategoryForm from "../components/AddCategoryForm";
import UseUser from "../hooks/UseUser"; // Add this import

const Category = () => {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [openAddCategoryModal, setOpenAddCategoryModal] = useState(false);
  const [openUpdateCategoryModal, setOpenUpdateCategoryModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [pending, setPending] = useState(null);
  const confirmDelete = async (id) => {
    await axiosConfig.delete(API_ENDPOINTS.DELETE_CATEGORY(id));
    setCategories((items) => items.filter((item) => item.id !== id));
    setPending(null);
    toast.success("Category deleted");
  };

  UseUser();
  const fetchCategoryDetails = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axiosConfig.get(API_ENDPOINTS.GET_CATEGORIES);
      if (response.status === 200) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error(
        "Failed to fetch categories. Please try again later:",
        error,
      );
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategoryDetails();
  }, [fetchCategoryDetails]);

  const handleAddCategory = async (category) => {
    const { name, type, icon } = category;

    const isDuplicate = categories.some((category) => {
      return category.name.toLowerCase() === name.trim().toLowerCase();
    });
    if (isDuplicate) {
      return "Category name already exists.";
    }

    try {
      const response = await axiosConfig.post(API_ENDPOINTS.ADD_CATEGORY, {
        name,
        type,
        icon,
      });
      if (response.status === 201) {
        toast.success("Category Added Successfully");
        setOpenAddCategoryModal(false);
        fetchCategoryDetails();
      }
    } catch (error) {
      return error.response?.data?.message || "Couldn’t add this category.";
    }
  };

  const handleEditCategory = (categoryToEdit) => {
    setSelectedCategory(categoryToEdit);
    setOpenUpdateCategoryModal(true);
  };

  const handleUpdateCategory = async (updatedCategory) => {
    const { id, name, type, icon } = updatedCategory;
    if (!id) return "Category ID is missing.";
    try {
      await axiosConfig.put(API_ENDPOINTS.UPDATE_CATEGORY(id), {
        name,
        type,
        icon,
      });
      setOpenUpdateCategoryModal(false);
      setSelectedCategory(null);
      toast.success("Category updated successfully");
      fetchCategoryDetails();
    } catch (error) {
      return error.response?.data?.message || "Couldn’t update this category.";
    }
  };

  return (
    <div>
      <Dashboard activeMenu="Category">
        <div className="book">
          <div className="bookTitle">
            <h1>Categories</h1>
            <button
              className="pill"
              onClick={() => setOpenAddCategoryModal(true)}
            >
              Add category
            </button>
          </div>
          {loading ? (
            <section className="paper">Loading categories…</section>
          ) : (
            <Categorylist
              categories={categories}
              onEditCategory={handleEditCategory}
              onDeleteCategory={setPending}
            />
          )}
          {pending && (
            <DeleteAlert
              kind="category"
              item={pending}
              onClose={() => setPending(null)}
              onDelete={confirmDelete}
            />
          )}
          {openAddCategoryModal && (
            <AddCategoryForm
              onAddCategory={handleAddCategory}
              onClose={() => setOpenAddCategoryModal(false)}
            />
          )}
          {openUpdateCategoryModal && (
            <AddCategoryForm
              initialCategoryData={selectedCategory}
              onAddCategory={handleUpdateCategory}
              onClose={() => {
                setOpenUpdateCategoryModal(false);
                setSelectedCategory(null);
              }}
            />
          )}
        </div>
      </Dashboard>
    </div>
  );
};

export default Category;
