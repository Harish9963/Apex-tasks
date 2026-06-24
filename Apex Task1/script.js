document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // Sticky Navbar Scroll Effect
    // ==========================================================================
    const navbar = document.getElementById('navbar');
    
    const handleNavbarScroll = () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleNavbarScroll);
    handleNavbarScroll(); // Run once on startup in case page loaded scrolled

    // Mobile Menu Button Mock
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            showToast('Mobile navigation drawer is a demonstration feature. Use the links on desktop!', 'info');
        });
    }

    // ==========================================================================
    // Accordion Control (Syllabus)
    // ==========================================================================
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const content = item.querySelector('.accordion-content');
            const isActive = item.classList.contains('active');

            // Close all other items first (accordion single-expand behavior)
            document.querySelectorAll('.accordion-item').forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                    const otherContent = otherItem.querySelector('.accordion-content');
                    otherContent.style.maxHeight = null;
                    otherItem.querySelector('.accordion-header').setAttribute('aria-expanded', 'false');
                }
            });

            // Toggle current item
            if (isActive) {
                item.classList.remove('active');
                content.style.maxHeight = null;
                header.setAttribute('aria-expanded', 'false');
            } else {
                item.classList.add('active');
                content.style.maxHeight = content.scrollHeight + 'px';
                header.setAttribute('aria-expanded', 'true');
            }
        });
        
        // Initial setup for default active item
        const item = header.parentElement;
        if (item.classList.contains('active')) {
            const content = item.querySelector('.accordion-content');
            content.style.maxHeight = content.scrollHeight + 'px';
            header.setAttribute('aria-expanded', 'true');
        }
    });

    // Recalculate heights on resize to ensure accordions don't clip text
    window.addEventListener('resize', () => {
        document.querySelectorAll('.accordion-item.active').forEach(activeItem => {
            const content = activeItem.querySelector('.accordion-content');
            content.style.maxHeight = content.scrollHeight + 'px';
        });
    });

    // ==========================================================================
    // Pricing Switcher (Monthly / Yearly Billing)
    // ==========================================================================
    const billingToggle = document.getElementById('pricing-toggle');
    const labelMonthly = document.getElementById('label-monthly');
    const labelYearly = document.getElementById('label-yearly');
    
    // Select price DOM elements
    const priceEssential = document.getElementById('price-essential');
    const pricePro = document.getElementById('price-pro');
    const priceElite = document.getElementById('price-elite');
    
    const updatePrices = (isAnnual) => {
        const plans = [
            { element: priceEssential, monthly: priceEssential.dataset.monthly, yearly: priceEssential.dataset.yearly },
            { element: pricePro, monthly: pricePro.dataset.monthly, yearly: pricePro.dataset.yearly },
            { element: priceElite, monthly: priceElite.dataset.monthly, yearly: priceElite.dataset.yearly }
        ];

        plans.forEach(plan => {
            if (plan.element) {
                // Add minor fade effect during transition
                plan.element.style.opacity = '0.3';
                setTimeout(() => {
                    plan.element.textContent = isAnnual ? plan.yearly : plan.monthly;
                    plan.element.style.opacity = '1';
                }, 100);
            }
        });
        
        if (isAnnual) {
            labelYearly.classList.add('active');
            labelMonthly.classList.remove('active');
        } else {
            labelMonthly.classList.add('active');
            labelYearly.classList.remove('active');
        }
    };

    if (billingToggle) {
        billingToggle.addEventListener('click', () => {
            const isChecked = billingToggle.getAttribute('aria-checked') === 'true';
            const nextChecked = !isChecked;
            
            billingToggle.setAttribute('aria-checked', nextChecked.toString());
            updatePrices(nextChecked);
            
            showToast(nextChecked ? 'Yearly pricing activated (20% Savings applied!)' : 'Monthly pricing activated', 'info');
        });
    }

    // ==========================================================================
    // Generic Modal Management
    // ==========================================================================
    const openModal = (modal) => {
        if (!modal) return;
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Block background scrolling
    };

    const closeModal = (modal) => {
        if (!modal) return;
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Restore scrolling
        
        // Custom hook: Reset video details if closing video modal
        if (modal.id === 'video-modal') {
            stopSimulatedVideo();
        }
    };

    // Attach click triggers to close modals
    const closeButtons = document.querySelectorAll('.modal-close-btn');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            closeModal(modal);
        });
    });

    const modalBackdrops = document.querySelectorAll('.modal-backdrop');
    modalBackdrops.forEach(backdrop => {
        backdrop.addEventListener('click', () => {
            const modal = backdrop.closest('.modal');
            closeModal(modal);
        });
    });

    // Close on Escape key press
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const activeModal = document.querySelector('.modal.active');
            if (activeModal) closeModal(activeModal);
        }
    });

    // ==========================================================================
    // Video Modal Simulated Playback
    // ==========================================================================
    const videoModal = document.getElementById('video-modal');
    const playPreviewButtons = [
        document.getElementById('hero-preview-btn'),
        document.getElementById('video-play-overlay-btn')
    ];
    
    const simulatedPlayer = document.querySelector('.simulated-player');
    const simulatedVideoPlayBtn = document.getElementById('simulated-video-play-btn');
    const playerPlayPauseBtn = document.getElementById('player-play-pause-btn');
    const videoProgress = document.getElementById('video-progress');
    const playerTime = document.getElementById('player-time');

    let videoInterval = null;
    let videoDuration = 150; // 2:30 in seconds
    let videoCurrentTime = 0;
    let isVideoPlaying = false;

    const formatTime = (secs) => {
        const mins = Math.floor(secs / 60);
        const remainingSecs = Math.floor(secs % 60);
        return `${mins}:${remainingSecs.toString().padStart(2, '0')}`;
    };

    const startSimulatedVideo = () => {
        isVideoPlaying = true;
        simulatedPlayer.classList.add('playing');
        playerPlayPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
        
        videoInterval = setInterval(() => {
            if (videoCurrentTime >= videoDuration) {
                stopSimulatedVideo();
                return;
            }
            videoCurrentTime += 1;
            const progressPercent = (videoCurrentTime / videoDuration) * 100;
            videoProgress.style.width = `${progressPercent}%`;
            playerTime.textContent = `${formatTime(videoCurrentTime)} / ${formatTime(videoDuration)}`;
        }, 1000);
    };

    const stopSimulatedVideo = () => {
        isVideoPlaying = false;
        clearInterval(videoInterval);
        simulatedPlayer.classList.remove('playing');
        playerPlayPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
        
        if (videoCurrentTime >= videoDuration) {
            videoCurrentTime = 0;
            videoProgress.style.width = '0%';
            playerTime.textContent = `0:00 / ${formatTime(videoDuration)}`;
        }
    };

    const toggleVideoPlayback = () => {
        if (isVideoPlaying) {
            stopSimulatedVideo();
        } else {
            startSimulatedVideo();
        }
    };

    playPreviewButtons.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => {
                openModal(videoModal);
                // Start playback automatically
                setTimeout(startSimulatedVideo, 300);
            });
        }
    });

    if (simulatedVideoPlayBtn) {
        simulatedVideoPlayBtn.addEventListener('click', toggleVideoPlayback);
    }
    if (playerPlayPauseBtn) {
        playerPlayPauseBtn.addEventListener('click', toggleVideoPlayback);
    }

    // ==========================================================================
    // Checkout & Enrollment Modal Details Setup
    // ==========================================================================
    const enrollModal = document.getElementById('enroll-modal');
    const enrollButtons = [
        document.getElementById('nav-enroll-btn'),
        document.getElementById('hero-enroll-btn')
    ];
    const planSelectButtons = document.querySelectorAll('.select-plan-btn');

    // Checkout Summary DOM elements
    const selectedTierName = document.getElementById('selected-tier-name');
    const summaryTierName = document.getElementById('summary-tier-name');
    const summaryOriginalPrice = document.getElementById('summary-original-price');
    const summaryDiscountRow = document.getElementById('summary-discount-row');
    const summaryDiscountAmount = document.getElementById('summary-discount-amount');
    const summaryTotalPrice = document.getElementById('summary-total-price');
    const couponBanner = document.getElementById('coupon-banner');

    const setupCheckoutDetails = (tierName) => {
        const isYearly = billingToggle ? billingToggle.getAttribute('aria-checked') === 'true' : false;
        
        // Find rates
        let baseRate = 79; // Pro default
        if (tierName === 'Essential') baseRate = 29;
        if (tierName === 'Elite') baseRate = 199;
        
        let actualRate = baseRate;
        let discount = 0;

        if (isYearly) {
            discount = Math.round(baseRate * 0.20);
            actualRate = baseRate - discount;
            couponBanner.style.display = 'flex';
            summaryDiscountRow.style.display = 'flex';
        } else {
            couponBanner.style.display = 'none';
            summaryDiscountRow.style.display = 'none';
        }

        const billingSuffix = isYearly ? '/yr' : '/mo';

        selectedTierName.textContent = tierName;
        summaryTierName.textContent = `${tierName} (${isYearly ? 'Annual' : 'Monthly'})`;
        summaryOriginalPrice.textContent = `$${baseRate}.00${billingSuffix}`;
        summaryDiscountAmount.textContent = `-$${discount}.00${billingSuffix}`;
        summaryTotalPrice.textContent = `$${actualRate}.00${billingSuffix}`;
    };

    // Generic enroll CTAs trigger the Pro tier checkout
    enrollButtons.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => {
                setupCheckoutDetails('Pro');
                openModal(enrollModal);
            });
        }
    });

    // Tier-specific buttons trigger respective checkout configurations
    planSelectButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tier = btn.dataset.tier;
            setupCheckoutDetails(tier);
            openModal(enrollModal);
        });
    });

    // ==========================================================================
    // Checkout Form Validation & Input Formatting
    // ==========================================================================
    const checkoutForm = document.getElementById('checkout-form');
    const inputCard = document.getElementById('cardnumber');
    const inputExpiry = document.getElementById('cardexpiry');
    const inputCvc = document.getElementById('cardcvc');

    // Auto-formatting card inputs for high-end UX
    if (inputCard) {
        inputCard.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, ''); // Numbers only
            let formatted = value.match(/.{1,4}/g);
            e.target.value = formatted ? formatted.join(' ') : '';
        });
    }

    if (inputExpiry) {
        inputExpiry.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 2) {
                e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
            } else {
                e.target.value = value;
            }
        });
    }

    if (inputCvc) {
        inputCvc.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, ''); // CVC only digits
        });
    }

    // Input validator helper
    const validateField = (element, validationFn) => {
        const formGroup = element.closest('.form-group');
        const isValid = validationFn(element.value.trim());
        
        if (isValid) {
            formGroup.classList.remove('invalid');
        } else {
            formGroup.classList.add('invalid');
        }
        return isValid;
    };

    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Simple validation rules
            const nameVal = (val) => val.length >= 2;
            const emailVal = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
            const cardVal = (val) => val.replace(/\s/g, '').length === 16;
            const expVal = (val) => /^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(val);
            const cvcVal = (val) => val.length >= 3 && val.length <= 4;

            // Run validations
            const isNameValid = validateField(document.getElementById('fullname'), nameVal);
            const isEmailValid = validateField(document.getElementById('email'), emailVal);
            const isCardValid = validateField(document.getElementById('cardnumber'), cardVal);
            const isExpValid = validateField(document.getElementById('cardexpiry'), expVal);
            const isCvcValid = validateField(document.getElementById('cardcvc'), cvcVal);

            const isFormValid = isNameValid && isEmailValid && isCardValid && isExpValid && isCvcValid;

            if (isFormValid) {
                // Perform simulated checkout processing
                const submitBtn = document.getElementById('submit-checkout-btn');
                const btnText = submitBtn.querySelector('.btn-text');
                const btnSpinner = submitBtn.querySelector('.btn-spinner');

                // Toggle loading indicators
                submitBtn.disabled = true;
                btnText.style.display = 'none';
                btnSpinner.style.display = 'flex';

                setTimeout(() => {
                    // Success callback
                    submitBtn.disabled = false;
                    btnText.style.display = 'block';
                    btnSpinner.style.display = 'none';
                    
                    const tierName = selectedTierName.textContent;
                    
                    // Close checkout modal & reset form
                    closeModal(enrollModal);
                    checkoutForm.reset();
                    
                    // Success banner toast
                    showToast(`<i class="fa-solid fa-circle-check"></i> Enrollment Successful! Welcome to the ${tierName} plan. Check your email for login details.`, 'success');
                }, 2000);
            } else {
                showToast('Please correct validation errors in the payment form.', 'error');
            }
        });

        // Clear error alerts dynamically when user repairs typing
        checkoutForm.querySelectorAll('input').forEach(input => {
            input.addEventListener('input', () => {
                const group = input.closest('.form-group');
                if (group.classList.contains('invalid')) {
                    group.classList.remove('invalid');
                }
            });
        });
    }

    // ==========================================================================
    // Toast Notification System Utility
    // ==========================================================================
    const toastContainer = document.getElementById('toast-container');

    window.showToast = (message, type = 'success') => {
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let iconClass = 'fa-solid fa-circle-info';
        if (type === 'success') iconClass = 'fa-solid fa-circle-check';
        if (type === 'error') iconClass = 'fa-solid fa-triangle-exclamation';

        toast.innerHTML = `
            <span class="toast-icon"><i class="${iconClass}"></i></span>
            <span class="toast-message">${message}</span>
            <span class="toast-close"><i class="fa-solid fa-xmark"></i></span>
        `;

        toastContainer.appendChild(toast);

        // Force reflow and add class to slide-in toast
        toast.offsetHeight;
        toast.classList.add('show');

        // Close on close button click
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            dismissToast(toast);
        });

        // Auto dismiss after 4 seconds
        setTimeout(() => {
            dismissToast(toast);
        }, 4000);
    };

    const dismissToast = (toast) => {
        toast.classList.remove('show');
        // Wait for css animation transition to end before deleting
        toast.addEventListener('transitionend', () => {
            toast.remove();
        });
    };
});
