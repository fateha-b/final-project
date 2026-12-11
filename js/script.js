/*
We were told to consider reduced motion for accessibility. I used Orange’s accessibility guidelines to learn how to detect a visitor’s reduced-motion preference with JavaScript, and the Lightbox2 documentation to adjust its animation settings. I used these references to disable Lightbox’s fade and resize animations when reduced motion is preferred.

Orange. User preference media queries. https://a11y-guidelines.orange.com/en/articles/user-preference-media-queries/#detecting-user-preferences-in-javascript

Lokesh Dhakar. Lightbox2. https://lokeshdhakar.com/projects/lightbox2/#options
*/
const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

if (mediaQuery.matches) {
    lightbox.option({
        fadeDuration: 0,
        imageFadeDuration: 0,
        resizeDuration: 0,
        positionFromTop: 10
    });
} else {
    lightbox.option({
        fadeDuration: 600,
        imageFadeDuration: 600,
        resizeDuration: 600,
        positionFromTop: 10
    });
}

/* 
I used this lab example to understand how to load saved favorites, check whether an item is already saved, add or remove it, and update the saved list and button. I adapted that pattern for saving helmets on my site. I also read Nicole Steadman’s article to understand how a favorites button works and the GeeksforGeeks tutorial to learn how localStorage keeps saved items after refreshing the page.

Implementation reference:
Web Development Course. Lab 4: Step 5—Favourites saved in the browser.
https://mamahmoudi.github.io/Web_Development_Course/Lab_4.html#step-5-favourites-saved-in-the-browser

Background references:
Steadman, N. How to create a favorites list using a button in JavaScript.
https://medium.com/@nsteadman/how-to-create-a-favorites-list-using-a-button-in-javascript-1238d1b1d0db

GeeksforGeeks. Build a site bookmark app with JavaScript by using local storage.
https://www.geeksforgeeks.org/javascript/build-a-site-bookmark-app-with-javascript-by-using-local-storage/
*/
const Key = "helmetFavorites";

function Load() {
    try {
        return JSON.parse(localStorage.getItem(Key)) || [];
    } catch {
        return [];
    }
}

function Save(List) {
    try {
        localStorage.setItem(Key, JSON.stringify(List));
    } catch {
        console.error("Could not save favorites to localStorage.");}
}

// Load the list before checking which helmets are saved.
let Favourites = Load();

/*
I put the same helmet cards on my Favorites page and used the hidden property to show only the ones in my favorites array. If none are saved, a message appears instead. I used MDN to learn how the hidden property works.

MDN Web Docs. HTMLElement: hidden property.
https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/hidden
*/
const FavoritesGallery = document.querySelector("#favorites-gallery");
const EmptyMessage = document.querySelector(".favorites-empty");

// Hides the empty message if the visitor has saved any helmets.
function UpdateEmptyMessage() {
    if (EmptyMessage) {
        if (Favourites.length === 0) {
            EmptyMessage.hidden = false;
        } else {
            EmptyMessage.hidden = true;
        }
    }
}

UpdateEmptyMessage();

document.querySelectorAll(".helmet-card").forEach((Card) => {
    const Title = Card.querySelector("h2").textContent.trim();
    const Button = Card.querySelector(".save-button");

// Referenced the heart-icon update from the lab to show Save or Saved and update the button's accessible state.
    function Render() {
        if (Favourites.includes(Title)) {
            Button.textContent = "Saved";
            Button.setAttribute("aria-pressed", "true");
            Button.setAttribute(
                "aria-label",
                "Remove " + Title + " from favorites"
            );
        } else {
            Button.textContent = "Save";
            Button.setAttribute("aria-pressed", "false");
            Button.setAttribute(
                "aria-label",
                "Save " + Title + " to favorites"
            );
        }
        // On Favorites, hides cards whose titles aren't in the saved list.
        if (FavoritesGallery) {
            const ImageLink = Card.querySelector("a[data-lightbox], a[href]");

            if (Favourites.includes(Title)) {
                Card.hidden = false;
                ImageLink.setAttribute("data-lightbox", "helmets");
            } else {
                Card.hidden = true;
                ImageLink.removeAttribute("data-lightbox");
            }
        }
    }

    // Adapted the click example to add or remove a helmet using its title.
    Button.addEventListener("click", () => {
    if (Favourites.includes(Title)) {
        Favourites = Favourites.filter((Item) => Item !== Title);
        console.log(Title + " was removed from favorites. Current favorites: " + Favourites.join(", "));
    } else {
        Favourites.push(Title);
        console.log(Title + " was added to favorites. Current favorites: " + Favourites.join(", "));
    }

    Save(Favourites);
    Render();
    UpdateEmptyMessage();
    });

    // When the page first loads, checks whether the helmet is saved and updates the card.
    Render();
});


/*
I adapted MDN's Fetch example to request the schedule, check whether the request succeeded, and convert the JSON response into JavaScript data.

I used OpenF1's documentation to request race sessions for 2027 and understand the start date, country, and circuit fields.

I used MDN's Date reference to understand how to turn the API's date text into JavaScript dates and compare them with the current time. For my site, the code checks each race and keeps the earliest future race.

MDN Web Docs. Using the Fetch API.
https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch

OpenF1. Sessions.
https://openf1.org/docs/#sessions

MDN Web Docs. Date.
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date
*/
async function CheckSchedule() {
    // Only request the schedule on the page with the next-race section.
    if (!document.querySelector("#race-name")) {
        return;
    }

    const url = "https://api.openf1.org/v1/sessions?year=2027&session_name=Race";

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Request failed: " + response.status);
        }

        const data = await response.json();
        const races = data;

        // Turn today's date into a JavaScript Date.
        const today = new Date();

        // Start without a selected race.
        let nextRace = null;

        // Check each race returned by OpenF1.
        races.forEach((race) => {
            const raceDate = new Date(race.date_start);

            // Only consider future races.
            if (raceDate > today) {
                if (nextRace === null) {
                    nextRace = race;
                } else if (raceDate < new Date(nextRace.date_start)) {
                    nextRace = race;
                }
            }
        });

        if (nextRace) {
            // Show the country and circuit names.
            document.querySelector("#race-name").textContent = nextRace.country_name + " • " + nextRace.circuit_short_name;

            /*
            I used MDN's toLocaleString() - using options section, reference to display the race's start date and time in the visitor's local time zone. 

            MDN Web Docs. Date.prototype.toLocaleString().
            https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleString
            */
            const raceStart = new Date(nextRace.date_start);

            document.querySelector("#race-start").textContent =
                raceStart.toLocaleString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit"
                });
            document.querySelector("#race-status").textContent = "2027 season";

            /*
            I referenced W3Schools' countdown example to use the race date returned by OpenF1.

            W3Schools. How TO - JavaScript Countdown Timer.
            https://www.w3schools.com/howto/howto_js_countdown.asp
            */
            const countDownDate = raceStart.getTime();

            function UpdateCountdown() {
                const now = new Date().getTime();
                let distance = countDownDate - now;

                // Stop at zero when the race's start time is reached.
                if (distance <= 0) {
                    distance = 0;
                    clearInterval(timer);

                    document.querySelector("#race-status").textContent =
                        "The scheduled race start time has been reached.";
                }

                const days = Math.floor(distance / (1000 * 60 * 60 * 24));
                const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((distance % (1000 * 60)) / 1000);

                document.querySelector("#countdown-days").textContent = days;
                document.querySelector("#countdown-hours").textContent = hours;
                document.querySelector("#countdown-minutes").textContent = minutes;
                document.querySelector("#countdown-seconds").textContent = seconds;
            }

            // Repeat every second and also show the countdown immediately.
            const timer = setInterval(UpdateCountdown, 1000);
            UpdateCountdown();
        } else {
            console.log("No upcoming races were found in this schedule.");
        }
    } catch (error) {
        console.error("Could not load the schedule:", error.message);
    }
}

CheckSchedule();

/*
I read SimplyJavaScript's random quote generator example to understand how clicking a button can select a random item. For my site, the list contains existing helmet cards instead of quotes. I used MDN's scrollIntoView() reference to bring the selected card into view.

SimplyJavaScript. Random Quote Generator.
https://www.simplyjavascript.com/projects/quote-generator/

MDN Web Docs. Element: scrollIntoView() method.
https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView
*/

const SurpriseButton = document.querySelector("#surprise-button");

if (SurpriseButton) {
    const HelmetCards = document.querySelectorAll(".helmet-card");

    function GetRandomHelmet() {
        const index = Math.floor(Math.random() * HelmetCards.length);
        return HelmetCards[index];
    }

    // Scroll to the selected helmet when the button is clicked.
    function ShowRandomHelmet() {
        if (HelmetCards.length > 0) {
            const SelectedCard = GetRandomHelmet();
            SelectedCard.querySelector("a").focus(); // Focus on the selected card for accessibility.

            SelectedCard.scrollIntoView({
                behavior: "instant",
                block: "start"
            });
        }
    }

    SurpriseButton.addEventListener("click", ShowRandomHelmet);
}