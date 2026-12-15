const reviewForm = document.getElementById('review-form');
const reviewStatus = document.getElementById('review-status');

// Submit a new review
reviewForm.addEventListener('submit', async function(event) {
    event.preventDefault();

    const showId = Number(reviewForm.dataset.showId);
    const showTitle = reviewForm.dataset.showTitle;
    const genre = reviewForm.dataset.genre;

    const rating = document.getElementById('review-rating').value;
    const comment = document.getElementById('review-comment').value.trim();

    reviewStatus.textContent = 'Sending your letter...';

    try {
        const response = await fetch('/entries', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type: 'review',
                showId: showId,
                showTitle: showTitle,
                rating: Number(rating),
                comment: comment,
                genre: genre
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        reviewStatus.textContent = 'Your letter has been delivered!';

        setTimeout(function() {
            window.location.reload();
        }, 800);

    } catch (error) {
        reviewStatus.textContent = error.message;
    }
});


// Delete a review (owner only)
const deleteButtons = document.querySelectorAll('.delete-review-button');

deleteButtons.forEach(function(button) {

    button.addEventListener('click', async function() {

        const confirmDelete = confirm('Do you want to remove this review?');

        if (!confirmDelete) {
            return;
        }

        const password = prompt('Enter the owner password:');

        if (password === null || password.trim() === '') {
            return;
        }

        const entryId = button.dataset.entryId;

        try {
            const response = await fetch('/entries/' + entryId, {
                method: 'DELETE',
                headers: {
                    'x-admin-password': password
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            alert('Review successfully removed!');

            window.location.reload();

        } catch (error) {
            alert(error.message);
        }

    });

});