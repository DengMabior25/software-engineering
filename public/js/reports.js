
function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(value);
}

function escapeReportHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

async function loadReports() {
    try {
        const [products, movements] = await Promise.all([
            apiRequest("/products"),
            apiRequest("/stock")
        ]);

        // Calculate inventory summary
        const totalProducts = products.length;

        const totalQuantity = products.reduce(
            (sum, product) => sum + Number(product.quantity), 0
        );

        const totalValue = products.reduce(
            (sum, product) =>
                sum + Number(product.price) * Number(product.quantity), 0
        );

        const lowStock = products.filter(
            product => Number(product.quantity) <= 5
        ).length;

        document.getElementById("reportProducts").textContent = totalProducts;
        document.getElementById("reportQuantity").textContent = totalQuantity;
        document.getElementById("reportValue").textContent =
            formatRupiah(totalValue);
        document.getElementById("reportLowStock").textContent = lowStock;

        // Product inventory report
        const tbody = document.getElementById("productReport");

        if (products.length === 0) {
            tbody.innerHTML = `
                <tr><td colspan="7" class="text-center">
                    No products available.
                </td></tr>`;
        } else {
            tbody.innerHTML = products.map(product => {
                const value = Number(product.price) *
                    Number(product.quantity);

                const low = Number(product.quantity) <= 5;

                return `
                    <tr>
                        <td>${escapeReportHTML(product.name)}</td>
                        <td>${escapeReportHTML(product.sku)}</td>
                        <td>${escapeReportHTML(product.category?.name || "-")}</td>
                        <td>${product.quantity}</td>
                        <td>${formatRupiah(Number(product.price))}</td>
                        <td>${formatRupiah(value)}</td>
                        <td>
                            <span class="badge ${low ? "bg-danger" : "bg-success"}">
                                ${low ? "Low Stock" : "Available"}
                            </span>
                        </td>
                    </tr>
                `;
            }).join("");
        }

        // Calculate stock movement summary
        const stockIn = movements
            .filter(item => item.type === "IN")
            .reduce((sum, item) => sum + Number(item.quantity), 0);

        const stockOut = movements
            .filter(item => item.type === "OUT")
            .reduce((sum, item) => sum + Number(item.quantity), 0);

        document.getElementById("totalStockIn").textContent = stockIn;
        document.getElementById("totalStockOut").textContent = stockOut;

    } catch (error) {
        alert("Failed to load reports: " + error.message);
        console.error(error);
    }
}

loadReports();
