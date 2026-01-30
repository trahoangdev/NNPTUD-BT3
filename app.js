// ============================================
// PRODUCT MANAGEMENT - JAVASCRIPT
// API: https://api.escuelajs.co/api/v1/products
// ============================================

const API_URL = 'https://api.escuelajs.co/api/v1/products';

let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let itemsPerPage = 10;
let currentSort = 'default';

// ============================================
// API FUNCTIONS
// ============================================

async function getAll() {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
    return await response.json();
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    await loadProducts();
    setupEventListeners();
});

async function loadProducts() {
    showLoading();
    try {
        allProducts = await getAll();
        filteredProducts = [...allProducts];
        hideLoading();
        showTable();
        renderProducts();
        renderPagination();
        updateStats();
    } catch (error) {
        hideLoading();
        showError(error.message);
    }
}

function setupEventListeners() {
    document.addEventListener('click', (e) => {
        const sortMenu = document.getElementById('sortMenu');
        const sortTrigger = document.getElementById('sortTrigger');
        if (!sortTrigger.contains(e.target) && !sortMenu.contains(e.target)) {
            sortMenu.classList.remove('active');
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeImageModal();
    });
}

// ============================================
// UI STATE FUNCTIONS
// ============================================

function showLoading() {
    document.getElementById('loadingState').style.display = 'flex';
    document.getElementById('errorState').style.display = 'none';
    document.getElementById('tableWrapper').style.display = 'none';
    document.getElementById('pagination').style.display = 'none';
}

function hideLoading() {
    document.getElementById('loadingState').style.display = 'none';
}

function showTable() {
    document.getElementById('tableWrapper').style.display = 'block';
    document.getElementById('pagination').style.display = 'flex';
}

function showError(message) {
    document.getElementById('errorState').style.display = 'flex';
    document.getElementById('errorMessage').textContent = message;
}

function updateStats() {
    const startIdx = (currentPage - 1) * itemsPerPage + 1;
    const endIdx = Math.min(currentPage * itemsPerPage, filteredProducts.length);

    document.getElementById('totalProducts').textContent = allProducts.length;
    document.getElementById('displayedProducts').textContent =
        filteredProducts.length === 0 ? '0' : `${startIdx}-${endIdx}`;
    document.getElementById('currentPageInfo').textContent =
        `${currentPage}/${Math.ceil(filteredProducts.length / itemsPerPage) || 1}`;
}

// ============================================
// RENDER FUNCTIONS
// ============================================

function renderProducts() {
    const tbody = document.getElementById('productTableBody');
    const emptyState = document.getElementById('emptyState');

    const startIdx = (currentPage - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    const productsToShow = filteredProducts.slice(startIdx, endIdx);

    if (productsToShow.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'flex';
        return;
    }

    emptyState.style.display = 'none';

    tbody.innerHTML = productsToShow.map(product => {
        const imagesHtml = renderProductImages(product);
        const categoryName = product.category?.name || 'N/A';
        const description = product.description || 'Không có mô tả';

        return `
            <tr>
                <td><span class="product-id">#${product.id}</span></td>
                <td>
                    <div class="product-images">${imagesHtml}</div>
                </td>
                <td><div class="product-title">${escapeHtml(product.title)}</div></td>
                <td><div class="product-desc">${escapeHtml(description)}</div></td>
                <td><span class="product-price">$${product.price.toLocaleString()}</span></td>
                <td><span class="category-badge">${escapeHtml(categoryName)}</span></td>
            </tr>
        `;
    }).join('');
}

function renderProductImages(product) {
    let images = [];

    if (Array.isArray(product.images)) {
        images = product.images;
    } else if (typeof product.images === 'string') {
        try {
            images = JSON.parse(product.images);
        } catch (e) {
            images = [product.images];
        }
    }

    // Filter and clean image URLs
    const cleanImages = images
        .map(img => cleanImageUrl(img))
        .filter(url => url && isValidUrl(url))
        .slice(0, 3); // Limit to 3 images

    if (cleanImages.length === 0) {
        return `
            <div class="product-image-wrapper">
                <div class="image-placeholder">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        <circle cx="8.5" cy="8.5" r="1.5"></circle>
                        <polyline points="21 15 16 10 5 21"></polyline>
                    </svg>
                </div>
            </div>
        `;
    }

    return cleanImages.map((url, index) => `
        <div class="product-image-wrapper" onclick="openImageModal('${url}')">
            <img 
                src="${url}" 
                alt="Product image" 
                class="product-image"
                loading="lazy"
                onerror="handleImageError(this)"
            >
            ${index === 0 && images.length > 3 ? `<span class="image-count">+${images.length - 3}</span>` : ''}
        </div>
    `).join('');
}

function cleanImageUrl(url) {
    if (!url) return null;

    let cleanUrl = String(url)
        .replace(/^\[?"?/, '')
        .replace(/"?\]?$/, '')
        .replace(/\\"/g, '')
        .replace(/^\s+|\s+$/g, '');

    // Handle common invalid patterns
    if (cleanUrl.startsWith('[') || cleanUrl === 'null' || cleanUrl === 'undefined') {
        return null;
    }

    return cleanUrl;
}

function isValidUrl(url) {
    try {
        new URL(url);
        return url.startsWith('http://') || url.startsWith('https://');
    } catch {
        return false;
    }
}

function handleImageError(img) {
    const wrapper = img.parentElement;
    wrapper.innerHTML = `
        <div class="image-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
            </svg>
        </div>
    `;
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ============================================
// PAGINATION
// ============================================

function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    const pageNumbers = document.getElementById('pageNumbers');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages || totalPages === 0;

    let html = '';

    if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="page-number ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
        }
    } else {
        html += `<button class="page-number ${currentPage === 1 ? 'active' : ''}" onclick="goToPage(1)">1</button>`;

        if (currentPage > 3) {
            html += '<span class="page-ellipsis">...</span>';
        }

        let start = Math.max(2, currentPage - 1);
        let end = Math.min(totalPages - 1, currentPage + 1);

        if (currentPage <= 3) { start = 2; end = 4; }
        if (currentPage >= totalPages - 2) { start = totalPages - 3; end = totalPages - 1; }

        for (let i = start; i <= end; i++) {
            html += `<button class="page-number ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
        }

        if (currentPage < totalPages - 2) {
            html += '<span class="page-ellipsis">...</span>';
        }

        html += `<button class="page-number ${currentPage === totalPages ? 'active' : ''}" onclick="goToPage(${totalPages})">${totalPages}</button>`;
    }

    pageNumbers.innerHTML = html;
}

function goToPage(page) {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (page < 1 || page > totalPages) return;

    currentPage = page;
    renderProducts();
    renderPagination();
    updateStats();

    document.querySelector('.table-wrapper').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================
// EVENT HANDLERS
// ============================================

function handleSearch() {
    const input = document.getElementById('searchInput');
    const clearBtn = document.getElementById('clearSearch');
    const searchTerm = input.value.toLowerCase().trim();

    clearBtn.style.display = searchTerm ? 'flex' : 'none';

    if (searchTerm === '') {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(p =>
            p.title.toLowerCase().includes(searchTerm)
        );
    }

    applyCurrentSort();
    currentPage = 1;
    renderProducts();
    renderPagination();
    updateStats();
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    handleSearch();
}

function handleItemsPerPageChange() {
    itemsPerPage = parseInt(document.getElementById('itemsPerPage').value);
    currentPage = 1;
    renderProducts();
    renderPagination();
    updateStats();
}

function toggleSortMenu() {
    document.getElementById('sortMenu').classList.toggle('active');
}

function handleSort(sortType) {
    currentSort = sortType;

    // Update UI
    document.querySelectorAll('.sort-option').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.sort === sortType);
    });

    const labels = {
        'default': 'Sắp xếp',
        'price-asc': 'Giá ↑',
        'price-desc': 'Giá ↓',
        'name-asc': 'Tên A-Z',
        'name-desc': 'Tên Z-A'
    };
    document.getElementById('sortLabel').textContent = labels[sortType] || 'Sắp xếp';

    applyCurrentSort();
    document.getElementById('sortMenu').classList.remove('active');

    currentPage = 1;
    renderProducts();
    renderPagination();
    updateStats();
}

function applyCurrentSort() {
    if (currentSort === 'default') {
        // Reset to original order
        const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
        if (searchTerm === '') {
            filteredProducts = [...allProducts];
        } else {
            filteredProducts = allProducts.filter(p =>
                p.title.toLowerCase().includes(searchTerm)
            );
        }
        return;
    }

    filteredProducts.sort((a, b) => {
        switch (currentSort) {
            case 'price-asc':
                return a.price - b.price;
            case 'price-desc':
                return b.price - a.price;
            case 'name-asc':
                return a.title.localeCompare(b.title);
            case 'name-desc':
                return b.title.localeCompare(a.title);
            default:
                return 0;
        }
    });
}

// ============================================
// IMAGE MODAL
// ============================================

function openImageModal(imageUrl) {
    const modal = document.getElementById('imageModal');
    const modalImage = document.getElementById('modalImage');
    modalImage.src = imageUrl;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeImageModal() {
    const modal = document.getElementById('imageModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}
