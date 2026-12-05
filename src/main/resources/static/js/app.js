
"use strict";

/* =========================================
   PRODUCT MANAGEMENT SYSTEM
========================================= */

const API_URL = "/api/v1/products";

let selectedDeleteId = null;
let cachedProducts = [];

let productForm;
let productTableBody;
let filterTableBody;
let reportTableBody;
let deleteModal;

/* =========================================
   COMMON FUNCTIONS
========================================= */

function getElement(id) {
    return document.getElementById(id);
}

function showMessage(message, type = "success") {
    const messageBox = getElement("message");

    if (!messageBox) {
        console.error(message);
        return;
    }

    messageBox.className = `alert alert-${type}`;
    messageBox.textContent = message;
    messageBox.classList.remove("d-none");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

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
            errorMessage =
                data.message ||
                data.error ||
                data.detail ||
                errorMessage;
        } else if (typeof data === "string" && data.trim()) {
            errorMessage = data;
        }

        throw new Error(errorMessage);
    }

    return data;
}

function getProductId(product) {
    return product.productID ??
           product.productId ??
           product.id;
}

function formatPrice(price) {
    return Number(price || 0).toFixed(2);
}

function getStatus(quantity) {
    if (Number(quantity) <= 5) {
        return '<span class="status-badge status-low">Low Stock</span>';
    }

    return '<span class="status-badge status-normal">In Stock</span>';
}

function showEmptyRow(tableBody, message, columnCount) {
    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="${columnCount}" class="empty-row">
                ${message}
            </td>
        </tr>
    `;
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

/* =========================================
   SIDEBAR NAVIGATION
========================================= */

function showSection(sectionId) {

    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.remove("active-section");
    });

    const selectedSection = getElement(sectionId);

    if (selectedSection) {
        selectedSection.classList.add("active-section");
    }

    document.querySelectorAll(".menu-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.section === sectionId
        );
    });

    if (sectionId === "productsSection") {
        loadProducts();
    }
}

/* =========================================
   DISPLAY ALL PRODUCTS
========================================= */

function displayProducts(products) {

    if (!Array.isArray(products) || products.length === 0) {
        showEmptyRow(
            productTableBody,
            "No products found.",
            7
        );

        return;
    }

    productTableBody.innerHTML = products.map(product => {

        const id = Number(getProductId(product));

        return `
            <tr>
                <td>${id}</td>

                <td>
                    <strong>
                        ${escapeHTML(product.productName)}
                    </strong>
                </td>

                <td>${escapeHTML(product.category)}</td>

                <td>₹${formatPrice(product.price)}</td>

                <td>${Number(product.quantity)}</td>

                <td>${getStatus(product.quantity)}</td>

                <td>
                    <button
                        class="action-btn edit-btn"
                        title="Edit Product"
                        onclick="editProduct(${id})">
                        <i class="bi bi-pencil-square"></i>
                    </button>

                    <button
                        class="action-btn delete-btn"
                        title="Delete Product"
                        onclick="openDeleteModal(${id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

/* =========================================
   LOAD PRODUCTS FROM DATABASE
========================================= */

async function loadProducts() {

    try {

        const response = await fetch(API_URL, {
            method: "GET",

            headers: {
                "Accept": "application/json"
            },

            cache: "no-store"
        });

        const products = await handleResponse(response);

        if (!Array.isArray(products)) {
            throw new Error(
                "Product list is not in the expected format."
            );
        }

        cachedProducts = products;

        displayProducts(products);

        updateSummary(products);

    } catch (error) {

        showEmptyRow(
            productTableBody,
            "Unable to load products.",
            7
        );

        console.error("Product loading error:", error);

        showMessage(error.message, "danger");
    }
}

/* =========================================
   UPDATE DASHBOARD SUMMARY
========================================= */

function updateSummary(products) {

    if (!Array.isArray(products)) {
        products = [];
    }

    const totalProducts = products.length;

    const categories = new Set(
        products.map(product =>
            String(product.category ?? "").toLowerCase()
        )
    );

    const totalStock = products.reduce(
        (total, product) =>
            total + Number(product.quantity || 0),
        0
    );

    const lowStock = products.filter(
        product => Number(product.quantity) <= 5
    ).length;

    if (getElement("totalProducts")) {
        getElement("totalProducts").textContent =
            totalProducts;
    }

    if (getElement("totalCategories")) {
        getElement("totalCategories").textContent =
            categories.size;
    }

    if (getElement("totalStock")) {
        getElement("totalStock").textContent =
            totalStock;
    }

    if (getElement("lowStockItems")) {
        getElement("lowStockItems").textContent =
            lowStock;
    }
}

/* =========================================
   ADD / UPDATE PRODUCT
========================================= */

async function saveProduct(event) {

    event.preventDefault();

    const productId = getElement("productId").value;

    const product = {

        productName: getElement("productName").value.trim(),

        category: getElement("category").value.trim(),

        price: Number(getElement("price").value),

        quantity: Number(getElement("quantity").value)
    };

    if (!product.productName || !product.category) {
        showMessage(
            "Please enter product name and category.",
            "danger"
        );

        return;
    }

    if (
        !Number.isFinite(product.price) ||
        product.price <= 0
    ) {
        showMessage(
            "Price must be greater than 0.",
            "danger"
        );

        return;
    }

    if (
        !Number.isInteger(product.quantity) ||
        product.quantity < 0
    ) {
        showMessage(
            "Quantity must be a whole number greater than or equal to 0.",
            "danger"
        );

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
                "Content-Type": "application/json",
                "Accept": "application/json"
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
}

/* =========================================
   RESET PRODUCT FORM
========================================= */

function resetForm() {

    productForm.reset();

    getElement("productId").value = "";

    getElement("formTitle").textContent =
        "Product Information";

    getElement("submitBtn").innerHTML =
        '<i class="bi bi-plus-lg"></i> Add Product';

    getElement("cancelEditBtn").classList.add("d-none");
}

/* =========================================
   EDIT PRODUCT
========================================= */

async function editProduct(id) {

    try {

        const response = await fetch(`${API_URL}/${id}`);

        const product = await handleResponse(response);

        if (!product) {
            throw new Error("Product not found.");
        }

        getElement("productId").value =
            getProductId(product);

        getElement("productName").value =
            product.productName;

        getElement("category").value =
            product.category;

        getElement("price").value =
            product.price;

        getElement("quantity").value =
            product.quantity;

        getElement("formTitle").textContent =
            "Update Product Information";

        getElement("submitBtn").innerHTML =
            '<i class="bi bi-check-lg"></i> Update Product';

        getElement("cancelEditBtn").classList.remove("d-none");

        showSection("addSection");

        showMessage(
            "Product details loaded. You can now update the product.",
            "info"
        );

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

/* =========================================
   DELETE PRODUCT MODAL
========================================= */

async function openDeleteModal(id) {

    try {

        const response = await fetch(`${API_URL}/${id}`);

        const product = await handleResponse(response);

        if (!product) {
            throw new Error("Product not found.");
        }

        selectedDeleteId = id;

        getElement("deleteId").textContent =
            getProductId(product);

        getElement("deleteName").textContent =
            product.productName;

        getElement("deleteCategory").textContent =
            product.category;

        getElement("deletePrice").textContent =
            formatPrice(product.price);

        getElement("deleteQuantity").textContent =
            product.quantity;

        deleteModal.show();

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

/* =========================================
   CONFIRM DELETE
========================================= */

async function confirmDelete() {

    if (selectedDeleteId === null) {
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/${selectedDeleteId}`,
            {
                method: "DELETE"
            }
        );

        await handleResponse(response);

        deleteModal.hide();

        selectedDeleteId = null;

        await loadProducts();

        showSection("productsSection");

        showMessage(
            "Product deleted successfully!",
            "success"
        );

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

/* =========================================
   DISPLAY FILTER RESULTS
========================================= */

function displayFilterResults(products) {

    if (!Array.isArray(products) || products.length === 0) {
        showEmptyRow(
            filterTableBody,
            "No matching products found.",
            6
        );

        return;
    }

    filterTableBody.innerHTML = products.map(product => `
        <tr>
            <td>${getProductId(product)}</td>

            <td>
                <strong>
                    ${escapeHTML(product.productName)}
                </strong>
            </td>

            <td>${escapeHTML(product.category)}</td>

            <td>₹${formatPrice(product.price)}</td>

            <td>${Number(product.quantity)}</td>

            <td>${getStatus(product.quantity)}</td>
        </tr>
    `).join("");
}

/* =========================================
   FILTER BY MINIMUM PRICE
========================================= */

async function filterByPrice() {

    const minPrice = getElement("minPrice").value;

    if (
        minPrice === "" ||
        !Number.isFinite(Number(minPrice)) ||
        Number(minPrice) <= 0
    ) {
        showMessage(
            "Please enter a minimum price greater than 0.",
            "warning"
        );

        return;
    }

    try {

        const params = new URLSearchParams({
            minPrice: minPrice
        });

        const response = await fetch(
            `${API_URL}/reports/price?${params.toString()}`
        );

        const products = await handleResponse(response);

        displayFilterResults(products);

        getElement("filterResultText").textContent =
            `Products with price greater than or equal to ₹${formatPrice(minPrice)}`;

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

/* =========================================
   FILTER BY CATEGORY
========================================= */

async function filterByCategory() {

    const category =
        getElement("filterCategory").value.trim();

    if (!category) {
        showMessage(
            "Please select a category.",
            "warning"
        );

        return;
    }

    try {

        const params = new URLSearchParams({
            category: category
        });

        const response = await fetch(
            `${API_URL}/reports/category?${params.toString()}`
        );

        const products = await handleResponse(response);

        displayFilterResults(products);

        getElement("filterResultText").textContent =
            `Products in category: ${category}`;

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

/* =========================================
   CLEAR FILTER
========================================= */

function clearFilter() {

    getElement("minPrice").value = "";

    getElement("filterCategory").value = "";

    getElement("filterResultText").textContent =
        "Your filtered products will appear here";

    showEmptyRow(
        filterTableBody,
        "Apply a filter to see results",
        6
    );
}

/* =========================================
   TOP STOCK REPORT
========================================= */

async function loadTopStockReport() {

    const limit = getElement("topStockLimit").value;

    if (
        !Number.isInteger(Number(limit)) ||
        Number(limit) < 1 ||
        Number(limit) > 100
    ) {
        showMessage(
            "Enter a number between 1 and 100.",
            "warning"
        );

        return;
    }

    try {

        const params = new URLSearchParams({
            limit: limit
        });

        const response = await fetch(
            `${API_URL}/reports/top-stock?${params.toString()}`
        );

        const products = await handleResponse(response);

        displayTopStockReport(products);

        getElement("reportResultText").textContent =
            `Showing the top ${limit} products by stock quantity`;

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

function displayTopStockReport(products) {

    if (!Array.isArray(products) || products.length === 0) {
        showEmptyRow(
            reportTableBody,
            "No products found for this report.",
            6
        );

        return;
    }

    reportTableBody.innerHTML = products.map((product, index) => `
        <tr>
            <td><strong>${index + 1}</strong></td>

            <td>${escapeHTML(product.productName)}</td>

            <td>${escapeHTML(product.category)}</td>

            <td>₹${formatPrice(product.price)}</td>

            <td><strong>${Number(product.quantity)}</strong></td>

            <td>${getStatus(product.quantity)}</td>
        </tr>
    `).join("");
}

/* =========================================
   INITIALIZE APPLICATION
========================================= */

function initializeApp() {

    console.log("Product Management System JavaScript loaded.");

    productForm = getElement("productForm");

    productTableBody = getElement("productTableBody");

    filterTableBody = getElement("filterTableBody");

    reportTableBody = getElement("reportTableBody");

    const modalElement = getElement("deleteModal");

    if (modalElement && typeof bootstrap !== "undefined") {
        deleteModal = new bootstrap.Modal(modalElement);
    }

    if (!productForm || !productTableBody ||
        !filterTableBody || !reportTableBody || !deleteModal) {

        console.error(
            "Required HTML elements or Bootstrap modal are missing."
        );
    }

    if (productForm) {
        productForm.addEventListener("submit", saveProduct);
    }

    getElement("cancelEditBtn")?.addEventListener(
        "click",
        resetForm
    );

    getElement("confirmDeleteBtn")?.addEventListener(
        "click",
        confirmDelete
    );

    getElement("priceFilterBtn")?.addEventListener(
        "click",
        filterByPrice
    );

    getElement("categoryFilterBtn")?.addEventListener(
        "click",
        filterByCategory
    );

    getElement("topStockBtn")?.addEventListener(
        "click",
        loadTopStockReport
    );

    getElement("clearFilterBtn")?.addEventListener(
        "click",
        clearFilter
    );

    getElement("refreshBtn")?.addEventListener(
        "click",
        loadProducts
    );

    document.querySelectorAll(".menu-link").forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            showSection(link.dataset.section);
        });
    });

    // Load existing products from the database
    loadProducts();
}

/* =========================================
   START APPLICATION AFTER HTML LOADS
========================================= */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeApp
    );

} else {

    initializeApp();
}
