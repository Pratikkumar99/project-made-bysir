document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const mobileNavMenu = document.querySelector('.mobile-nav-menu');
    const authButtons = document.querySelector('.auth-buttons');

    // Function to update auth button visibility
    function updateAuthButtons() {
        const isLoggedIn = document.querySelector('#profileDropdownWrapper').innerHTML.trim() !== '';
        
        if (isLoggedIn) {
            authButtons.style.display = 'none';

            // Hide mobile auth buttons if logged in
            const mobileAuthButtons = mobileNavMenu.querySelectorAll('.auth-buttons-mobile');
            mobileAuthButtons.forEach(btn => btn.style.display = 'none');
        } else {
            authButtons.style.display = 'flex';
            // Show mobile auth buttons if not logged in
            const mobileAuthButtons = mobileNavMenu.querySelectorAll('.auth-buttons-mobile');
            mobileAuthButtons.forEach(btn => btn.style.display = 'flex');
        }
    }

    // Initial check
    updateAuthButtons();

    // Update when profile dropdown changes
    const observer = new MutationObserver(updateAuthButtons);
    observer.observe(document.querySelector('#profileDropdownWrapper'), {
        childList: true,
        subtree: true
    });

    if (mobileMenuToggle && mobileNavMenu) {
        mobileMenuToggle.addEventListener('click', function() {
            mobileNavMenu.classList.toggle('active');
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!mobileMenuToggle.contains(e.target) && !mobileNavMenu.contains(e.target)) {
                mobileNavMenu.classList.remove('active');
            }
        });

        // Handle mobile auth button clicks
        const mobileLoginBtn = mobileNavMenu.querySelector('.login-btn');
        const mobileSignupBtn = mobileNavMenu.querySelector('.signup-btn');
        authButtons.style.display="none";
        if (mobileLoginBtn) {
            
            mobileLoginBtn.addEventListener('click', function() {
                window.location.href = '/login.html';
                mobileNavMenu.classList.remove('active');
            });
        }

        if (mobileSignupBtn) {
            mobileSignupBtn.addEventListener('click', function() {
                window.location.href = '/signup.html';
                mobileNavMenu.classList.remove('active');
            });
        }
    }
});
