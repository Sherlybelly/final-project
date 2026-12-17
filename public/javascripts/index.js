const searchForm = document.getElementById('show-search-form');
const searchInput = document.getElementById('show-search-input');
const resultsContainer = document.getElementById('show-results');
const searchStatus = document.getElementById('search-status');
const resultsHeading = document.getElementById('results-heading');
const genreFilter = document.getElementById('genre-filter');
const sortFilter = document.getElementById('sort-filter');

// Keep filter & sort dropdowns showing the current selection
const params = new URLSearchParams(window.location.search);
if (genreFilter && params.get('genre')) {
    genreFilter.value = params.get('genre');
}
if (sortFilter && params.get('sort')) {
    sortFilter.value = params.get('sort');
}

function renderShows(shows) {
    resultsContainer.innerHTML = '';

    shows.slice(0,10).forEach(function (show) {
        const card = document.createElement('a');
        card.classList.add('show-card');
        card.href = `/show/${show.id}`;

        const poster = document.createElement('img');
        if (show.poster) {
            poster.src = show.poster;
        }
        poster.alt = show.title + ' poster';

        const title = document.createElement('h3');
        title.textContent = show.title;

        const year = document.createElement('p');
        year.textContent = show.releaseDate
            ? show.releaseDate.substring(0, 4)
            : 'Release date unavailable';


        card.appendChild(poster);
        card.appendChild(title);
        card.appendChild(year);


        resultsContainer.appendChild(card);
    });
}

async function loadShows(query) {
    const selectedGenre = params.get('genre') || '';
    const selectedSort = params.get('sort') || '';

    const sortLabels = {
        newest: 'Newest',
        oldest: 'Oldest',
        highest: 'Highest Rated',
        lowest: 'Lowest Rated'
    };

    searchStatus.textContent = query
        ? 'Searching for shows...'
        : 'Loading shows...';
    resultsContainer.innerHTML = '';

    try {
        let endpoint = '/shows';
        if (query) {
            endpoint = `/shows?query=${encodeURIComponent(query)}`;
        } else if (selectedGenre || selectedSort) {
            const q = new URLSearchParams();
            if (selectedGenre) q.set('genre', selectedGenre);
            if (selectedSort) q.set('sort', selectedSort);
            endpoint = `/shows?${q.toString()}`;
        }

        const response = await fetch(endpoint);
        const shows = await response.json();

        if (!response.ok) {
            throw new Error(shows.error || 'Could not load shows.');
        }

        if (shows.length === 0) {
            searchStatus.textContent = 'No shows found. Try another search.';
            return;
        }

        if (resultsHeading) {
            if (query) {
                resultsHeading.textContent = `Search Results for "${query}"`;
            } else {
                const tags = [];
                if (selectedGenre) tags.push(selectedGenre);
                if (selectedSort && sortLabels[selectedSort]) tags.push(sortLabels[selectedSort]);
                resultsHeading.textContent = tags.length
                    ? `Discover TV Shows — ${tags.join(' • ')}`
                    : 'Discover TV Shows';
            }
        }

        searchStatus.textContent = query ? `Found ${shows.length} shows.` : '';
        renderShows(shows);

    } catch (error) {
        console.error(error);
        searchStatus.textContent = 'Something went wrong. Please try again.';
    }
}

// Listen for search submit
searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const query = searchInput.value.trim();
    loadShows(query);
});

// Auto-load random TV shows when the homepage opens
loadShows('');
