
const categoryModal = new bootstrap.Modal(
    document.getElementById("categoryModal")
);

let categoriesData = [];

async function loadCategories() {
    try {
        categoriesData = await apiRequest("/categories");
        displayCategories(categoriesData);
    } catch (error) {
        alert("Failed to load categories: " + error.message);
    }
}

function displayCategories(categories) {
    const table = document.getElementById("categoryTable");

    if (!categories.length) {
        table.innerHTML = `
            <tr>
                <td colspan="4" class="text-center">
                    No categories found.
                </td>
            </tr>`;
        return;
    }

    table.innerHTML = categories.map(category => `
        <tr>
            <td>${category.id}</td>
            <td>${escapeHTML(category.name)}</td>
            <td>${category.products?.length || 0}</td>
            <td>
                <button class="btn btn-sm btn-warning"
                    onclick="editCategory(${category.id})">
                    <i class="bi bi-pencil"></i>
                </button>

                <button class="btn btn-sm btn-danger"
                    onclick="deleteCategory(${category.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join("");
}

function openCategoryModal() {
    document.getElementById("categoryForm").reset();
    document.getElementById("categoryId").value = "";
    document.getElementById("categoryModalTitle").textContent = "Add Category";
    categoryModal.show();
}

function editCategory(id) {
    const category = categoriesData.find(c => c.id === id);

    if (!category) return;

    document.getElementById("categoryId").value = category.id;
    document.getElementById("categoryName").value = category.name;
    document.getElementById("categoryModalTitle").textContent = "Edit Category";

    categoryModal.show();
}

document.getElementById("categoryForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const id = document.getElementById("categoryId").value;
    const name = document.getElementById("categoryName").value.trim();

    if (!name) return alert("Enter a category name.");

    try {
        await apiRequest(id ? `/categories/${id}` : "/categories", {
            method: id ? "PUT" : "POST",
            body: JSON.stringify({ name })
        });

        categoryModal.hide();
        await loadCategories();
        alert("Category saved successfully!");

    } catch (error) {
        alert(error.message);
    }
});

async function deleteCategory(id) {
    if (!confirm("Delete this category?")) return;

    try {
        await apiRequest(`/categories/${id}`, { method: "DELETE" });
        await loadCategories();
        alert("Category deleted successfully!");
    } catch (error) {
        alert("Cannot delete category: " + error.message);
    }
}

document.getElementById("searchCategory").addEventListener("input", function() {
    const value = this.value.toLowerCase();

    displayCategories(categoriesData.filter(category =>
        category.name.toLowerCase().includes(value)
    ));
});

loadCategories();
