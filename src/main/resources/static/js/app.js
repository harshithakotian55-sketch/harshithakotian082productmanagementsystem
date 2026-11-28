// Backend API URL
const API_URL = "/api/v1/products";

// Get HTML elements
const productForm = document.getElementById("productForm");
const productTableBody = document.getElementById("productTableBody");
const message = document.getElementById("message");

const productId = document.getElementById("productId");
const productName = document.getElementById("productName");
const category = document.getElementById("category");
const price = document.getElementById("price");
const quantity = document.getElementById("quantity");

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formTitle = document.getElementById("formTitle");


// Display success or error messages
function showMessage(text, type) {
    message.innerHTML = "";

    const alert = document.createElement("div");
    alert.className = `alert alert-${type}`;
    alert.textContent = text;

    message.appendChild(alert);

    setTimeout(() => {
        message.innerHTML = "";
    }, 4000);
}


// Handle API responses
async function handleResponse(response) {
    if (response.status === 204) {
        return null;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            data?.message || data?.error || "Something went wrong. Please try again."
        );
    }

    return data;
}


// Load all products
async function loadProducts() {
    try {
        const response = await fetch(API_URL);
        const products = await handleResponse(response);

        displayProducts(products || []);

    } catch (error) {
        showMessage(error.message, "danger");
    }
}


// Display products in the table
function displayProducts(products) {

    productTableBody.innerHTML = "";

    if (!products || products.length === 0) {
        productTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    No products found.
                </td>
            </tr>
        `;
        return;
    }

    products.forEach(product => {

        const id = product.productID ?? product.productId;

        const row = document.createElement("tr");

        const stockStatus = product.quantity < 5
            ? '<span class="badge bg-danger">Low Stock</span>'
            : '<span class="badge bg-success">Available</span>';

        row.innerHTML = `
            <td>${escapeHTML(id)}</td>
            <td>${escapeHTML(product.productName)}</td>
            <td>${escapeHTML(product.category)}</td>
            <td>₹${Number(product.price).toFixed(2)}</td>
            <td>${escapeHTML(product.quantity)}</td>
            <td>${stockStatus}</td>
            <td>
                <button class="btn btn-warning btn-sm edit-btn"
                        data-id="${escapeHTML(id)}">
                    Edit
                </button>

                <button class="btn btn-danger btn-sm delete-btn"
                        data-id="${escapeHTML(id)}">
                    Delete
                </button>
            </td>
        `;

        productTableBody.appendChild(row);
    });
}


// Prevent HTML injection when displaying product data
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// Add or update a product
productForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const id = productId.value;

    const product = {
        productName: productName.value.trim(),
        category: category.value.trim(),
        price: Number(price.value),
        quantity: Number(quantity.value)
    };

    // Frontend validation
    if (!product.productName || !product.category) {
        showMessage("Please enter product name and category.", "danger");
        return;
    }

    if (!Number.isFinite(product.price) || product.price <= 0) {
        showMessage("Price must be greater than zero.", "danger");
        return;
    }

    if (!Number.isInteger(product.quantity) || product.quantity < 0) {
        showMessage("Quantity must be a non-negative whole number.", "danger");
        return;
    }

    try {

        const response = await fetch(
            id ? `${API_URL}/${id}` : API_URL,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(product)
            }
        );

        await handleResponse(response);

        showMessage(
            id ? "Product updated successfully!" : "Product added successfully!",
            "success"
        );

        resetForm();
        loadProducts();

    } catch (error) {
        showMessage(error.message, "danger");
    }
});


// Edit product
async function editProduct(id) {

    try {
        const response = await fetch(`${API_URL}/${id}`);
        const product = await handleResponse(response);

        productId.value = product.productID ?? product.productId;
        productName.value = product.productName;
        category.value = product.category;
        price.value = product.price;
        quantity.value = product.quantity;

        formTitle.textContent = "Update Product";
        submitBtn.textContent = "Update Product";
        cancelEditBtn.hidden = false;

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {
        showMessage(error.message, "danger");
    }
}


// Delete product
async function deleteProduct(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmation) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        await handleResponse(response);

        showMessage("Product deleted successfully!", "success");

        loadProducts();

    } catch (error) {
        showMessage(error.message, "danger");
    }
}


// Handle Edit and Delete button clicks
productTableBody.addEventListener("click", function(event) {

    const id = event.target.dataset.id;

    if (event.target.classList.contains("edit-btn")) {
        editProduct(id);
    }

    if (event.target.classList.contains("delete-btn")) {
        deleteProduct(id);
    }
});


// Reset product form
function resetForm() {

    productForm.reset();

    productId.value = "";

    formTitle.textContent = "Add New Product";
    submitBtn.textContent = "Add Product";

    cancelEditBtn.hidden = true;
}


// Cancel edit
cancelEditBtn.addEventListener("click", resetForm);


// Filter products by minimum price
document.getElementById("priceFilterBtn").addEventListener("click", async function() {

    const minPrice = document.getElementById("minPrice").value;

    if (minPrice === "" || Number(minPrice) < 0) {
        showMessage("Please enter a valid minimum price.", "danger");
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/reports/price?minPrice=${encodeURIComponent(minPrice)}`
        );

        const products = await handleResponse(response);

        displayProducts(products || []);

    } catch (error) {
        showMessage(error.message, "danger");
    }
});


// Filter products by category
document.getElementById("categoryFilterBtn").addEventListener("click", async function() {

    const selectedCategory =
        document.getElementById("filterCategory").value.trim();

    if (!selectedCategory) {
        showMessage("Please enter a category.", "danger");
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/reports/category?category=${encodeURIComponent(selectedCategory)}`
        );

        const products = await handleResponse(response);

        displayProducts(products || []);

    } catch (error) {
        showMessage(error.message, "danger");
    }
});


// Show top-stock products
document.getElementById("topStockBtn").addEventListener("click", async function() {

    const limit = document.getElementById("topStockLimit").value;

    if (!Number.isInteger(Number(limit)) || Number(limit) < 1 || limit === "") {
        showMessage("Please enter a valid stock limit.", "danger");
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/reports/top-stock?limit=${encodeURIComponent(limit)}`
        );

        const products = await handleResponse(response);

        displayProducts(products || []);

    } catch (error) {
        showMessage(error.message, "danger");
    }
});


// Show all products
document.getElementById("showAllBtn").addEventListener("click", loadProducts);


// Refresh products
document.getElementById("refreshBtn").addEventListener("click", loadProducts);


// Load products when page opens
loadProducts();