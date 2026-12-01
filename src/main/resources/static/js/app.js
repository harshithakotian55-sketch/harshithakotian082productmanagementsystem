
const API_URL = "/api/v1/products";

const productForm = document.getElementById("productForm");
const productTableBody = document.getElementById("productTableBody");
const filterTableBody = document.getElementById("filterTableBody");
const reportTableBody = document.getElementById("reportTableBody");

const deleteModalElement = document.getElementById("deleteModal");
const deleteModal = new bootstrap.Modal(deleteModalElement);

let selectedDeleteId = null;

/* ------------------------------
   COMMON FUNCTIONS
------------------------------ */

function showMessage(message, type = "success") {
    const messageBox = document.getElementById("message");

    messageBox.className = `alert alert-${type}`;
    messageBox.textContent = message;
    messageBox.classList.remove("d-none");

    window.scrollTo({ top: 0, behavior: "smooth" });

    setTimeout(() => {
        messageBox.classList.add("d-none");
    }, 4000);
}

async function handleResponse(response) {
    if (response.status === 204) {
        return null;
    }

    const text = await response.text();

    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    if (!response.ok) {
        let errorMessage = "Something went wrong.";

        if (data && typeof data === "object") {
            errorMessage = data.message || data.error || data.detail || errorMessage;
        } else if (typeof data === "string" && data.trim()) {
            errorMessage = data;
        }

        throw new Error(errorMessage);
    }

    return data;
}

function getProductId(product) {
    return product.productID ?? product.productId ?? product.id;
}

function formatPrice(price) {
    return Number(price).toFixed(2);
}

function getStatus(quantity) {
    if (Number(quantity) <= 5) {
        return '<span class="status-badge status-low">Low Stock</span>';
    }

    return '<span class="status-badge status-normal">In Stock</span>';
}

function showEmptyRow(tableBody, message, columnCount) {
    tableBody.innerHTML = `
        <tr>
            <td colspan="${columnCount}" class="empty-row">${message}</td>
        </tr>
    `;
}

/* ------------------------------
   SIDEBAR NAVIGATION
------------------------------ */

const menuLinks = document.querySelectorAll(".menu-link");
const sections = document.querySelectorAll(".content-section");

function showSection(sectionId) {
    sections.forEach(section => {
        section.classList.remove("active-section");
    });

    const selectedSection = document.getElementById(sectionId);

    if (selectedSection) {
        selectedSection.classList.add("active-section");
    }

    menuLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.section === sectionId
        );
    });

    if (sectionId === "productsSection") {
        loadProducts();
    }
}

menuLinks.forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();

        const sectionId = link.dataset.section;
        showSection(sectionId);
    });
});

/* ------------------------------
   DISPLAY ALL PRODUCTS
------------------------------ */

function displayProducts(products) {
    if (!Array.isArray(products) || products.length === 0) {
        showEmptyRow(productTableBody, "No products found.", 7);
        return;
    }

    productTableBody.innerHTML = products.map(product => {
        const id = getProductId(product);

        return `
            <tr>
                <td>${id}</td>
                <td><strong>${escapeHTML(product.productName)}</strong></td>
                <td>${escapeHTML(product.category)}</td>
                <td>₹${formatPrice(product.price)}</td>
                <td>${product.quantity}</td>
                <td>${getStatus(product.quantity)}</td>
                <td>
                    <button class="action-btn edit-btn"
                            title="Edit Product"
                            onclick="editProduct(${id})">
                        <i class="bi bi-pencil-square"></i>
                    </button>

                    <button class="action-btn delete-btn"
                            title="Delete Product"
                            onclick="openDeleteModal(${id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}

async function loadProducts() {
    try {
        const response = await fetch(API_URL);
        const products = await handleResponse(response);

        displayProducts(products);
        updateSummary(products);

    } catch (error) {
        showEmptyRow(productTableBody, "Unable to load products.", 7);
        showMessage(error.message, "danger");
    }
}

/* ------------------------------
   UPDATE SUMMARY CARDS
------------------------------ */

function updateSummary(products) {
    if (!Array.isArray(products)) {
        products = [];
    }

    const totalProducts = products.length;

    const categories = new Set(
        products.map(product =>
            String(product.category).toLowerCase()
        )
    );

    const totalStock = products.reduce(
        (total, product) => total + Number(product.quantity),
        0
    );

    const lowStock = products.filter(
        product => Number(product.quantity) <= 5
    ).length;

    document.getElementById("totalProducts").textContent = totalProducts;
    document.getElementById("totalCategories").textContent = categories.size;
    document.getElementById("totalStock").textContent = totalStock;
    document.getElementById("lowStockItems").textContent = lowStock;
}

/* ------------------------------
   ADD / UPDATE PRODUCT
------------------------------ */

productForm.addEventListener("submit", async event => {
    event.preventDefault();

    const productId = document.getElementById("productId").value;

    const product = {
        productName: document.getElementById("productName").value.trim(),
        category: document.getElementById("category").value.trim(),
        price: Number(document.getElementById("price").value),
        quantity: Number(document.getElementById("quantity").value)
    };

    if (!product.productName || !product.category) {
        showMessage("Please enter product name and category.", "danger");
        return;
    }

    if (!Number.isFinite(product.price) || product.price <= 0) {
        showMessage("Price must be greater than 0.", "danger");
        return;
    }

    if (!Number.isInteger(product.quantity) || product.quantity < 0) {
        showMessage("Quantity must be a whole number greater than or equal to 0.", "danger");
        return;
    }

    try {
        const url = productId
            ? `${API_URL}/${productId}`
            : API_URL;

        const method = productId ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(product)
        });

        await handleResponse(response);

        const successMessage = productId
            ? "Product updated successfully!"
            : "Product added successfully!";

        resetForm();
        await loadProducts();

        showSection("productsSection");
        showMessage(successMessage, "success");

    } catch (error) {
        showMessage(error.message, "danger");
    }
});

/* ------------------------------
   RESET PRODUCT FORM
------------------------------ */

function resetForm() {
    productForm.reset();

    document.getElementById("productId").value = "";
    document.getElementById("formTitle").textContent = "Product Information";
    document.getElementById("submitBtn").innerHTML =
        '<i class="bi bi-plus-lg"></i> Add Product';

    document.getElementById("cancelEditBtn").classList.add("d-none");
}

document.getElementById("cancelEditBtn").addEventListener("click", () => {
    resetForm();
});

/* ------------------------------
   EDIT PRODUCT
------------------------------ */

async function editProduct(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const product = await handleResponse(response);

        document.getElementById("productId").value = getProductId(product);
        document.getElementById("productName").value = product.productName;
        document.getElementById("category").value = product.category;
        document.getElementById("price").value = product.price;
        document.getElementById("quantity").value = product.quantity;

        document.getElementById("formTitle").textContent = "Update Product Information";
        document.getElementById("submitBtn").innerHTML =
            '<i class="bi bi-check-lg"></i> Update Product';

        document.getElementById("cancelEditBtn").classList.remove("d-none");

        showSection("addSection");

        showMessage("Product details loaded. You can now update the product.", "info");

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

/* ------------------------------
   DELETE PRODUCT MODAL
------------------------------ */

async function openDeleteModal(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const product = await handleResponse(response);

        selectedDeleteId = id;

        document.getElementById("deleteId").textContent = getProductId(product);
        document.getElementById("deleteName").textContent = product.productName;
        document.getElementById("deleteCategory").textContent = product.category;
        document.getElementById("deletePrice").textContent = formatPrice(product.price);
        document.getElementById("deleteQuantity").textContent = product.quantity;

        deleteModal.show();

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

/* ------------------------------
   CONFIRM DELETE
------------------------------ */

document.getElementById("confirmDeleteBtn").addEventListener("click", async () => {
    if (selectedDeleteId === null) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${selectedDeleteId}`, {
            method: "DELETE"
        });

        await handleResponse(response);

        deleteModal.hide();
        selectedDeleteId = null;

        await loadProducts();

        showSection("productsSection");
        showMessage("Product deleted successfully!", "success");

    } catch (error) {
        showMessage(error.message, "danger");
    }
});

/* ------------------------------
   DISPLAY FILTER RESULTS
------------------------------ */

function displayFilterResults(products) {
    if (!Array.isArray(products) || products.length === 0) {
        showEmptyRow(filterTableBody, "No matching products found.", 6);
        return;
    }

    filterTableBody.innerHTML = products.map(product => `
        <tr>
            <td>${getProductId(product)}</td>
            <td><strong>${escapeHTML(product.productName)}</strong></td>
            <td>${escapeHTML(product.category)}</td>
            <td>₹${formatPrice(product.price)}</td>
            <td>${product.quantity}</td>
            <td>${getStatus(product.quantity)}</td>
        </tr>
    `).join("");
}

/* ------------------------------
   FILTER BY MINIMUM PRICE
------------------------------ */

document.getElementById("priceFilterBtn").addEventListener("click", async () => {
    const minPrice = document.getElementById("minPrice").value;

    if (minPrice === "" || !Number.isFinite(Number(minPrice)) || Number(minPrice) <= 0) {
        showMessage("Please enter a minimum price greater than 0.", "warning");
        return;
    }

    try {
        const params = new URLSearchParams({
            minPrice: minPrice
        });

        const response = await fetch(`${API_URL}/reports/price?${params.toString()}`);
        const products = await handleResponse(response);

        displayFilterResults(products);

        document.getElementById("filterResultText").textContent =
            `Products with price greater than or equal to ₹${formatPrice(minPrice)}`;

    } catch (error) {
        showMessage(error.message, "danger");
    }
});

/* ------------------------------
   FILTER BY CATEGORY
------------------------------ */

document.getElementById("categoryFilterBtn").addEventListener("click", async () => {
    const category = document.getElementById("filterCategory").value.trim();

    if (!category) {
        showMessage("Please enter a category.", "warning");
        return;
    }

    try {
        const params = new URLSearchParams({
            category: category
        });

        const response = await fetch(`${API_URL}/reports/category?${params.toString()}`);
        const products = await handleResponse(response);

        displayFilterResults(products);

        document.getElementById("filterResultText").textContent =
            `Products in category: ${category}`;

    } catch (error) {
        showMessage(error.message, "danger");
    }
});

/* ------------------------------
   CLEAR FILTER
------------------------------ */

document.getElementById("clearFilterBtn").addEventListener("click", () => {
    document.getElementById("minPrice").value = "";
    document.getElementById("filterCategory").value = "";

    document.getElementById("filterResultText").textContent =
        "Your filtered products will appear here";

    showEmptyRow(filterTableBody, "Apply a filter to see results", 6);
});

/* ------------------------------
   TOP STOCK REPORT
------------------------------ */

document.getElementById("topStockBtn").addEventListener("click", async () => {
    const limit = document.getElementById("topStockLimit").value;

    if (!Number.isInteger(Number(limit)) || Number(limit) < 1 || Number(limit) > 100) {
        showMessage("Enter a number between 1 and 100.", "warning");
        return;
    }

    try {
        const params = new URLSearchParams({
            limit: limit
        });

        const response = await fetch(`${API_URL}/reports/top-stock?${params.toString()}`);
        const products = await handleResponse(response);

        displayTopStockReport(products);

        document.getElementById("reportResultText").textContent =
            `Showing the top ${limit} products by stock quantity`;

    } catch (error) {
        showMessage(error.message, "danger");
    }
});

function displayTopStockReport(products) {
    if (!Array.isArray(products) || products.length === 0) {
        showEmptyRow(reportTableBody, "No products found for this report.", 6);
        return;
    }

    reportTableBody.innerHTML = products.map((product, index) => `
        <tr>
            <td><strong>${index + 1}</strong></td>
            <td>${escapeHTML(product.productName)}</td>
            <td>${escapeHTML(product.category)}</td>
            <td>₹${formatPrice(product.price)}</td>
            <td><strong>${product.quantity}</strong></td>
            <td>${getStatus(product.quantity)}</td>
        </tr>
    `).join("");
}

/* ------------------------------
   REFRESH ALL PRODUCTS
------------------------------ */

document.getElementById("refreshBtn").addEventListener("click", () => {
    loadProducts();
});

/* ------------------------------
   INITIAL LOAD
------------------------------ */

loadProducts();
