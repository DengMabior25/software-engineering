
const productModal = new bootstrap.Modal(
    document.getElementById("productModal")
);

let allProducts = [];

async function loadProducts() {
    try {
        allProducts = await apiRequest("/products");
        displayProducts(allProducts);
    } catch (error) {
        alert("Failed to load products: " + error.message);
    }
}

async function loadFormOptions() {
    try {
        const [categories, suppliers] = await Promise.all([
            apiRequest("/categories"),
            apiRequest("/suppliers")
        ]);

        document.getElementById("categoryId").innerHTML =
            '<option value="">Select Category</option>' +
            categories.map(c =>
                `<option value="${c.id}">${escapeHTML(c.name)}</option>`
            ).join("");

        document.getElementById("supplierId").innerHTML =
            '<option value="">Select Supplier</option>' +
            suppliers.map(s =>
                `<option value="${s.id}">${escapeHTML(s.name)}</option>`
            ).join("");

    } catch (error) {
        alert("Failed to load categories or suppliers: " + error.message);
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function displayProducts(products) {
    const table = document.getElementById("productTable");

    if (products.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    No products found.
                </td>
            </tr>`;
        return;
    }

    table.innerHTML = products.map(product => `
        <tr>
            <td>${product.id}</td>
            <td>${escapeHTML(product.name)}</td>
            <td>${escapeHTML(product.sku)}</td>
            <td>${escapeHTML(product.category?.name || "-")}</td>
            <td>${escapeHTML(product.supplier?.name || "-")}</td>
            <td>${Number(product.price).toLocaleString()}</td>
            <td>${product.quantity}</td>
            <td>
                <button class="btn btn-sm btn-warning"
                    onclick="editProduct(${product.id})">
                    <i class="bi bi-pencil"></i>
                </button>

                <button class="btn btn-sm btn-danger"
                    onclick="deleteProduct(${product.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join("");
}

async function openProductModal() {
    document.getElementById("productForm").reset();
    document.getElementById("productId").value = "";
    document.getElementById("modalTitle").textContent = "Add Product";

    await loadFormOptions();
    productModal.show();
}

async function editProduct(id) {
    const product = allProducts.find(p => p.id === id);

    if (!product) return;

    await loadFormOptions();

    document.getElementById("productId").value = product.id;
    document.getElementById("name").value = product.name;
    document.getElementById("sku").value = product.sku;
    document.getElementById("description").value = product.description || "";
    document.getElementById("price").value = product.price;
    document.getElementById("quantity").value = product.quantity;
    document.getElementById("categoryId").value = product.categoryId;
    document.getElementById("supplierId").value = product.supplierId;

    document.getElementById("modalTitle").textContent = "Edit Product";

    productModal.show();
}

document.getElementById("productForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const id = document.getElementById("productId").value;

    const data = {
        name: document.getElementById("name").value.trim(),
        sku: document.getElementById("sku").value.trim(),
        description: document.getElementById("description").value.trim(),
        price: Number(document.getElementById("price").value),
        quantity: Number(document.getElementById("quantity").value),
        categoryId: Number(document.getElementById("categoryId").value),
        supplierId: Number(document.getElementById("supplierId").value)
    };

    if (!data.name || !data.sku || data.price <= 0 ||
        !Number.isInteger(data.quantity) || data.quantity < 0) {
        alert("Please enter valid product information.");
        return;
    }

    try {
        if (id) {
            await apiRequest(`/products/${id}`, {
                method: "PUT",
                body: JSON.stringify(data)
            });

            alert("Product updated successfully!");
        } else {
            await apiRequest("/products", {
                method: "POST",
                body: JSON.stringify(data)
            });

            alert("Product added successfully!");
        }

        productModal.hide();
        loadProducts();

    } catch (error) {
        alert("Error: " + error.message);
    }
});

async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    try {
        await apiRequest(`/products/${id}`, {
            method: "DELETE"
        });

        alert("Product deleted successfully!");
        loadProducts();

    } catch (error) {
        alert("Cannot delete product: " + error.message);
    }
}

// Search products
document.getElementById("searchProduct").addEventListener("input", function() {
    const search = this.value.toLowerCase();

    const filtered = allProducts.filter(product =>
        product.name.toLowerCase().includes(search) ||
        product.sku.toLowerCase().includes(search)
    );

    displayProducts(filtered);
});

// Initialize
loadProducts();
