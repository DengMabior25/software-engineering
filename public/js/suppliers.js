
const supplierModal = new bootstrap.Modal(
    document.getElementById("supplierModal")
);

let suppliersData = [];

async function loadSuppliers() {
    try {
        suppliersData = await apiRequest("/suppliers");
        displaySuppliers(suppliersData);
    } catch (error) {
        alert("Failed to load suppliers: " + error.message);
    }
}

function displaySuppliers(suppliers) {
    const table = document.getElementById("supplierTable");

    if (!suppliers.length) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    No suppliers found.
                </td>
            </tr>`;
        return;
    }

    table.innerHTML = suppliers.map(supplier => `
        <tr>
            <td>${supplier.id}</td>
            <td>${escapeHTML(supplier.name)}</td>
            <td>${escapeHTML(supplier.email || "-")}</td>
            <td>${escapeHTML(supplier.phone || "-")}</td>
            <td>${escapeHTML(supplier.address || "-")}</td>
            <td>${supplier.products?.length || 0}</td>
            <td>
                <button class="btn btn-sm btn-warning"
                    onclick="editSupplier(${supplier.id})">
                    <i class="bi bi-pencil"></i>
                </button>

                <button class="btn btn-sm btn-danger"
                    onclick="deleteSupplier(${supplier.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join("");
}

function openSupplierModal() {
    document.getElementById("supplierForm").reset();
    document.getElementById("supplierId").value = "";
    document.getElementById("supplierModalTitle").textContent = "Add Supplier";
    supplierModal.show();
}

function editSupplier(id) {
    const supplier = suppliersData.find(s => s.id === id);

    if (!supplier) return;

    document.getElementById("supplierId").value = supplier.id;
    document.getElementById("supplierName").value = supplier.name;
    document.getElementById("supplierEmail").value = supplier.email || "";
    document.getElementById("supplierPhone").value = supplier.phone || "";
    document.getElementById("supplierAddress").value = supplier.address || "";

    document.getElementById("supplierModalTitle").textContent = "Edit Supplier";
    supplierModal.show();
}

document.getElementById("supplierForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const id = document.getElementById("supplierId").value;

    const data = {
        name: document.getElementById("supplierName").value.trim(),
        email: document.getElementById("supplierEmail").value.trim() || null,
        phone: document.getElementById("supplierPhone").value.trim() || null,
        address: document.getElementById("supplierAddress").value.trim() || null
    };

    if (!data.name) return alert("Supplier name is required.");

    try {
        await apiRequest(id ? `/suppliers/${id}` : "/suppliers", {
            method: id ? "PUT" : "POST",
            body: JSON.stringify(data)
        });

        supplierModal.hide();
        await loadSuppliers();
        alert("Supplier saved successfully!");

    } catch (error) {
        alert(error.message);
    }
});

async function deleteSupplier(id) {
    if (!confirm("Delete this supplier?")) return;

    try {
        await apiRequest(`/suppliers/${id}`, { method: "DELETE" });
        await loadSuppliers();
        alert("Supplier deleted successfully!");
    } catch (error) {
        alert("Cannot delete supplier: " + error.message);
    }
}

document.getElementById("searchSupplier").addEventListener("input", function() {
    const value = this.value.toLowerCase();

    displaySuppliers(suppliersData.filter(supplier =>
        supplier.name.toLowerCase().includes(value) ||
        (supplier.email || "").toLowerCase().includes(value)
    ));
});

loadSuppliers();
