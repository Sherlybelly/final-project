var express = require('express');
var router = express.Router();

const mongoose = require('mongoose');
const Items = require('../models/items');

// Homepage
router.get('/', async function (req, res, next) {
  try {
    const items = await Items.find()
      .sort({ createdAt: -1 })
      .lean();

    res.render('index', {
      title: 'Postboxd',
      items: items
    });

  } catch (error) {
    next(error);
  }
});

// GET all reviews and suggestions
router.get('/entries', async function (req, res, next) {
  try {
    const filter = {};

    // Filter by entry type
    if (req.query.type) {
      if (!['review', 'suggestion'].includes(req.query.type)) {
        return res.status(400).json({
          error: 'Invalid entry type.'
        });
      }

      filter.type = req.query.type;
    }

    // Filter by TV show
    if (req.query.showId !== undefined) {
      const showId = Number(req.query.showId);

      if (!Number.isInteger(showId) || showId <= 0) {
        return res.status(400).json({
          error: 'Invalid TV show ID.'
        });
      }

      filter.showId = showId;
    }

    const entries = await Items.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    res.json(entries);

  } catch (error) {
    next(error);
  }
});

// GET one entry by ID
router.get('/entries/:id', async function (req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: 'Invalid entry ID.'
      });
    }

    const entry = await Items.findById(req.params.id).lean();

    if (!entry) {
      return res.status(404).json({
        error: 'Entry not found.'
      });
    }

    res.json(entry);

  } catch (error) {
    next(error);
  }
});

// POST a new review or suggestion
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

    // Check entry type
    if (!['review', 'suggestion'].includes(type)) {
      return res.status(400).json({
        error: 'Entry must be a review or suggestion.'
      });
    }

    // Check TV show title
    if (
      typeof showTitle !== 'string' ||
      !showTitle.trim() ||
      showTitle.trim().length > 120
    ) {
      return res.status(400).json({
        error: 'Please enter a valid TV show title.'
      });
    }

    // Prepare the new entry
    const newEntry = {
      type: type,
      showTitle: showTitle.trim(),
      genre: typeof genre === 'string' ? genre.trim() : ''
    };

    // Additional information for reviews
    if (type === 'review') {
      const id = Number(showId);
      const score = Number(rating);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          error: 'A valid TV show ID is required.'
        });
      }

      if (!Number.isInteger(score) || score < 1 || score > 5) {
        return res.status(400).json({
          error: 'Rating must be between 1 and 5.'
        });
      }

      if (
        typeof comment !== 'string' ||
        !comment.trim() ||
        comment.trim().length > 1000
      ) {
        return res.status(400).json({
          error: 'Please enter a comment (maximum 1000 characters).'
        });
      }

      newEntry.showId = id;
      newEntry.rating = score;
      newEntry.comment = comment.trim();
    }

    // Additional information for suggestions
    if (type === 'suggestion') {
      if (
        typeof reason !== 'string' ||
        !reason.trim() ||
        reason.trim().length > 500
      ) {
        return res.status(400).json({
          error: 'Please explain why you recommend this show.'
        });
      }

      newEntry.reason = reason.trim();
    }

    // Save the entry to MongoDB
    const savedEntry = await Items.create(newEntry);

    res.status(201).json({
      message: 'Your entry has been added to Postboxd!',
      entry: savedEntry
    });

  } catch (error) {
    next(error);
  }
});

// SEARCH TV SHOWS USING TMDB
router.get('/shows', async function (req, res, next) {
  try {
    const query = req.query.query;

    let url;

    if (query) {
      url = `https://api.themoviedb.org/3/search/tv?query=${encodeURIComponent(query)}&language=en-US`;
    } else {
      url = 'https://api.themoviedb.org/3/tv/popular?language=en-US';
    }

    const response = await fetch(url, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`
      }
    });

    if (!response.ok) {
      console.log('TMDB error:', response.status);

      return res.status(502).json({
        error: 'Could not retrieve TV shows from TMDB.'
      });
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

    res.json(shows);

  } catch (error) {
    next(error);
  }
});

module.exports = router;