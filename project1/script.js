document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.querySelector('.hamburger');
    const nav = document.querySelector('nav');
    const bookAppointmentButtons = document.querySelectorAll('.book-appointment');
    const appointmentSection = document.getElementById('appointment');
    const doctorSelect = document.getElementById('doctor');
    const moreDetailsButtons = document.querySelectorAll('.more-details');
    const closeButtons = document.querySelectorAll('.detailed-card-popup .close-btn');
    const overlay = document.querySelector('.overlay');
    const appointmentForm = document.getElementById('appointment-form');
    const contactForm = document.getElementById('contact-form');
    const loadingPopup = document.getElementById('loading-popup-container');
    const successPopup = document.getElementById('success-popup-container');
    const timerDisplay = document.getElementById('timer-display');

    // Toggle navigation menu on hamburger click
    hamburger.addEventListener('click', () => {
        nav.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    // Close nav menu when a link is clicked (for mobile)
    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (nav.classList.contains('active')) {
                nav.classList.remove('active');
                hamburger.classList.remove('active');
            }
        });
    });
//loading animation 

    // Handle "Book Appointment" buttons
    bookAppointmentButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();

            const doctorId = button.getAttribute('data-doctor-id');
            if (doctorId && doctorSelect) {
                doctorSelect.value = doctorId;
            } else if (doctorSelect) {
                doctorSelect.value = '';
            }

            if (appointmentSection) {
                appointmentSection.scrollIntoView({ behavior: 'smooth' });
                appointmentSection.classList.add('highlight');
                setTimeout(() => {
                    appointmentSection.classList.remove('highlight');
                }, 1000);
            }
        });
    });

    // Show doctor details pop-up
    moreDetailsButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const doctorId = button.getAttribute('data-doctor-id');
            const detailedCard = document.getElementById(`${doctorId}-details`);

            if (detailedCard) {
                detailedCard.classList.add('active');
                overlay.classList.add('active');
            } else {
                console.error(`No popup found for doctor ID: ${doctorId}`);
            }
        });
    });

    // Close doctor details pop-up
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const parentCard = button.closest('.detailed-card-popup');
            if (parentCard) {
                parentCard.classList.remove('active');
                overlay.classList.remove('active');
            }
        });
    });

    // Close pop-up when clicking outside on the overlay
    overlay.addEventListener('click', () => {
        const activeDetailedCards = document.querySelectorAll('.detailed-card-popup.active');
        activeDetailedCards.forEach(card => {
            card.classList.remove('active');
        });

        if (!loadingPopup.classList.contains('active') && !successPopup.classList.contains('active')) {
            overlay.classList.remove('active');
        }
    });

    // Handle form submission (appointment or contact)
    const handleFormSubmission = async (form, loadingMessage, successMessage) => {
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Show the loading popup and start a 10-second timer
            loadingPopup.classList.add('active');
            overlay.classList.add('active');
            document.getElementById('loading-message-text').textContent = loadingMessage;

            let timer = 10;
            timerDisplay.textContent = timer;
            const timerInterval = setInterval(() => {
                timer--;
                if (timer >= 0) {
                    timerDisplay.textContent = timer;
                } else {
                    clearInterval(timerInterval);
                    timerDisplay.textContent = '...';
                }
            }, 1000);

            const formData = new FormData(form);
            const actionUrl = form.getAttribute('action');

            try {
                const response = await fetch(actionUrl, {
                    method: 'POST',
                    body: formData
                });

                clearInterval(timerInterval);
                loadingPopup.classList.remove('active');

                if (response.ok) {
                    const result = await response.text();
                    if (result.trim() === 'Success') {
                        successPopup.classList.add('active');
                        document.getElementById('success-message-text').textContent = successMessage;
                        form.reset();

                        // Hide the success popup after 3 seconds
                        setTimeout(() => {
                            successPopup.classList.remove('active');
                            overlay.classList.remove('active');
                        }, 3000);
                    } else {
                        alert('Error submitting form. Please try again.');
                        overlay.classList.remove('active');
                    }
                } else {
                    alert('Network error. Please check your connection and try again.');
                    overlay.classList.remove('active');
                }
            } catch (error) {
                console.error('Error:', error);
                clearInterval(timerInterval);
                loadingPopup.classList.remove('active');
                alert('An unexpected error occurred. Please try again.');
                overlay.classList.remove('active');
            }
        });
    };

    // Initialize form handlers
    handleFormSubmission(appointmentForm, 'Submitting your appointment request...', 'Appointment submitted successfully!');
    handleFormSubmission(contactForm, 'Submitting your message...', 'Message submitted successfully!');
});