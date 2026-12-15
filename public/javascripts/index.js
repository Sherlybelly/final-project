const searchForm = document.getElementById('show-search-form');
const searchInput = document.getElementById('show-search-input');
const resultsContainer = document.getElementById('show-results');
const searchStatus = document.getElementById('search-status');

// Listen for a search
searchForm.addEventListener('submit', async function (event) {

    event.preventDefault();

    const query = searchInput.value.trim();

    if (!query) {
        searchStatus.textContent = 'Please enter a TV show name.';
        return;
    }

    searchStatus.textContent = 'Searching for shows...';
    resultsContainer.innerHTML = '';

    try {

        // Ask our Express backend to search TMDB
        const response = await fetch(
            `/shows?query=${encodeURIComponent(query)}`
        );

        const shows = await response.json();

        if (!response.ok) {
            throw new Error(shows.error || 'Search failed.');
        }

        if (shows.length === 0) {
            searchStatus.textContent = 'No shows found. Try another search.';
            return;
        }

        searchStatus.textContent = `Found ${shows.length} shows.`;

        // Display each TV show
        shows.forEach(function (show) {

            const card = document.createElement('a');
            card.classList.add('show-card');
            card.href = `/show/${show.id}`;

            const poster = document.createElement('img');

            if (show.poster) {
                poster.src = show.poster;
            } else {
                poster.alt = 'No poster available';
            }

            poster.alt = show.title + ' poster';

            const title = document.createElement('h3');
            title.textContent = show.title;

            const description = document.createElement('p');
            description.textContent =
                show.description || 'No description available.';

            const year = document.createElement('p');
            year.textContent = show.releaseDate
                ? show.releaseDate.substring(0, 4)
                : 'Release date unavailable';

            card.appendChild(poster);
            card.appendChild(title);
            card.appendChild(year);
            card.appendChild(description);

            resultsContainer.appendChild(card);

        });

    } catch (error) {
        console.error(error);
        searchStatus.textContent = 'Something went wrong. Please try again.';
    }

});