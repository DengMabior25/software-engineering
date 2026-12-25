
const stockForm = document.getElementById("stockForm");
const productSelect = document.getElementById("productId");
const stockMessage = document.getElementById("stockMessage");

function escapeStockHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Load products into dropdown and current stock table
async function loadStockProducts() {
    try {
        const products = await apiRequest("/products");

        productSelect.innerHTML =
            '<option value="">Choose product</option>';

        products.forEach(product => {
            productSelect.innerHTML += `
                <option value="${product.id}">
                    ${escapeStockHTML(product.name)} (${escapeStockHTML(product.sku)})
                </option>
            `;
        });

        const tbody = document.getElementById("currentStock");

        if (products.length === 0) {
            tbody.innerHTML = `
                <tr><td colspan="3" class="text-center">
                    No products available. Add a product first.
                </td></tr>`;
            return;
        }

        tbody.innerHTML = products.map(product => `
            <tr>
                <td>${escapeStockHTML(product.name)}</td>
                <td>${escapeStockHTML(product.sku)}</td>
                <td>
                    <span class="badge ${
                        product.quantity <= 5 ? "bg-danger" : "bg-success"
                    }">
                        ${product.quantity}
                    </span>
                </td>
            </tr>
        `).join("");

    } catch (error) {
        document.getElementById("currentStock").innerHTML = `
            <tr><td colspan="3" class="text-danger">
                ${escapeStockHTML(error.message)}
            </td></tr>`;
    }
}

// Load stock movement history
async function loadStockHistory() {
    try {
        const movements = await apiRequest("/stock");
        const tbody = document.getElementById("stockHistory");

        if (movements.length === 0) {
            tbody.innerHTML = `
                <tr><td colspan="6" class="text-center">
                    No stock movements recorded yet.
                </td></tr>`;
            return;
        }

        tbody.innerHTML = movements.map(item => `
            <tr>
                <td>${item.id}</td>
                <td>${escapeStockHTML(item.product?.name || "Unknown")}</td>
                <td>
                    <span class="badge ${
                        item.type === "IN" ? "bg-success" : "bg-warning text-dark"
                    }">
                        ${item.type === "IN" ? "Stock In" : "Stock Out"}
                    </span>
                </td>
                <td>${item.quantity}</td>
                <td>${escapeStockHTML(item.note || "-")}</td>
                <td>${new Date(item.createdAt).toLocaleString()}</td>
            </tr>
        `).join("");

    } catch (error) {
        document.getElementById("stockHistory").innerHTML = `
            <tr><td colspan="6" class="text-danger">
                ${escapeStockHTML(error.message)}
            </td></tr>`;
    }
}

// Save stock transaction
stockForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const productId = Number(productSelect.value);
    const type = document.getElementById("type").value;
    const quantity = Number(document.getElementById("quantity").value);
    const note = document.getElementById("note").value.trim();

    if (!productId || !type || !Number.isInteger(quantity) || quantity <= 0) {
        stockMessage.innerHTML = `
            <div class="alert alert-danger">
                Please enter valid transaction details.
            </div>`;
        return;
    }

    try {
        const result = await apiRequest("/stock", {
            method: "POST",
            body: JSON.stringify({
                productId,
                type,
                quantity,
                note
            })
        });

        stockMessage.innerHTML = `
            <div class="alert alert-success">
                ${type === "IN" ? "Stock added" : "Stock removed"} successfully!
            </div>`;

        stockForm.reset();

        await loadStockProducts();
        await loadStockHistory();

    } catch (error) {
        stockMessage.innerHTML = `
            <div class="alert alert-danger">
                ${escapeStockHTML(error.message)}
            </div>`;
    }
});

// Initialize page
loadStockProducts();
loadStockHistory();
