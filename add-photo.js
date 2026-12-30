//web functionality for pages and mobile styling
function showPage(pageId) {
    const pages = document.querySelectorAll("section");
    pages.forEach(page => {
        page.style.display = "none";
        const menu = page.querySelector('.mobile-menu');
        const menuButton = page.querySelector('.mobile-menu-button');
        if (menu) menu.hidden = true;
        if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
    });
    document.getElementById(pageId).style.display = "block";
}
showPage("home");

const mobileLayout = window.matchMedia('(max-width: 767px)');
const pages = document.querySelectorAll("section");

if (mobileLayout.matches) {
  enableMobileLayout();
}

// Zorg dat het menu ook werkt na draaien van een telefoon of aanpassen van de vensterbreedte.
mobileLayout.addEventListener('change', event => {
  if (event.matches) {
    enableMobileLayout();
  } else {
    pages.forEach(page => {
      const menu = page.querySelector('.mobile-menu');
      const menuButton = page.querySelector('.mobile-menu-button');
      if (menu) menu.hidden = true;
      if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
    });
  }
});

function enableMobileLayout() {
  // Desktopnavigatie blijft bestaan; CSS bepaalt welke links zichtbaar zijn.
  pages.forEach(page => {
    if (page.querySelector('.mobile-menu-button')) return;

    const newMenu = document.createElement('button');
    newMenu.type = 'button';
    newMenu.className = 'mobile-menu-button';
    newMenu.id = 'newMenuButton-' + page.id;
    newMenu.setAttribute('aria-label', 'Menu');
    newMenu.setAttribute('aria-expanded', 'false');
    newMenu.setAttribute('aria-controls', 'mobile-menu-' + page.id);

    const menuIcon = document.createElement('img');
    menuIcon.src = 'hamburger-menu.svg';
    menuIcon.alt = '';
    newMenu.appendChild(menuIcon);
    page.appendChild(newMenu);

    const menuContent = document.createElement('nav');
    menuContent.className = 'mobile-menu';
    menuContent.id = 'mobile-menu-' + page.id;
    menuContent.setAttribute('aria-label', 'Mobiele navigatie');
    menuContent.hidden = true;
    page.appendChild(menuContent);

    function showMenu(open = menuContent.hidden) {
      menuContent.hidden = !open;
      newMenu.setAttribute('aria-expanded', String(open));
    }

    newMenu.onclick = () => showMenu();

    const listelement1 = document.createElement('button');
    listelement1.textContent = 'Home';
    menuContent.appendChild(listelement1);

    const listelement2 = document.createElement('button');
    listelement2.textContent = "Alle foto's";
    menuContent.appendChild(listelement2);

    const listelement3 = document.createElement('button');
    listelement3.textContent = 'Momenten';
    menuContent.appendChild(listelement3);

    const listelement4 = document.createElement('button');
    listelement4.textContent = 'Activiteiten';
    menuContent.appendChild(listelement4);

    const listelement5 = document.createElement('button');
    listelement5.textContent = 'Locaties';
    menuContent.appendChild(listelement5);

    const listelement6 = document.createElement('button');
    listelement6.textContent = 'Favorieten';
    menuContent.appendChild(listelement6);

    const listelement7 = document.createElement('button');
    listelement7.textContent = '+ Nieuw';
    listelement7.className = 'mobile-menu-new';
    menuContent.appendChild(listelement7);

    const menuButtons = [listelement1, listelement2, listelement3, listelement4, listelement5, listelement6, listelement7];
    const pageIds = ['home', 'all-photos', 'moments', 'activities', 'locaties', 'favorieten', 'newphoto'];

    menuButtons.forEach((button, index) => {
      button.type = 'button';

      if (page.id === pageIds[index]) {
        button.setAttribute('aria-current', 'page');
      }
    });

    listelement1.onclick = () => {
      showPage('home');
      showMenu(false);
    };

    listelement2.onclick = () => {
      showPage('all-photos');
      showMenu(false);
      showAllPhotos();
    };

    listelement3.onclick = () => {
      showPage('moments');
      showMenu(false);
    };

    listelement4.onclick = () => {
      showPage('activities');
      showMenu(false);
    };

    listelement5.onclick = () => {
      showPage('locaties');
      showMenu(false);
    };

    listelement6.onclick = () => {
      showPage('favorieten');
      showMenu(false);
      filterFavoritePhotos();
    };

    listelement7.onclick = () => {
      showPage('newphoto');
      showMenu(false);
    };

    // Sluit het menu ook bij een tik buiten het menu of bij Escape.
    page.addEventListener('click', event => {
      if (!menuContent.hidden && !menuContent.contains(event.target) && !newMenu.contains(event.target)) {
        showMenu(false);
      }
    });

    page.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menuContent.hidden) {
        showMenu(false);
        newMenu.focus();
      }
    });
  });
}

const newPhotoButton = document.getElementById("add-photo-button");
const photoCaptionSpan = document.getElementById("new-photo-caption");
const photoLocationSpan = document.getElementById("new-photo-location");
const newPhotoActivity = document.getElementById("new-photo-activity");
const newPhotoDate = document.getElementById("new-photo-date");

newPhotoButton.addEventListener("click", async function() {
    const caption = photoCaptionSpan.value
    const location = photoLocationSpan.value
    const activity = newPhotoActivity.value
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
            return;
        }

        alert("Foto succesvol toegevoegd!");
        photoCaptionSpan.value = "";
        photoLocationSpan.value = "";
        newPhotoActivity.value = "";
        newPhotoDate.value = "";
        document.getElementById("new-photo-file").value = "";
    }
});


