function showPage(pageId) {
    const pages = document.querySelectorAll("section");
    const updateMessage = document.getElementById('update-message');
    pages.forEach(page => {
        page.style.display = "none";
    });
    document.getElementById(pageId).style.display = "block";
}
showPage("home");

const newPhotoButton = document.getElementById("add-photo-button");
const photoCaptionSpan = document.getElementById("new-photo-caption");
const photoLocationSpan = document.getElementById("new-photo-location");
const newPhotoActitivty = document.getElementById("new-photo-activity");
const newPhotoDate = document.getElementById("new-photo-date");

newPhotoButton.addEventListener("click", async function() {
    const caption = photoCaptionSpan.value
    const location = photoLocationSpan.value
    const activity = newPhotoActitivty.value
    const date = newPhotoDate.value
    const file = document.getElementById("new-photo-file").files[0];
    
    if (!caption || !location || !activity || !date || !file) {
        alert("Vul alle velden in voordat je een nieuwe foto toevoegt.")
        return;
    }
    else {
        const formData = new FormData();
        formData.append("caption", caption);
        formData.append("location", location);
        formData.append("activity", activity);
        formData.append("date", date);
        formData.append("file", file);
        const response = await fetch("./add-photo.php", {
            method: "POST",
            body: formData
        });

        const result = await response.json();
        if (result.error) {
            alert("Er is een fout opgetreden bij het toevoegen van de foto: " + result.error);
            updateMessage.textContent = 'Er is een fout opgetreden.';
            return;
        }

        alert("Foto succesvol toegevoegd!");
        photoCaptionSpan.value = "";
        photoLocationSpan.value = "";
        newPhotoActitivty.value = "";
        newPhotoDate.value = "";
    }
});
