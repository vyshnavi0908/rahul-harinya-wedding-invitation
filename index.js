/**
 * South Indian Wedding Invitation - Interactive Logic
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // State Variables
  // ==========================================
  let isMusicPlaying = false;
  let currentPhotoIndex = 0;
  const galleryImages = [];

  // ==========================================
  // DOM Elements
  // ==========================================
  const envelopeOverlay = document.getElementById('envelope-overlay');
  const openBtn = document.getElementById('open-btn');
  const bgMusic = document.getElementById('bg-music');
  const musicToggle = document.getElementById('music-toggle');
  const musicOnIcon = document.getElementById('music-on-icon');
  const musicOffIcon = document.getElementById('music-off-icon');

  const countdownTimer = document.getElementById('countdown-timer');
  const daysVal = document.getElementById('days');
  const hoursVal = document.getElementById('hours');
  const minutesVal = document.getElementById('minutes');
  const secondsVal = document.getElementById('seconds');

  const galleryItems = document.querySelectorAll('.si-gallery__item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpSubmitBtn = document.getElementById('rsvp-submit-btn');
  const rsvpSuccessCard = document.getElementById('rsvp-success-card');
  const rsvpSuccessMessage = document.getElementById('rsvp-success-message');
  const rsvpResetBtn = document.getElementById('rsvp-reset-btn');

  const shareWhatsapp = document.getElementById('share-whatsapp');
  const shareCalendar = document.getElementById('share-calendar');
  const shareCopy = document.getElementById('share-copy');
  const toastNotification = document.getElementById('toast-notification');


  // ==========================================
  // 1. Entrance Envelope Logic
  // ==========================================
  openBtn.addEventListener('click', () => {
    // 1. Slide envelope away
    envelopeOverlay.classList.add('open');
    
    // 2. Play background music
    playAudio();

    // 3. Remove overlay from document flow after slide completes
    setTimeout(() => {
      envelopeOverlay.style.display = 'none';
    }, 1200);

    // 4. Trigger scroll reveals once opened
    initScrollReveal();
  });


  // ==========================================
  // 2. Audio Control Logic
  // ==========================================
  function playAudio() {
    bgMusic.play()
      .then(() => {
        isMusicPlaying = true;
        musicToggle.classList.add('playing');
        musicOnIcon.classList.remove('hidden');
        musicOffIcon.classList.add('hidden');
      })
      .catch((error) => {
        console.warn('Autoplay blocked or audio failed to load: ', error);
        // Autoplay policies require user interaction first
        isMusicPlaying = false;
        musicToggle.classList.remove('playing');
        musicOnIcon.classList.add('hidden');
        musicOffIcon.classList.remove('hidden');
      });
  }

  function pauseAudio() {
    bgMusic.pause();
    isMusicPlaying = false;
    musicToggle.classList.remove('playing');
    musicOnIcon.classList.add('hidden');
    musicOffIcon.classList.remove('hidden');
  }

  musicToggle.addEventListener('click', () => {
    if (isMusicPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  });


  // ==========================================
  // 3. Countdown Timer Logic
  // ==========================================
  if (countdownTimer) {
    const targetDateStr = countdownTimer.getAttribute('data-target');
    // Ensure we parse the date properly in local timezone
    const targetDate = new Date(targetDateStr).getTime();

    function updateCountdown() {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        clearInterval(timerInterval);
        daysVal.textContent = '00';
        hoursVal.textContent = '00';
        minutesVal.textContent = '00';
        secondsVal.textContent = '00';
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      // Pad numbers with leading zero
      daysVal.textContent = String(days).padStart(2, '0');
      hoursVal.textContent = String(hours).padStart(2, '0');
      minutesVal.textContent = String(minutes).padStart(2, '0');
      secondsVal.textContent = String(seconds).padStart(2, '0');
    }

    // Initial call and run every second
    updateCountdown();
    const timerInterval = setInterval(updateCountdown, 1000);
  }


  // ==========================================
  // 4. Photo Gallery Lightbox Logic
  // ==========================================
  // Populate image list
  galleryItems.forEach((item, index) => {
    const img = item.querySelector('.si-gallery__photo');
    if (img) {
      galleryImages.push(img.src);
      
      item.addEventListener('click', () => {
        openLightbox(index);
      });
    }
  });

  function openLightbox(index) {
    currentPhotoIndex = index;
    lightboxImg.src = galleryImages[currentPhotoIndex];
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Disable page scrolling
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = 'auto'; // Enable page scrolling
  }

  function showNextPhoto() {
    currentPhotoIndex = (currentPhotoIndex + 1) % galleryImages.length;
    lightboxImg.src = galleryImages[currentPhotoIndex];
  }

  function showPrevPhoto() {
    currentPhotoIndex = (currentPhotoIndex - 1 + galleryImages.length) % galleryImages.length;
    lightboxImg.src = galleryImages[currentPhotoIndex];
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxNext.addEventListener('click', showNextPhoto);
  lightboxPrev.addEventListener('click', showPrevPhoto);

  // Close lightbox on clicking dark background
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // Keyboard navigation inside lightbox
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('active')) {
      if (e.key === 'ArrowRight') {
        showNextPhoto();
      } else if (e.key === 'ArrowLeft') {
        showPrevPhoto();
      } else if (e.key === 'Escape') {
        closeLightbox();
      }
    }
  });


  // ==========================================
  // 5. RSVP Form Logic (Local Storage Mock)
  // ==========================================
  // Load existing RSVP if it exists
  const savedRsvp = localStorage.getItem('wedding_rsvp_v1');
  if (savedRsvp) {
    const rsvpData = JSON.parse(savedRsvp);
    showRsvpSuccess(rsvpData.name, rsvpData.attending);
  }

  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    rsvpSubmitBtn.disabled = true;
    rsvpSubmitBtn.textContent = 'Saving...';

    const name = document.getElementById('rsvp-name').value.trim();
    const attending = document.querySelector('input[name="attending"]:checked').value;
    const message = document.getElementById('rsvp-message').value.trim();

    // Simulate Network Request Delay
    setTimeout(() => {
      const rsvpData = { name, attending, message, timestamp: new Date().toISOString() };
      localStorage.setItem('wedding_rsvp_v1', JSON.stringify(rsvpData));
      
      showRsvpSuccess(name, attending);
      
      rsvpSubmitBtn.disabled = false;
      rsvpSubmitBtn.textContent = 'Confirm Attendance';
    }, 1000);
  });

  function showRsvpSuccess(name, attending) {
    rsvpForm.classList.add('hidden');
    rsvpSuccessCard.classList.remove('hidden');
    
    if (attending === 'yes') {
      rsvpSuccessMessage.innerHTML = `<strong>${name}</strong>, we are thrilled to know you will joyfully accept our invitation! Looking forward to celebrating together.`;
    } else {
      rsvpSuccessMessage.innerHTML = `<strong>${name}</strong>, thank you for letting us know. You will be missed in our celebrations!`;
    }
  }

  rsvpResetBtn.addEventListener('click', () => {
    localStorage.removeItem('wedding_rsvp_v1');
    rsvpForm.classList.remove('hidden');
    rsvpSuccessCard.classList.add('hidden');
    rsvpForm.reset();
  });


  // ==========================================
  // 6. Share Actions
  // ==========================================
  
  // WhatsApp Link Share
  shareWhatsapp.addEventListener('click', () => {
    const inviteUrl = window.location.href;
    const text = `You are cordially invited to the traditional wedding celebration of Rahul & Harinya. Please visit the link to view the invitation and RSVP:\n\n${inviteUrl}`;
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  });

  // Dynamic Calendar file generation (.ics download)
  shareCalendar.addEventListener('click', () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Wedding Invitation//Rahul and Harinya//EN',
      'BEGIN:VEVENT',
      'UID:wedding-rahul-harinya-20251127',
      'DTSTAMP:20250521T090000Z',
      'DTSTART:20251127T103000', // Nov 27, 2025 at 10:30 AM
      'DTEND:20251127T163000',   // 6 hours later
      'SUMMARY:Wedding of Rahul & Harinya',
      'DESCRIPTION:You are cordially invited to the wedding celebration of Rahul Sipligunj and Harinya Reddy. Muhurtham starts at 10:30 AM.',
      'LOCATION:Financial District, Hyderabad, Telangana, India',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', 'wedding-rahul-harinya.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  // Copy Link with Toast Popup
  shareCopy.addEventListener('click', () => {
    const inviteUrl = window.location.href;
    navigator.clipboard.writeText(inviteUrl)
      .then(() => {
        showToast();
      })
      .catch((err) => {
        console.error('Failed to copy link: ', err);
      });
  });

  function showToast() {
    toastNotification.classList.add('active');
    setTimeout(() => {
      toastNotification.classList.remove('active');
    }, 2500);
  }


  // ==========================================
  // 7. Scroll Reveal Trigger
  // ==========================================
  function initScrollReveal() {
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    // Config for Intersection Observer
    const observerOptions = {
      root: null, // Viewport
      rootMargin: '0px',
      threshold: 0.1 // Trigger when 10% of element is visible
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target); // Reveal only once
        }
      });
    }, observerOptions);

    revealElements.forEach(el => {
      revealObserver.observe(el);
    });
  }

  // Fallback: If envelope overlay is already gone (e.g. bypassed in testing)
  if (envelopeOverlay && window.getComputedStyle(envelopeOverlay).display === 'none') {
    initScrollReveal();
  }

});
