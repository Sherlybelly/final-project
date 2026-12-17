# MEDP33100 - Final Project: Public Archive (Postboxd)

## Live Demo

(https://final-project-kgyo.onrender.com/)

## Project Overview

- Postboxd is a public TV show review archive inspired by Letterboxd and open letters. Visitors can browse random popular TV shows, search for shows, filter by genre, sort by newest/oldest/rating, and post anonymous reviews and star ratings stored in MongoDB.


## Endpoints

- GET / — Renders the homepage with community reviews from MongoDB, supporting genre filtering (?genre=) and sorting (?sort=newest|oldest|highest|lowest).
- GET /shows — Server-side TMDB proxy that returns random popular TV shows, search results (?query=), or filtered/sorted shows (?genre=&sort=).
- GET /genres — Fetches the official list of TV show genres from TMDB.
- GET /show/:id — Renders an individual TV show page with live TMDB details, community reviews from MongoDB, and the calculated average rating.
- GET /entries — Returns all saved reviews/suggestions from MongoDB as JSON (supports ?type= and ?showId=).
- GET /entries/:id — Returns one saved entry by MongoDB ObjectId.
- POST /entries — Validates and saves a new TV show review or suggestion to MongoDB.
- DELETE /entries/:id — Deletes a review from MongoDB (requires owner password via the x-admin-password header).


## Technologies Used

- List the technologies and tools used in the project:
    
- **Languages**: HTML, CSS, JavaScript
- **Backend & Database**: Node.js, Express, Handlebars (hbs), MongoDB Atlas, Mongoose, dotenv
- **APIs & Hosting**: TMDB (The Movie Database) API, Render
- **Fonts**: Google Fonts (Caveat)


## Credits

    - TV show metadata, genres, and posters provided by The Movie Database (TMDB) API.
    - Handwritten typography via Google Fonts (Caveat).
    - ChatGPT debugging and troubleshooting.



## Future Enhancements

    - User accounts and personal watchlists
    - Upvoting or replying to community reviews
    - Pagination for browsing larger lists of reviews
    

