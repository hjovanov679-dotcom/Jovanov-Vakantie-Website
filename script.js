function showPage(pageId) {
    const pages = document.querySelectorAll("section");
    pages.forEach(page => {
        page.style.display = "none";
    });
    document.getElementById(pageId).style.display = "block";
}
showPage("home");

const newPhotoButton = document.getElementById("new-photo-button");
const photoCaptionSpan = document.getElementById("new-photo-caption");
const photoLocationSpan = document.getElementById("new-photo-location");
const newPhotoAcitivty = document.getElementById("new-photo-activity");
const newPhotoDate = document.getElementById("new-photo-date");

newPhotoButton.addEventListener("click", async function() {
    const caption = photoCaptionSpan.value
    const location = photoLocationSpan.value
    const activity = newPhotoAcitivty.value
    const date = newPhotoDate.value
    
    if (!caption || !location || !activity || !date) {
        alert("Vul alle velden in voordat je een nieuwe foto toevoegt.")
        return;
    }
    else {
        const photoData = {
            caption: caption,
            location: location,
            activity: activity,
            date: date
        };
        const response = await fetch("/api/add-photo.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(photoData)
        });
    }
});