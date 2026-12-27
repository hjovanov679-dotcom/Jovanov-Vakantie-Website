//code for the seasons
const yearSelect = document.getElementById("year-select");
const seasonSelect = document.getElementById("season-select");
const activitySearch = document.getElementById("activity-search");
const locationSearch = document.getElementById("location-search");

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

function filterPhotosByDate(selectedYear, selectedSeason) {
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
                data.forEach(photo => {
                    const photoElement = document.createElement('div');
                    photoElement.className = 'photo-element';
                    const image = document.createElement('img');
                    const caption = document.createElement('p');
                    caption.textContent = photo.caption || '';
                    image.src = photo.signed_url_thumbnail;
                    const favoriteButton = document.createElement('button');
                    favoriteButton.textContent = 'Favorite';
                    photoElement.appendChild(image);
                    photoElement.appendChild(caption);
                    photoElement.appendChild(favoriteButton);
                    photoGalleryMoments.appendChild(photoElement);
                })
            })
}

function filterPhotosByActivity(activity) {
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
                data.forEach(photo => {
                    const photoElement = document.createElement('div');
                    photoElement.className = 'photo-element';
                    const image = document.createElement('img');
                    const caption = document.createElement('p');
                    const favoriteButton = document.createElement('button');
                    favoriteButton.textContent = 'Favorite';
                    caption.textContent = photo.caption || '';
                    image.src = photo.signed_url_thumbnail;
                    photoElement.appendChild(image);
                    photoElement.appendChild(caption);
                    photoElement.appendChild(favoriteButton);
                    activitiesGallery.appendChild(photoElement);
                })
            })
}

function filterPhotosByLocation(location) {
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
                data.forEach(photo => {
                    const photoElement = document.createElement('div');
                    photoElement.className = 'photo-element';
                    const image = document.createElement('img');
                    const caption = document.createElement('p');
                    const favoriteButton = document.createElement('button');
                    favoriteButton.textContent = 'Favorite';
                    caption.textContent = photo.caption || '';
                    image.src = photo.signed_url_thumbnail;
                    photoElement.appendChild(image);
                    photoElement.appendChild(caption);
                    photoElement.appendChild(favoriteButton);
                    locationGallery.appendChild(photoElement);
                })
            })
}

    
