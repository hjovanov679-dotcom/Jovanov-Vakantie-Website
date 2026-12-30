//code for the seasons
const yearSelect = document.getElementById("year-select");
const seasonSelect = document.getElementById("season-select");
const activitySearch = document.getElementById("activity-search");
const locationSearch = document.getElementById("location-search");
const allPhotosButton = document.getElementById("all-photos-link");
let latestActivityRequest = 0;
const favoriteButton = document.getElementById("favorites-link");

const originalPhotoContainer = document.createElement('div');
originalPhotoContainer.id = 'original-photo-container';
document.body.appendChild(originalPhotoContainer);

yearSelect.addEventListener("change", function() {
    const selectedYear = yearSelect.value;
    const selectedSeason = seasonSelect.value;
    filterPhotosByDate(selectedYear, selectedSeason);
});

seasonSelect.addEventListener("change", function() {
    const selectedYear = yearSelect.value;
    const selectedSeason = seasonSelect.value;
    filterPhotosByDate(selectedYear, selectedSeason);
});

activitySearch.addEventListener("input", function() {
    const activity = activitySearch.value;
    filterPhotosByActivity(activity);
});

locationSearch.addEventListener("input", function() {
    const location = locationSearch.value;
    filterPhotosByLocation(location);
});

allPhotosButton.addEventListener("click", function() {
    showAllPhotos();
});
favoriteButton.addEventListener("click", function() {
    filterFavoritePhotos();
});

function filterPhotosByDate(selectedYear, selectedSeason) {
    const requestId = ++latestActivityRequest;
    const photoGalleryMoments = document.getElementById("photo-gallery-moments");
    photoGalleryMoments.innerHTML = "";
    const photoData = {
        'year': selectedYear,
        'season': selectedSeason
    }
    const response = fetch('./get-photo.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(photoData)
    });
    response.then(res => res.json())
            .then(data => {
                if (requestId != latestActivityRequest) {
                    return;
                }
                data.forEach(photo => {
                    const photoElement = document.createElement('div');
                    photoElement.className = 'photo-element';
                    const image = document.createElement('img');
                    const caption = document.createElement('p');
                    caption.textContent = photo.caption || '';
                    image.src = photo.signed_url_thumbnail;
                    photoElement.appendChild(image);
                    photoElement.appendChild(caption);
                    photoGalleryMoments.appendChild(photoElement);
                    showOriginalPhoto(photo, photoElement);
                })
            })
}

function filterPhotosByActivity(activity) {
    const requestId = ++latestActivityRequest;    
    const activitiesGallery = document.getElementById("activities-gallery");
    activitiesGallery.innerHTML = "";
    const activityData = {
        'activity': activity
    }
    const response = fetch('./get-photo.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(activityData)
    });
    response.then(response => response.json())
            .then(data => {
                if (requestId != latestActivityRequest) {
                    return;
                }
                data.forEach(photo => {
                    const photoElement = document.createElement('div');
                    photoElement.className = 'photo-element';
                    const image = document.createElement('img');
                    const caption = document.createElement('p');
                    caption.textContent = photo.caption || '';
                    image.src = photo.signed_url_thumbnail;
                    photoElement.appendChild(image);
                    photoElement.appendChild(caption);
                    activitiesGallery.appendChild(photoElement);
                    showOriginalPhoto(photo, photoElement);
                })
            })
}

function filterPhotosByLocation(location) {
    const requestId = ++latestActivityRequest;        
    const locationGallery = document.getElementById("locations-gallery");
    locationGallery.innerHTML = "";
    const locationData = {
        'location': location
    }
    const response = fetch('./get-photo.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(locationData)
    });
    response.then(response => response.json())
            .then(data => {
                if (requestId != latestActivityRequest) {
                    return;
                }
                data.forEach(photo => {
                    const photoElement = document.createElement('div');
                    photoElement.className = 'photo-element';
                    const image = document.createElement('img');
                    const caption = document.createElement('p');
                    caption.textContent = photo.caption || '';
                    image.src = photo.signed_url_thumbnail;
                    photoElement.appendChild(image);
                    photoElement.appendChild(caption);
                    locationGallery.appendChild(photoElement);
                    showOriginalPhoto(photo, photoElement);
                })
            })
};

function filterFavoritePhotos() {
    const requestId = ++latestActivityRequest;        
    const favoriteGallery = document.getElementById('favorites-gallery');
    favoriteGallery.innerHTML = "";
    const favoriteData = {
        'favorite': true
    }
    const response = fetch('./get-photo.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(favoriteData)
    });
    response.then(response => response.json())
            .then(data => {
                if (requestId != latestActivityRequest) {
                    return;
                }
                data.forEach(photo => {
                    const photoElement = document.createElement('div');
                    photoElement.className = 'photo-element';
                    const image = document.createElement('img');
                    const caption = document.createElement('p');
                    caption.textContent = photo.caption || '';
                    image.src = photo.signed_url_thumbnail;
                    photoElement.appendChild(image);
                    photoElement.appendChild(caption);
                    favoriteGallery.appendChild(photoElement);
                    showOriginalPhoto(photo, photoElement);
                })
            })
};
            
function showAllPhotos() {
    const allPhotosGallery = document.getElementById("all-photos-gallery");
    const requestId = ++latestActivityRequest;
    allPhotosGallery.innerHTML = '';
    const all = {
        'all': true
    };
    const response = fetch('./get-photo.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(all)
    });
    response.then(response => response.json())
            .then(data => {
                if (requestId != latestActivityRequest) {
                    return;
                }
                data.forEach(photo => {
                    const photoElement = document.createElement('div');
                    photoElement.className = 'photo-element';
                    const image = document.createElement('img');
                    const caption = document.createElement('p');
                    caption.textContent = photo.caption || '';
                    image.src = photo.signed_url_thumbnail;
                    photoElement.appendChild(image);
                    photoElement.appendChild(caption);
                    allPhotosGallery.appendChild(photoElement);
                    showOriginalPhoto(photo, photoElement);
                })
            })
};

function updateDailyPhotos() {
    const updateData = {
        'update': true
    };
    const response = fetch("./get-photo.php", {
        method: 'post',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
    });
    response.then(response => response.json())
        .then(data => {
            data.forEach(photo => {
                const photoElement = document.createElement('div');
                photoElement.className = 'photo-element';
                const image = document.createElement('img');
                const caption = document.createElement('p');
                caption.textContent = photo.caption || '';
                image.src = photo.signed_url_thumbnail;
                photoElement.appendChild(image);
                photoElement.appendChild(caption);
                const allPhotosGallery = document.getElementById("photo-gallery-recommended");
                allPhotosGallery.appendChild(photoElement);
                showOriginalPhoto(photo, photoElement);           
            })
        })
}

function showOriginalPhoto(photo, photoElement) {
    photoElement.addEventListener('click', () => {
        const originalUrl = photo.signed_url_original;
        originalPhotoContainer.style.display = 'grid';
        const originalImage = document.createElement('img');
        originalImage.src = originalUrl;
        originalImage.alt = photo.caption || '';
        originalPhotoContainer.appendChild(originalImage);
        const favoriteButton = document.createElement('button');
        favoriteButton.textContent = 'Favorite';
        favoriteButton.className = 'button-primary favorite-button';
        favoriteButton.addEventListener('click', () => {
            const response = fetch('./edit-photo.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    photo_id: photo.id,
                    action: 'favorite'
                })
            });
        });
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.className = 'button-primary delete-button';
        deleteButton.addEventListener('click', () => {
            originalPhotoContainer.style.display = 'none';
            originalPhotoContainer.innerHTML = '';
            const response = fetch('./edit-photo.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    photo_id: photo.id,
                    action: 'delete'
                })
            });
            result = response.json();
            if (result.success) {
                alert('Photo deleted successfully');
            } else {
                alert('Er is een fout opgetreden');
            };
        });
        const closeButton = document.createElement('button');
        closeButton.textContent = 'Close';
        closeButton.className = 'button-primary photo-close';
        closeButton.addEventListener('click', () => {
            originalPhotoContainer.style.display = 'none';
            originalPhotoContainer.innerHTML = '';
        });
        originalPhotoContainer.appendChild(closeButton);
        originalPhotoContainer.appendChild(deleteButton);
        originalPhotoContainer.appendChild(favoriteButton);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    updateDailyPhotos();
});
