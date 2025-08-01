// Unsplash API
const apiKey = '2yu18CK_h5tnje470ULfnDR1FpWjsz__eNzXswLogT0';
const apiUrl = 'https://api.unsplash.com/search/photos?per_page=30&query=';

// DOM Elements
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const resultsContainer = document.getElementById('results');
const orientationSelect = document.getElementById('orientation');
const colorSelect = document.getElementById('color');
const loadMoreBtn = document.getElementById('load-more-btn');

let currentPage = 1;
let currentQuery = '';

// Event Listeners
searchBtn.addEventListener('click', () => {
    currentPage = 1;
    currentQuery = searchInput.value.trim();
    if (currentQuery) {
        fetchImages(currentQuery);
    } else {
        alert('Please enter a search term');
    }
});

loadMoreBtn.addEventListener('click', () => {
    if (currentQuery) {
        currentPage++;
        fetchImages(currentQuery, currentPage);
    }
});

searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        currentPage = 1;
        currentQuery = searchInput.value.trim();
        if (currentQuery) {
            fetchImages(currentQuery);
        } else {
            alert('Please enter a search term');
        }
    }
});

// Fetch images from Unsplash API
async function fetchImages(query, page = 1) {
    try {
        let url = `${apiUrl}${query}&page=${page}&client_id=${apiKey}`;
        
        // Add orientation filter if selected
        const orientation = orientationSelect.value;
        if (orientation) {
            url += `&orientation=${orientation}`;
        }
        
        // Add color filter if selected
        const color = colorSelect.value;
        if (color) {
            url += `&color=${color}`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (page === 1) {
            resultsContainer.innerHTML = '';
        }
        
        if (data.results.length === 0) {
            resultsContainer.innerHTML = '<p>No images found. Try a different search term.</p>';
            return;
        }
        
        displayImages(data.results);
        
        // Show load more button if there are more results
        if (data.total_pages > page) {
            loadMoreBtn.style.display = 'block';
        } else {
            loadMoreBtn.style.display = 'none';
        }
    } catch (error) {
        console.error('Error fetching images:', error);
        resultsContainer.innerHTML = '<p>Error fetching images. Please try again later.</p>';
    }
}

// Display images in the results container
function displayImages(images) {
    images.forEach(image => {
        const imageCard = document.createElement('div');
        imageCard.classList.add('image-card');
        
        const img = document.createElement('img');
        img.src = image.urls.regular;
        img.alt = image.alt_description || 'Unsplash image';
        
        const downloadBtn = document.createElement('button');
        downloadBtn.classList.add('download-btn');
        downloadBtn.innerHTML = '<i class="fas fa-download"></i>';
        downloadBtn.title = 'Download image';
        downloadBtn.addEventListener('click', () => downloadImage(image));
        
        const imageInfo = document.createElement('div');
        imageInfo.classList.add('image-info');
        
        const photographer = document.createElement('p');
        photographer.textContent = `Photo by ${image.user.name}`;
        
        imageInfo.appendChild(photographer);
        imageCard.appendChild(img);
        imageCard.appendChild(downloadBtn);
        imageCard.appendChild(imageInfo);
        
        resultsContainer.appendChild(imageCard);
    });
}

// Download image function
function downloadImage(image) {
    fetch(image.urls.full)
        .then(response => response.blob())
        .then(blob => {
            const blobUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = `unsplash-${image.id}.jpg`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(blobUrl);
            document.body.removeChild(a);
        })
        .catch(error => {
            console.error('Error downloading image:', error);
            alert('Error downloading image. Please try again.');
        });
}

// Initialize with some default images
window.addEventListener('DOMContentLoaded', () => {
    fetchImages('nature');
});