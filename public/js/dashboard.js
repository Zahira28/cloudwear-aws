
const $ = (id) =>
    document.getElementById(id);

const dialog = $("productDialog");
const form = $("productForm");

let currentPage = 1;
let totalPages = 1;

const pageLimit = 12;

let products = [];
let searchTimer;

let previewUrl = null;
let listRequestId = 0;

const imageUrls = new Set();

function formatCurrency(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(value));
}

function showMessage(message, success = false) {
    const element = $("dashboardMessage");

    element.textContent = message;

    element.classList.toggle(
        "success",
        success
    );
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function releaseImages() {
    for (const url of imageUrls) {
        URL.revokeObjectURL(url);
    }

    imageUrls.clear();
}

function clearPreview() {
    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
    }

    $("imagePreview").removeAttribute("src");
    $("imagePreview").hidden = true;
}

// Load authenticated user's profile

async function loadProfile() {
    const result = await apiRequest(
        "/auth/me"
    );

    $("username").textContent =
        result.data.username;
}

// Check application readiness

async function checkSystemStatus() {
    const element = $("systemStatus");

    try {
        const response = await fetch(
            "/ready",
            { cache: "no-store" }
        );

        if (!response.ok) {
            throw new Error("Unavailable");
        }

        element.textContent = "System online";
        element.className =
            "system-status online";

    } catch {
        element.textContent =
            "Database unavailable";

        element.className =
            "system-status offline";
    }
}

// Load dashboard statistics

async function loadStatistics() {
    const result = await apiRequest(
        "/dashboard"
    );

    const data = result.data;

    $("totalProducts").textContent =
        data.total_products;

    $("totalStock").textContent =
        data.total_stock;

    $("inventoryValue").textContent =
        formatCurrency(
            data.total_inventory_value
        );

    $("lowStock").textContent =
        data.low_stock_products;
}

// Load inventory

async function loadProducts() {
    const requestId = ++listRequestId;

    const params = new URLSearchParams({
        page: currentPage,
        limit: pageLimit
    });

    const search =
        $("searchInput").value.trim();

    const size = $("sizeFilter").value;

    const lowStock = $("stockFilter").value;

    if (search) {
        params.set("search", search);
    }

    if (size) {
        params.set("size", size);
    }

    if (lowStock) {
        params.set("lowStock", lowStock);
    }

    const result = await apiRequest(
        `/clothes?${params.toString()}`
    );

    // Ignore outdated search responses.
    if (requestId !== listRequestId) {
        return;
    }

    products = result.data;

    totalPages = Math.max(
        result.pagination.totalPages,
        1
    );

    if (currentPage > totalPages) {
        currentPage = totalPages;
        return loadProducts();
    }

    $("productCount").textContent =
        `${result.pagination.total} products`;

    $("pageInfo").textContent =
        `Page ${currentPage} of ${totalPages}`;

    $("prevPage").disabled =
        currentPage <= 1;

    $("nextPage").disabled =
        currentPage >= totalPages;

    renderProducts();
}

// Render product images securely

async function renderProductImage(
    container,
    productId
) {
    try {
        const url = await getProtectedImage(
            productId
        );

        if (!container.isConnected) {
            URL.revokeObjectURL(url);
            return;
        }

        imageUrls.add(url);

        const image = document.createElement(
            "img"
        );

        image.src = url;
        image.alt = "Product image";
        image.loading = "lazy";

        image.addEventListener("error", () => {
            container.textContent =
                "Image unavailable";

            URL.revokeObjectURL(url);
            imageUrls.delete(url);
        });

        container.replaceChildren(image);

    } catch {
        container.textContent =
            "Image unavailable";
    }
}

// Render product cards

function renderProducts() {
    const grid = $("productGrid");

    releaseImages();

    grid.replaceChildren();

    if (!products.length) {
        grid.appendChild(
            createElement(
                "div",
                "empty-state",
                "No products found. Add a new product to get started."
            )
        );

        return;
    }

    for (const product of products) {
        const card = createElement(
            "article",
            "product-card"
        );

        const imageContainer = createElement(
            "div",
            "product-image",
            "No image"
        );

        const details = createElement(
            "div",
            "product-details"
        );

        const title = createElement(
            "h3",
            "",
            product.name
        );

        const metadata = [
            product.brand,
            product.material,
            product.size
                ? `Size ${product.size}`
                : null
        ].filter(Boolean).join(" · ");

        const description = createElement(
            "p",
            "",
            metadata || "No details"
        );

        const price = createElement(
            "strong",
            "product-price",
            formatCurrency(product.price)
        );

        const stock = Number(product.stock);

        let stockClass = "stock-label";

        let stockText = `${stock} in stock`;

        if (stock === 0) {
            stockClass += " out";
            stockText = "Out of stock";

        } else if (stock <= 5) {
            stockClass += " low";
            stockText = `${stock} left`;
        }

        const stockLabel = createElement(
            "span",
            stockClass,
            stockText
        );

        const actions = createElement(
            "div",
            "card-actions"
        );

        const editButton = createElement(
            "button",
            "btn btn-outline",
            "Edit"
        );

        editButton.addEventListener(
            "click",
            () => openEditDialog(product)
        );

        const deleteButton = createElement(
            "button",
            "btn btn-danger",
            "Delete"
        );

        deleteButton.addEventListener(
            "click",
            () => deleteProduct(product)
        );

        actions.append(
            editButton,
            deleteButton
        );

        details.append(
            title,
            description,
            price,
            stockLabel,
            actions
        );

        card.append(
            imageContainer,
            details
        );

        grid.appendChild(card);

        if (product.image_key) {
            renderProductImage(
                imageContainer,
                product.id
            );
        }
    }
}

// Refresh dashboard

async function refreshDashboard() {
    try {
        showMessage("");

        await Promise.all([
            loadStatistics(),
            loadProducts(),
            checkSystemStatus()
        ]);

    } catch (error) {
        showMessage(error.message);
    }
}

// Add product dialog

function openAddDialog() {
    form.reset();

    clearPreview();

    $("productId").value = "";

    $("dialogTitle").textContent =
        "Add product";

    $("productMessage").textContent = "";

    $("removeImageBtn").hidden = true;

    dialog.showModal();
}

// Edit product dialog

async function openEditDialog(product) {
    form.reset();

    clearPreview();

    $("productId").value = product.id;
    $("name").value = product.name;
    $("brand").value = product.brand || "";
    $("material").value =
        product.material || "";
    $("size").value = product.size || "";
    $("price").value = product.price;
    $("stock").value = product.stock;

    $("dialogTitle").textContent =
        "Edit product";

    $("productMessage").textContent = "";

    $("removeImageBtn").hidden =
        !product.image_key;

    dialog.showModal();

    if (product.image_key) {
        try {
            const url =
                await getProtectedImage(
                    product.id
                );

            if (
                !dialog.open ||
                $("productId").value !==
                    String(product.id) ||
                $("image").files.length
            ) {
                URL.revokeObjectURL(url);
                return;
            }

            clearPreview();

            previewUrl = url;

            $("imagePreview").src =
                previewUrl;

            $("imagePreview").hidden =
                false;

        } catch {
            $("productMessage").textContent =
                "Existing image is unavailable";
        }
    }
}

// Image preview

$("image").addEventListener(
    "change",
    () => {
        const file = $("image").files[0];

        if (!file) {
            return;
        }

        $("productMessage").textContent = "";

        if (
            file.size > 5 * 1024 * 1024
        ) {
            $("image").value = "";

            $("productMessage").textContent =
                "Maximum image size is 5 MB";

            return;
        }

        if (
            ![
                "image/jpeg",
                "image/png",
                "image/webp"
            ].includes(file.type)
        ) {
            $("image").value = "";

            $("productMessage").textContent =
                "Unsupported image format";

            return;
        }

        clearPreview();

        previewUrl =
            URL.createObjectURL(file);

        $("imagePreview").src =
            previewUrl;

        $("imagePreview").hidden = false;
    }
);

// Create or update product

form.addEventListener(
    "submit",
    async (event) => {
        event.preventDefault();

        const button = $("saveProductBtn");

        button.disabled = true;

        button.textContent = "Saving...";

        $("productMessage").textContent = "";

        let id = $("productId").value;

        const editing = Boolean(id);

        const payload = {
            name: $("name").value.trim(),
            brand: $("brand").value.trim(),
            material:
                $("material").value.trim(),
            size: $("size").value.trim(),
            price: Number($("price").value),
            stock: Number($("stock").value)
        };

        try {
            const result = await apiRequest(
                editing
                    ? `/clothes/${id}`
                    : "/clothes",
                {
                    method: editing
                        ? "PUT"
                        : "POST",
                    body: JSON.stringify(
                        payload
                    )
                }
            );

            id = result.data.id;

            // Preserve ID if image upload fails.
            $("productId").value = id;

            const file = $("image").files[0];

            if (file) {
                const imageData =
                    new FormData();

                imageData.append(
                    "image",
                    file
                );

                try {
                    await apiRequest(
                        `/clothes/${id}/image`,
                        {
                            method: "POST",
                            body: imageData
                        }
                    );

                } catch (error) {
                    $("dialogTitle").textContent =
                        "Edit product";

                    await refreshDashboard();

                    $("productMessage").textContent =
                        "Product saved, but image upload failed: " +
                        error.message;

                    return;
                }
            }

            dialog.close();

            await refreshDashboard();

            showMessage(
                "Product saved successfully",
                true
            );

        } catch (error) {
            $("productMessage").textContent =
                error.message;

        } finally {
            button.disabled = false;

            button.textContent =
                "Save product";
        }
    }
);

// Delete product

async function deleteProduct(product) {
    const confirmed = window.confirm(
        `Delete "${product.name}"?`
    );

    if (!confirmed) {
        return;
    }

    try {
        await apiRequest(
            `/clothes/${product.id}`,
            {
                method: "DELETE"
            }
        );

        await refreshDashboard();

        showMessage(
            "Product deleted successfully",
            true
        );

    } catch (error) {
        showMessage(error.message);
    }
}

// Remove existing image

$("removeImageBtn").addEventListener(
    "click",
    async () => {
        const id = $("productId").value;

        if (!id) {
            return;
        }

        if (
            !window.confirm(
                "Remove the existing image?"
            )
        ) {
            return;
        }

        try {
            await apiRequest(
                `/clothes/${id}/image`,
                {
                    method: "DELETE"
                }
            );

            $("image").value = "";

            clearPreview();

            $("removeImageBtn").hidden =
                true;

            await refreshDashboard();

        } catch (error) {
            $("productMessage").textContent =
                error.message;
        }
    }
);

// Search and filters

async function applyFilters() {
    currentPage = 1;

    try {
        await loadProducts();
    } catch (error) {
        showMessage(error.message);
    }
}

$("searchInput").addEventListener(
    "input",
    () => {
        clearTimeout(searchTimer);

        searchTimer = setTimeout(
            applyFilters,
            350
        );
    }
);

$("sizeFilter").addEventListener(
    "change",
    applyFilters
);

$("stockFilter").addEventListener(
    "change",
    applyFilters
);

// Pagination

$("prevPage").addEventListener(
    "click",
    async () => {
        if (currentPage > 1) {
            currentPage--;

            try {
                await loadProducts();
            } catch (error) {
                showMessage(error.message);
            }
        }
    }
);

$("nextPage").addEventListener(
    "click",
    async () => {
        if (currentPage < totalPages) {
            currentPage++;

            try {
                await loadProducts();
            } catch (error) {
                showMessage(error.message);
            }
        }
    }
);

// Buttons

$("addProductBtn").addEventListener(
    "click",
    openAddDialog
);

$("refreshBtn").addEventListener(
    "click",
    refreshDashboard
);

$("logoutBtn").addEventListener(
    "click",
    logout
);

$("closeDialog").addEventListener(
    "click",
    () => dialog.close()
);

$("cancelDialog").addEventListener(
    "click",
    () => dialog.close()
);

dialog.addEventListener(
    "close",
    clearPreview
);

window.addEventListener(
    "pagehide",
    () => {
        releaseImages();
        clearPreview();
    }
);

// Initial dashboard load

async function initialize() {
    if (!getToken()) {
        logout();
        return;
    }

    try {
        await loadProfile();

        await refreshDashboard();

    } catch (error) {
        showMessage(error.message);
    }
}

initialize();
