
var express = require('express');
var router = express.Router();

const mongoose = require('mongoose');
const Items = require('../models/items');


// HOMEPAGE
router.get('/', async function (req, res, next) {
    try {
        const filter = {};
        if (req.query.genre) {
            filter.genre = req.query.genre;
        }

        let sortOption = { createdAt: -1 };
        if (req.query.sort === 'oldest') {
            sortOption = { createdAt: 1 };
        } else if (req.query.sort === 'highest') {
            sortOption = { rating: -1 };
        } else if (req.query.sort === 'lowest') {
            sortOption = { rating: 1 };
        }
        const items = await Items.find(filter)
            .sort(sortOption)
            .lean();

        res.render('index', {
            title: 'Postboxd',
            items: items,
            selectedGenre: req.query.genre || '',
            selectedSort: req.query.sort || 'newest'
        });
    } catch (error) {
        next(error);
    }
});


// GET ALL REVIEWS AND SUGGESTIONS
router.get('/entries', async function (req, res, next) {
    try {
        const filter = {};

        if (req.query.type) {
            filter.type = req.query.type;
        }

        if (req.query.showId) {
            filter.showId = Number(req.query.showId);
        }

        const entries = await Items.find(filter)
            .sort({ createdAt: -1 })
            .lean();

        res.json(entries);
    } catch (error) {
        next(error);
    }
});


// GET ONE ENTRY
router.get('/entries/:id', async function (req, res, next) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'Invalid ID' });
        }

        const entry = await Items.findById(req.params.id);

        if (!entry) {
            return res.status(404).json({ error: 'Entry not found' });
        }

        res.json(entry);
    } catch (error) {
        next(error);
    }
});


// SAVE A REVIEW OR SUGGESTION
router.post('/entries', async function (req, res, next) {
    try {
        const {
            type,
            showId,
            showTitle,
            rating,
            comment,
            reason,
            genre
        } = req.body;

        if (!['review', 'suggestion'].includes(type)) {
            return res.status(400).json({ error: 'Invalid entry type' });
        }

        if (typeof showTitle !== 'string' || !showTitle.trim() ||
            showTitle.trim().length > 120) {
            return res.status(400).json({ error: 'Invalid show title' });
        }

        const entry = {
            type: type,
            showTitle: showTitle.trim(),
            genre: typeof genre === 'string' ? genre.trim() : ''
        };

        if (type === 'review') {
            const id = Number(showId);
            const score = Number(rating);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({ error: 'Invalid show ID' });
            }

            if (!Number.isInteger(score) || score < 1 || score > 5) {
                return res.status(400).json({ error: 'Rating must be 1-5' });
            }

            if (typeof comment !== 'string' || !comment.trim() ||
                comment.trim().length > 1000) {
                return res.status(400).json({ error: 'Invalid comment' });
            }

            entry.showId = id;
            entry.rating = score;
            entry.comment = comment.trim();
        }

        if (type === 'suggestion') {
            if (typeof reason !== 'string' || !reason.trim() ||
                reason.trim().length > 500) {
                return res.status(400).json({ error: 'Please explain your suggestion' });
            }

            entry.reason = reason.trim();
        }

        const savedEntry = await Items.create(entry);

        res.status(201).json({
            message: 'Your letter has been delivered!',
            entry: savedEntry
        });

    } catch (error) {
        next(error);
    }
});


// DELETE A REVIEW - OWNER PASSWORD REQUIRED
router.delete('/entries/:id', async function (req, res) {
    try {
        const password = req.headers['x-admin-password'];

        if (!process.env.ADMIN_PASSWORD) {
            return res.status(503).json({ error: 'Owner password is not configured' });
        }

        if (password !== process.env.ADMIN_PASSWORD) {
            return res.status(401).json({ error: 'Incorrect owner password' });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'Invalid review ID' });
        }

        const review = await Items.findOneAndDelete({
            _id: req.params.id,
            type: 'review'
        });

        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }

        res.json({ message: 'Review successfully removed!' });

    } catch (error) {
        res.status(500).json({ error: 'Could not delete review' });
    }
});


// SEARCH, FILTER & SORT TV SHOWS WITH TMDB
router.get('/shows', async function (req, res) {
    try {
        const query = req.query.query || '';
        const genre = req.query.genre || '';
        const sort = req.query.sort || '';

        const genreIds = {
            'Drama': 18,
            'Comedy': 35,
            'Action & Adventure': 10759,
            'Animation': 16,
            'Crime': 80,
            'Mystery': 9648,
            'Sci-Fi & Fantasy': 10765
        };

        const sortMap = {
            'newest': 'first_air_date.desc',
            'oldest': 'first_air_date.asc',
            'highest': 'vote_average.desc&vote_count.gte=100',
            'lowest': 'vote_average.asc&vote_count.gte=50'
        };

        let url;
        if (query) {
            url = `https://api.themoviedb.org/3/search/tv?query=${encodeURIComponent(query)}`;
        } else if (genre || sort) {
            const genreParam = genreIds[genre] ? `&with_genres=${genreIds[genre]}` : '';
            const sortParam = sortMap[sort] || 'popularity.desc';
            url = `https://api.themoviedb.org/3/discover/tv?sort_by=${sortParam}${genreParam}`;
        } else {
            const randomPage = Math.floor(Math.random() * 5) + 1;
            url = `https://api.themoviedb.org/3/tv/popular?page=${randomPage}`;
        }

        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`
            }
        });

        if (!response.ok) {
            return res.status(502).json({ error: 'TMDB search failed' });
        }

        const data = await response.json();

        const shows = data.results.map(function (show) {
            return {
                id: show.id,
                title: show.name,
                description: show.overview,
                poster: show.poster_path
                    ? `https://image.tmdb.org/t/p/w500${show.poster_path}`
                    : null,
                releaseDate: show.first_air_date,
                genreIds: show.genre_ids,
                rating: show.vote_average
            };
        });

        if (!query && !genre && !sort) {
            shows.sort(() => Math.random() - 0.5);
        }

        res.json(shows);
    } catch (error) {
        res.status(500).json({ error: 'Something went wrong' });
    }
});


// GET TV SHOW GENRES
router.get('/genres', async function (req, res) {
    try {
        const response = await fetch(
            'https://api.themoviedb.org/3/genre/tv/list',
            {
                headers: {
                    Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`
                }
            }
        );

        if (!response.ok) {
            return res.status(502).json({ error: 'Could not get genres' });
        }

        const data = await response.json();
        res.json(data.genres);

    } catch (error) {
        res.status(500).json({ error: 'Something went wrong' });
    }
});


// INDIVIDUAL TV SHOW PAGE
router.get('/show/:id', async function (req, res, next) {
    try {
        const showId = Number(req.params.id);

        if (!Number.isInteger(showId) || showId <= 0) {
            return res.status(400).send('Invalid show ID');
        }

        const response = await fetch(
            `https://api.themoviedb.org/3/tv/${showId}`,
            {
                headers: {
                    Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`
                }
            }
        );

        if (!response.ok) {
            return res.status(502).send('Could not find TV show');
        }

        const show = await response.json();

        const reviews = await Items.find({
            type: 'review',
            showId: showId
        }).sort({ createdAt: -1 }).lean();

        const averageRating = reviews.length
            ? (reviews.reduce((total, review) =>
                total + review.rating, 0) / reviews.length).toFixed(1)
            : 'No ratings yet';

        res.render('show', {
            title: show.name + ' | Postboxd',

            show: {
                id: show.id,
                title: show.name,
                overview: show.overview || 'No description available',
                firstAirDate: show.first_air_date || 'Unknown',
                poster: show.poster_path
                    ? `https://image.tmdb.org/t/p/w500${show.poster_path}`
                    : null,
                genres: (show.genres || []).map(genre => genre.name),
                primaryGenre: show.genres && show.genres.length
                    ? show.genres[0].name
                    : ''
            },

            reviews: reviews,
            averageRating: averageRating,
            reviewCount: reviews.length
        });

    } catch (error) {
        next(error);
    }
});


module.exports = router;
