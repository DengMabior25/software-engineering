
document.getElementById("today").textContent =
    new Date().toLocaleDateString();

async function loadDashboard() {
    try {
        const [products, categories, suppliers] = await Promise.all([
            apiRequest("/products"),
            apiRequest("/categories"),
            apiRequest("/suppliers")
        ]);

        document.getElementById("totalProducts").textContent =
            products.length;

        document.getElementById("totalCategories").textContent =
            categories.length;

        document.getElementById("totalSuppliers").textContent =
            suppliers.length;

        const lowStockProducts = products.filter(
            product => product.quantity <= 5
        );

        document.getElementById("lowStock").textContent =
            lowStockProducts.length;

        const recent = products.slice(-5).reverse();

        document.getElementById("recentProducts").innerHTML =
            recent.length
            ? recent.map(product => `
                <tr>
                    <td>${product.name}</td>
                    <td>${product.sku}</td>
                    <td>${product.category?.name || "-"}</td>
                    <td>${product.quantity}</td>
                    <td>${Number(product.price).toLocaleString()}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="5" class="text-center">
                No products available
               </td></tr>`;

    } catch (error) {
        console.error(error);

        document.getElementById("recentProducts").innerHTML =
            `<tr><td colspan="5" class="text-danger">
                Failed to load dashboard data: ${error.message}
            </td></tr>`;
    }
}

loadDashboard();
