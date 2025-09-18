const elements = {
  // Form elements
  text: document.getElementById("text"),
  language: document.getElementById("language"),
  style: document.getElementById("style"),
  videoAssets: document.getElementById("video_assets"),
  resolution: document.getElementById("resolution"),
  compression: document.getElementById("compression"),
  noOfWords: document.getElementById("nanoworlds"),
  fontSize: document.getElementById("font_size"),
  animation: document.getElementById("animation"),
  showProgressBar: document.getElementById("show_progress_bar"),
  watermark: document.getElementById("watermark"),
  colorText1: document.getElementById("color_text1"),
  colorText1Hex: document.getElementById("color_text1_hex"),
  colorText2: document.getElementById("color_text2"),
  colorText2Hex: document.getElementById("color_text2_hex"),
  colorBg: document.getElementById("color_bg"),
  colorBgHex: document.getElementById("color_bg_hex"),
  positionY: document.getElementById("position_y"),
  positionYValue: document.getElementById("position_y_value"),
  videoType: document.getElementById("video_type"),
  transcriptionFormat: document.getElementById("transcription_format"),
  videoSource: document.getElementById("videoSource"),

  // Action elements
  generateBtn: document.getElementById("generate-btn"),
  downloadBtn: document.getElementById("download-btn"),
  toggleAdvanced: document.getElementById("toggle-advanced"),
  advancedContent: document.getElementById("advanced-content"),

  // Display elements
  spinner: document.getElementById("spinner"),
  progressContainer: document.getElementById("progress-container"),
  progress: document.getElementById("progress"),
  progressText: document.getElementById("progress-text"),
  responseContainer: document.getElementById("response-container"),
  previewSection: document.getElementById("preview-section"),
  previewPlaceholder: document.getElementById("preview-placeholder"),
  videoPlayer: document.getElementById("video-player"),
  videoControls: document.getElementById("video-controls"),
  videoSource: document.getElementById("videoSource"),

  // History elements
  historyList: document.getElementById("history-list"),
  historyBadge: document.getElementById("history-badge"),
  tabs: document.querySelectorAll(".tab"),
  tabContents: document.querySelectorAll(".tab-content"),
};

// State management
const state = {
  generationHistory: [],
  currentVideo: null,
  isGenerating: false,
  advancedSettingsVisible: false,
  pollingInterval: null // To keep track of the polling timer
};

document.addEventListener("DOMContentLoaded", function () {
  // Initialize elements
  const elements = {
    // Main UI elements
    generateBtn: document.getElementById('generate-btn'),
    darkModeToggle: document.getElementById('darkModeToggle'),
    themeIcon: document.getElementById('themeIcon'),
    
    // Tab and navigation
    tabs: document.querySelectorAll('.tab'),
    tabContents: document.querySelectorAll('.tab-content'),
    historyTab: document.querySelector('[data-tab="history"]'),
    generatorTab: document.querySelector('[data-tab="generator"]'),
    
    // History section
    historyList: document.getElementById('history-list'),
    historyContainer: document.querySelector('.history-container'),
    historyBadge: document.querySelector('.history-badge'),
    
    // Video player and preview
    videoContainer: document.getElementById('video-container'),
    videoPlayer: document.getElementById('video-player'),
    
    // Progress indicators
    spinner: document.getElementById('spinner'),
    progress: document.getElementById('progress'),
    progressText: document.getElementById('progress-text'),
    progressContainer: document.querySelector('.progress-container'),
    
    // Buttons and actions
    downloadBtn: document.getElementById('download-btn'),
    toggleAdvanced: document.getElementById('toggle-advanced'),
    
    // Form elements
    advancedContent: document.getElementById('advanced-content'),
    advancedSettings: document.getElementById('advanced-settings'),
    
    // FAQ and help
    faqQuestions: document.querySelectorAll('.faq-question'),
    
    // Form inputs
    text: document.getElementById('text'),
    language: document.getElementById('language'),
    style: document.getElementById('style'),
    animation: document.getElementById('animation'),
    showProgressBar: document.getElementById('show-progress-bar'),
    watermark: document.getElementById('watermark')
  };

  // Check if required elements exist
  if (!elements.generateBtn || !elements.darkModeToggle || !elements.tabs) {
    console.error("Required elements not found");
    return;
  }
  
  // Ensure all elements are properly initialized
  elements.historyContainer = elements.historyContainer || document.querySelector('.history-container');
  elements.videoContainer = elements.videoContainer || document.getElementById('video-container');
  elements.videoPlayer = elements.videoPlayer || document.getElementById('video-player');
  elements.spinner = elements.spinner || document.getElementById('spinner');
  elements.progress = elements.progress || document.getElementById('progress');
  elements.progressText = elements.progressText || document.getElementById('progress-text');
  elements.progressContainer = elements.progressContainer || document.querySelector('.progress-container');
  elements.downloadBtn = elements.downloadBtn || document.getElementById('download-btn');
  
  // Initialize state
  state.isGenerating = false;

  // Initialize UI state
  if (elements.generateBtn) {
    elements.generateBtn.disabled = false;
    elements.generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Video';
  }
  if (elements.spinner) elements.spinner.style.display = "none";
  if (elements.progress) elements.progress.style.width = "0%";
  if (elements.progressText) elements.progressText.textContent = "";
  if (elements.videoContainer) elements.videoContainer.style.display = "none";
  if (elements.downloadBtn) elements.downloadBtn.style.display = "none";

  // Generate video function
  async function generateVideo() {
    if (state.isGenerating) return;

    if (!elements.text.value.trim()) {
      showError('Please enter some text to generate a video');
      return;
    }

    state.isGenerating = true;
    elements.generateBtn.disabled = true;
    elements.generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Starting Job...';
    elements.progressContainer.style.display = 'block';
    elements.progressText.textContent = 'Sending request to the server...';
    elements.progress.style.width = '5%';
    elements.videoControls.style.display = 'none';
    elements.videoPlayer.style.display = 'none';
    elements.previewPlaceholder.style.display = 'flex';

    try {
      const requestData = {
        text: elements.text.value.trim(),
        language: elements.language.value,
        style: elements.style.value,
        video_assets: elements.videoAssets.value,
        resolution: elements.resolution.value,
        compression: elements.compression.value,
        no_of_words: elements.noOfWords.value,
        font_size: elements.fontSize.value,
        animation: elements.animation.checked,
        show_progress_bar: elements.showProgressBar.checked,
        watermark: elements.watermark.checked,
        color_text1: elements.colorText1.value,
        color_text2: elements.colorText2.value,
        color_bg: elements.colorBg.value,
        position_y: elements.positionY.value,
        video_type: elements.videoType.value,
        transcription_format: elements.transcriptionFormat.value,
        videoSource: elements.videoSource.value,
      };

      // Use the Netlify function as the proxy
      const response = await fetch('/.netlify/functions/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      });

      if (response.status !== 202) { // 202 Accepted is the expected success response
          const errorData = await response.json();
          throw new Error(errorData.message || `Server returned status ${response.status}`);
      }

      const data = await response.json();

      if (data.jobId) {
        // Start polling for the video status
        pollForVideoStatus(data.jobId);
      } else {
        throw new Error("Server did not return a job ID.");
      }

    } catch (error) {
      console.error('Error starting video generation:', error);
      showError(`Failed to start job: ${error.message}`);
      resetGenerationState();
    }
  }

  /**
   * Polls the backend to check the status of the video generation job.
   * @param {string} jobId - The ID of the job to poll.
   */
  function pollForVideoStatus(jobId) {
      elements.generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
      elements.progressText.textContent = 'Video is generating in the background. Please wait...';
      elements.progress.style.width = '25%';

      state.pollingInterval = setInterval(async () => {
          try {
              // Use the Netlify function as the proxy for status checks
              const response = await fetch(`/.netlify/functions/generate-video?jobId=${jobId}`, {
                  method: 'GET'
              });

              if (!response.ok) {
                  throw new Error(`Server error while polling: ${response.status}`);
              }

              const data = await response.json();

              if (data.status === 'completed') {
                  clearInterval(state.pollingInterval);
                  state.pollingInterval = null;
                  elements.progressText.textContent = 'Video generation complete!';
                  elements.progress.style.width = '100%';
                  
                  displayGeneratedVideo(data.videoUrl);
                  saveToHistory({ text: elements.text.value }, data);
                  resetGenerationState();

              } else if (data.status === 'failed') {
                  clearInterval(state.pollingInterval);
                  state.pollingInterval = null;
                  throw new Error(data.error || "Video generation failed on the server.");
              }
              // If status is 'processing', we just let the interval run again
              // You could update a progress bar here if the backend provided progress info
              
          } catch (error) {
              clearInterval(state.pollingInterval);
              state.pollingInterval = null;
              console.error('Polling failed:', error);
              showError(error.message);
              resetGenerationState();
          }
      }, 5000); // Poll every 5 seconds
  }

  /**
   * Resets the UI and state after a generation attempt.
   */
  function resetGenerationState() {
    state.isGenerating = false;
    if (state.pollingInterval) {
        clearInterval(state.pollingInterval);
        state.pollingInterval = null;
    }

    elements.generateBtn.disabled = false;
    elements.generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Video';
    
    setTimeout(() => {
      elements.progressContainer.style.display = "none";
      elements.progress.style.width = "0%";
      elements.progressText.textContent = "Preparing generation...";
    }, 2000);
  }

  /**
   * Displays the final generated video.
   * @param {string} videoUrl - The URL of the generated video.
   */
  function displayGeneratedVideo(videoUrl) {
      state.currentVideo = videoUrl;
      elements.previewPlaceholder.style.display = 'none';
      elements.videoPlayer.style.display = 'block';
      elements.videoPlayer.innerHTML = `
          <video controls autoplay style="width: 100%; border-radius: 8px;">
              <source src="${videoUrl}" type="video/mp4">
              Your browser does not support the video tag.
          </video>
      `;
      elements.downloadBtn.href = videoUrl;
      elements.videoControls.style.display = 'flex';
  }

  // Add event listeners only if elements exist
  if (elements.generateBtn) {
    elements.generateBtn.addEventListener('click', generateVideo);
  }

  if (elements.downloadBtn) {
    elements.downloadBtn.addEventListener('click', downloadVideo);
  }

  if (elements.tabs) {
    elements.tabs.forEach((tab) => {
      if (tab) {
        tab.addEventListener("click", () => switchTab(tab.dataset.tab));
      }
    });
  }

  if (elements.toggleAdvanced) {
    elements.toggleAdvanced.addEventListener("click", toggleAdvancedSettings);
  }

  // FAQ dropdown functionality
  const faqQuestions = document.querySelectorAll('.faq-question');
  if (faqQuestions) {
    faqQuestions.forEach((question) => {
      question.addEventListener("click", (e) => {
        e.preventDefault();
        const faqCard = question.closest('.faq-card');
        if (faqCard) {
          // Close all other open FAQs
          document.querySelectorAll('.faq-card.active').forEach((card) => {
            if (card !== faqCard) {
              card.classList.remove('active');
            }
          });
          
          // Toggle this FAQ
          faqCard.classList.toggle('active');
        }
      });
    });
  } else {
    console.warn('FAQ questions not found');
  }

  // Initialize history
  initializeHistory();
  setupEventListeners();

  // Initialize word count display
  updateWordCountDisplay();

  // Initialize dark mode
  const darkModeToggle = document.getElementById('darkModeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const isDark = localStorage.getItem('theme') === 'dark';
  
  if (darkModeToggle && themeIcon) {
    document.body.classList.toggle('dark-mode', isDark);
    themeIcon.classList.toggle('fa-moon', !isDark);
    themeIcon.classList.toggle('fa-sun', isDark);
    
    darkModeToggle.addEventListener('click', () => {
      const isCurrentlyDark = document.body.classList.contains('dark-mode');
      document.body.classList.toggle('dark-mode', !isCurrentlyDark);
      themeIcon.classList.toggle('fa-moon', isCurrentlyDark);
      themeIcon.classList.toggle('fa-sun', !isCurrentlyDark);
      localStorage.setItem('theme', isCurrentlyDark ? 'light' : 'dark');
    });
  }
  // Check if user is logged in
  const token = localStorage.getItem("token");
  const isLoggedIn = !!token;
  const user = localStorage.getItem("user");
  const userId = user ? user.id || user : null;

  console.log("Initial user data:", { isLoggedIn, user });

  // Update UI based on login status
  updateUIForLoginStatus(isLoggedIn);

  // Set up event listeners
  setupEventListeners();

  // Initialize the app only if elements exist
  if (
    document.getElementById("text") &&
    document.getElementById("generate-btn")
  ) {
    init();
  }

  // Add event listeners only if elements exist
  const loginBtn = document.querySelector(".login-btn");
  const signupBtn = document.querySelector(".signup-btn");
  const faqContainer = document.getElementById("faqcontainer");
  const dropdownButton = document.querySelector(".faq-btn");
  const dropdownMenu = document.getElementById("faq-content");

  if (loginBtn) {
    loginBtn.addEventListener("click", function () {
      window.location.href = "/login.html";
    });
  }

  if (signupBtn) {
    signupBtn.addEventListener("click", function () {
      window.location.href = "/signup.html";
    });
  }

  if (faqContainer && dropdownMenu) {
    faqContainer.addEventListener("click", function () {
      dropdownMenu.classList.toggle("hidden");
    });
  }

  if (dropdownButton && dropdownMenu) {
    dropdownButton.addEventListener("click", function (e) {
      e.stopPropagation();
      dropdownMenu.style.display =
        dropdownMenu.style.display === "none" ? "block" : "none";
    });

    document.addEventListener("click", function () {
      dropdownMenu.style.display = "none";
    });

    dropdownMenu.addEventListener("click", function (e) {
      e.stopPropagation();
    });
  }

  // Dark mode toggle functionality
  const toggleBtn = document.getElementById("darkModeToggle");
  const icon = document.getElementById("themeIcon");

  // Load saved theme
  if (toggleBtn && icon) {
    const isDark = localStorage.getItem("theme") === "dark";
    if (isDark) {
      document.body.classList.add("dark-mode");
      icon.classList.replace("fa-moon", "fa-sun");
    }
  }

  // Set active nav item
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach((item) => {
    item.addEventListener("click", function () {
      navItems.forEach((i) => i.classList.remove("active"));
      this.classList.add("active");
    });
  });
});

function updateUIForLoginStatus(isLoggedIn) {
  console.log('Updating UI for login status:', isLoggedIn);
  
  // Get all auth button elements - using more specific selectors
  const desktopAuthButtons = document.querySelector('.auth-buttons');
  const mobileAuthButtons = document.querySelector('.auth-buttons-mobile');
  const profileWrapper = document.getElementById('profileDropdownWrapper');
  const mobileProfileWrapper = document.getElementById('mobileProfileDropdownWrapper') || profileWrapper;
  const historyTab = document.querySelector('[data-tab="history"]');
  
  // console.log('Found elements:', {
  //   desktopAuthButtons,
  //   mobileAuthButtons,
  //   profileWrapper,
  //   mobileProfileWrapper,
  //   historyTab
  // });

  // Get user info
  let userData = { email: "Guest" };
  try {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      userData = typeof userStr === 'string' && userStr.startsWith('{') 
        ? JSON.parse(userStr) 
        : { email: userStr };
    }
  } catch (e) {
    console.error("Error parsing user data:", e);
  }

  // Toggle 'logged-in' class on body based on login status
  document.body.classList.toggle('logged-in', isLoggedIn);
  
  if (isLoggedIn) {
    console.log('User is logged in, hiding auth buttons');
    
    // Hide all auth buttons if they exist
    if (desktopAuthButtons) {
      desktopAuthButtons.style.display = "none";
      desktopAuthButtons.style.visibility = "hidden";
      desktopAuthButtons.style.opacity = "0";
      //console.log('Hidden desktop auth buttons');
    }
    
    if (mobileAuthButtons) {
      mobileAuthButtons.style.display = "none";
      mobileAuthButtons.style.visibility = "hidden";
      mobileAuthButtons.style.opacity = "0";
      //console.log('Hidden mobile auth buttons');
    }
    
    // Show history tab if it exists
    if (historyTab) {
      historyTab.style.display = "block";
      //console.log('Showing history tab');
    }
    
    // Get display email/name
    const displayName = userData.name || userData.email || "Guest";
    
    const profileHtml = `
      <div class="profile-container">
        <button class="btn-profile faq-btn" onclick="toggleDropdown()">
          ${displayName.charAt(0).toUpperCase()}
        </button>
        <div id="profileDropdown" class="dropdown hidden">
          <p class="dropdown-email">${userData.email || "Guest"}</p>
          <a href="pricing.html" class="upgrade">Upgrade your plan</a>
          <button onclick="logout()" class="btn-logout faq-btn">
            <i class="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </div>
    `;

    // Update profile sections
    if (profileWrapper) {
      profileWrapper.innerHTML = profileHtml;
      //console.log('Updated desktop profile');
    }
    
    if (mobileProfileWrapper && mobileProfileWrapper !== profileWrapper) {
      mobileProfileWrapper.innerHTML = profileHtml;
      //console.log('Updated mobile profile');
    }
  } else {
    console.log('User is not logged in, showing auth buttons');
    
    // Show auth buttons if they exist
    if (desktopAuthButtons) {
      desktopAuthButtons.style.display = "flex";
      //console.log('Showing desktop auth buttons');
    }
    
    if (mobileAuthButtons) {
      mobileAuthButtons.style.display = "flex";
      //console.log('Showing mobile auth buttons');
    }

    // Clear profile sections
    if (profileWrapper) {
      profileWrapper.innerHTML = "";
      //console.log('Cleared desktop profile');
    }
    
    if (mobileProfileWrapper && mobileProfileWrapper !== profileWrapper) {
      mobileProfileWrapper.innerHTML = "";
      //console.log('Cleared mobile profile');
    }

    // Hide history tab for non-logged in users
    if (historyTab) {
      historyTab.style.display = "none";
      //console.log('Hiding history tab');
    }
  }
}

//
// Dark mode toggle functionality
document.addEventListener("DOMContentLoaded", function () {
  // Set active nav item
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach((item) => {
    item.addEventListener("click", function () {
      navItems.forEach((i) => i.classList.remove("active"));
      this.classList.add("active");
    });
  });

  // Login button functionality
  document.querySelector(".login-btn").addEventListener("click", function () {
    // Your login logic here
    window.location.href = "/login.html";
  });

  // Signup button functionality
  document.querySelector(".signup-btn").addEventListener("click", function () {
    // Your signup logic here
    window.location.href = "/signup.html";
  });
});

//
document.querySelectorAll("#faq-content [aria-controls]").forEach((button) => {
  button.addEventListener("click", () => {
    const answer = document.getElementById(
      button.getAttribute("aria-controls")
    );
    const isExpanded = button.getAttribute("aria-expanded") === "true";
    answer.hidden = isExpanded;
    button.setAttribute("aria-expanded", !isExpanded);
  });
});

// JavaScript for testimonial slider functionality
document.addEventListener("DOMContentLoaded", function () {
  // Testimonial elements
  const testimonialText = document.querySelector(".testimonial-text");
  const testimonialAuthor = document.querySelector(".author");
  const ratingStars = document.querySelector(".rating");
  const prevBtn = document.querySelector(".prev-btn");
  const nextBtn = document.querySelector(".next-btn");

  let currentIndex = 0;

  function showTestimonial(index) {
    const testimonial = testimonials[index];
    testimonialText.textContent = `"${testimonial.text}"`;
    testimonialAuthor.textContent = `- ${testimonial.author}`;

    // Update stars
    ratingStars.innerHTML = "";
    for (let i = 0; i < testimonial.rating; i++) {
      const star = document.createElement("span");
      star.className = "star";
      star.textContent = "★";
      ratingStars.appendChild(star);
    }
  }

  // Navigation buttons
  prevBtn?.addEventListener("click", () => {
    currentIndex =
      (currentIndex - 1 + testimonials.length) % testimonials.length;
    showTestimonial(currentIndex);
  });

  nextBtn?.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % testimonials.length;
    showTestimonial(currentIndex);
  });

  if (testimonialText && testimonials?.length > 0) {
    showTestimonial(currentIndex);
  }
  // FAQ container handling
  const faqContainer = document.getElementById("faqcontainer");
  const faqContent = document.getElementById("faq-content");
  const dropdownButton = document.querySelector(".faq-btn");

  if (faqContainer && faqContent && dropdownButton) {
    // Toggle dropdown on button click
    dropdownButton.addEventListener("click", function (e) {
      e.stopPropagation();
      faqContent.classList.toggle("hidden");
    });

    // Hide dropdown when clicking anywhere else on the page
    document.addEventListener("click", function (e) {
      if (!faqContainer.contains(e.target)) {
        faqContent.classList.add("hidden");
      }
    });
  } else {
    // If elements don't exist, log a warning instead of throwing errors
    if (!faqContainer) console.warn("FAQ container not found");
    if (!faqContent) console.warn("FAQ content not found");
    if (!dropdownButton) console.warn("Dropdown button not found");
  }

  // Remove duplicate dropdown handlers
  if (dropdownButton) {
    dropdownButton.addEventListener("click", function (e) {
      e.stopPropagation();
      if (faqContent) {
        faqContent.classList.toggle("hidden");
      }
    });
  }

  // Profile dropdown logic
  if (localStorage.getItem("dashboard") === "true") {
    const container = document.getElementById("profileDropdownWrapper");
    const username = localStorage.getItem("username");
    const email = localStorage.getItem("email");

    if (container && username && email) {
      container.innerHTML = `
        <div class="profile-container">
          <button class="profile-btn" onclick="toggleDropdown()">${(
            username[0] + username[username.length - 1]
          ).toUpperCase()}</button>
          <p id="username">Welcome, ${username}</p>
          <div id="profileDropdown" class="dropdown dropdown-email hidden">
            <p id="email">${email}</p>
            <a href="#" onclick="logout()" class="">Logout</a>
          </div>
        </div>
      `;
    } else {
      const loginBtn = document.getElementById("login-btn");
      loginBtn.classList.remove("hidden");
      container.innerHTML = `
        <div class="profile-container">
          <button class="profile-btn" onclick="toggleDropdown()">${(
            username[0] + username[username.length - 1]
          ).toUpperCase()}</button>
          <p id="username">Welcome, ${username}</p>
          <div id="profileDropdown" class="dropdown dropdown-email hidden">
            <p id="email">${email}</p>
            <a href="#" onclick="logout()">Logout</a>
          </div>
        </div>
      `;
    }
  }
});
//testimonial slider functionality

function toggleDropdown() {
  document.getElementById("profileDropdown").classList.toggle("hidden");
}

function dropdownFaq() {
  document.getElementById("profileDropdown").classList.toggle("dropdown-faq");
}
function login() {
  window.location.href = "login.html";
}
function showContent(type) {
  const section = document.getElementById("infoSection");
  section.classList.remove("hidden");
  section.innerHTML = contentData[type] || "<p>Content not found.</p>";

  // Smooth scroll into view
  section.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

document.addEventListener("click", function (event) {
  const dropdown = document.getElementById("profileDropdown");
  const button = document.querySelector(".profile-btn");

  if (
    dropdown &&
    button &&
    !button.contains(event.target) &&
    !dropdown.contains(event.target)
  ) {
    dropdown.classList.add("hidden");
  }
});

// Initialize the app
function init() {
  // Initialize history from localStorage
  try {
    state.generationHistory =
      JSON.parse(localStorage.getItem("videoGenerationHistory")) || [];
  } catch (error) {
    console.error("Error loading history:", error);
    state.generationHistory = [];
  }

  // Setup event listeners
  setupEventListeners();
  updateToggleLabels();

  // Initialize history UI
  initializeHistory();

  // Style the preview placeholder
  const previewPlaceholder = document.getElementById("preview-placeholder");
  if (previewPlaceholder) {
    previewPlaceholder.style.cssText = `
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 20px;
        padding: 40px;
        background-color:rgb(210, 210, 218);
        border-radius: 12px;
        text-align: center;
      `;

    // Style the icon
    const icon = previewPlaceholder.querySelector(".fas.fa-video");
    if (icon) {
      icon.style.cssText = `
          font-size: 48px;
          color: #4361ee;
          margin-bottom: 10px;
        `;
    }

    // Style the text container
    const textContainer = previewPlaceholder.querySelector("div");
    if (textContainer) {
      textContainer.style.cssText = `
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        `;
    }

    // Style the heading
    const heading = previewPlaceholder.querySelector("h3");
    if (heading) {
      heading.style.cssText = `
          font-size: 24px;
          color: #333;
          margin: 0;
        `;
    }
  }
}

// Set up event listeners
function setupEventListeners() {
  // Toggle switches
  elements.animation.addEventListener("change", updateToggleLabels);
  elements.showProgressBar.addEventListener("change", updateToggleLabels);
  elements.watermark.addEventListener("change", updateToggleLabels);

  // Delete all history button
  const deleteAllBtn = document.getElementById('delete-all-history');
  if (deleteAllBtn) {
    deleteAllBtn.addEventListener('click', deleteAllHistory);
  }

  // Color pickers
  elements.colorText1.addEventListener("input", updateColorText);
  elements.colorText2.addEventListener("input", updateColorText);
  elements.colorBg.addEventListener("input", updateColorText);

  // Text position slider
  elements.positionY.addEventListener("input", updatePositionYValue);

  // Generate video function
  async function generateVideo() {
    if (!elements.text.value.trim()) {
      showNotification('Please enter some text to generate a video');
      return;
    }

    try {
      // Show loading state
      elements.generateBtn.disabled = true;
      elements.generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
      
      // Reset previous state
      resetGenerationState();
      
      // Show progress container
      if (elements.progressContainer) {
        elements.progressContainer.style.display = 'block';
      }
      
      // Get form data
      const formData = new FormData();
      formData.append('text', elements.text.value);
      formData.append('language', elements.language.value);
      formData.append('style', elements.style.value);
      // Add other form fields as needed
      
      // Make API call to generate video
      const response = await fetch('/.netlify/functions/generate-video', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Handle successful response
      if (data.videoUrl) {
        // Display the generated video
        displayVideoOnly(data.videoUrl);
        
        // Add to history
        const newItem = {
          id: Date.now().toString(),
          text: elements.text.value,
          videoUrl: data.videoUrl,
          timestamp: new Date().toISOString(),
          settings: {
            language: elements.language.value,
            style: elements.style.value
          }
        };
        
        // Add to history and update UI
        state.generationHistory.unshift(newItem);
        localStorage.setItem('videoGenerationHistory', JSON.stringify(state.generationHistory));
        renderHistory();
        updateHistoryBadge();
        
        showNotification('Video generated successfully!');
      }
      
    } catch (error) {
      console.error('Error generating video:', error);
      showError('Failed to generate video. Please try again.');
    } finally {
      // Reset button state
      if (elements.generateBtn) {
        elements.generateBtn.disabled = false;
        elements.generateBtn.innerHTML = 'Generate Video';
      }
    }
  }
  
  // Generate button
  elements.generateBtn.addEventListener("click", generateVideo);

  // Download button
  elements.downloadBtn.addEventListener("click", downloadVideo);

  // Tab switching
  elements.tabs.forEach((tab) => {
    tab.addEventListener("click", () => switchTab(tab.dataset.tab));
  });

  // Advanced settings toggle
  elements.toggleAdvanced.addEventListener("click", toggleAdvancedSettings);
}

// Update toggle labels
function updateToggleLabels() {
  document.getElementById("animation-label").textContent = elements.animation
    .checked
    ? "Enabled"
    : "Disabled";
  document.getElementById("progress-bar-label").textContent = elements
    .showProgressBar.checked
    ? "Enabled"
    : "Disabled";
  document.getElementById("watermark-label").textContent = elements.watermark
    .checked
    ? "Enabled"
    : "Disabled";
}

// Update color text inputs
function updateColorText(e) {
  const colorInput = e.target;
  const textInput = document.getElementById(`${colorInput.id}_hex`);
  textInput.value = colorInput.value;
}

// Update position Y value display
function updatePositionYValue() {
  elements.positionYValue.textContent = `${elements.positionY.value}%`;
}

// Update history badge count
function updateHistoryBadge() {
  const token = localStorage.getItem("token");
  const isLoggedIn = !!token;

  if (!isLoggedIn || !elements.historyBadge) {
    return;
  }

  const count = state.generationHistory.length;
  // Update badge visibility and content
  if (count > 0) {
    elements.historyBadge.style.display = "flex";
    elements.historyBadge.textContent = count;

    // Add pulse animation
    elements.historyBadge.classList.add("badge-pulse");

    // Remove pulse animation after 3 seconds
    setTimeout(() => {
      elements.historyBadge.classList.remove("badge-pulse");
    }, 3000);
  } else {
    elements.historyBadge.style.display = "none";
  }
}

// Switch between tabs
function switchTab(tabId) {
  elements.tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === tabId);
  });

  elements.tabContents.forEach((content) => {
    content.classList.toggle("active", content.id === `${tabId}-tab`);
  });
}

// Setup advanced settings toggle
function setupAdvancedSettings() {
  // Set initial state
  elements.advancedContent.style.maxHeight = `${elements.advancedContent.scrollHeight}px`;

  if (!state.advancedSettingsVisible) {
    elements.toggleAdvanced.classList.add("collapsed");
    elements.advancedContent.classList.add("collapsed");
  }
}

// Toggle advanced settings visibility
function toggleAdvancedSettings() {
  state.advancedSettingsVisible = !state.advancedSettingsVisible;

  if (state.advancedSettingsVisible) {
    elements.advancedContent.style.maxHeight = `${elements.advancedContent.scrollHeight}px`;
    setTimeout(() => {
      elements.advancedContent.classList.remove("collapsed");
      elements.toggleAdvanced.classList.remove("collapsed");
    }, 10);
  } else {
    elements.advancedContent.style.maxHeight = `${elements.advancedContent.scrollHeight}px`;
    setTimeout(() => {
      elements.advancedContent.style.maxHeight = "0";
    }, 10);
    elements.advancedContent.classList.add("collapsed");
    elements.toggleAdvanced.classList.add("collapsed");
  }
}

// Update initializeHistory function
        // Add sample data for demonstration
      function addSampleData() {
        // Only add sample data if there's no existing history
        if (!localStorage.getItem('videoGenerationHistory')) {
          const sampleData = [
            {
              id: 'sample1',
              text: 'This is a sample generated video',
              videoUrl: 'https://example.com/sample1.mp4',
              timestamp: new Date().toISOString(),
              settings: {
                language: 'en',
                style: 'default'
              }
            },
            {
              id: 'sample2',
              text: 'Another sample video',
              videoUrl: 'https://example.com/sample2.mp4',
              timestamp: new Date(Date.now() - 86400000).toISOString(), // Yesterday
              settings: {
                language: 'es',
                style: 'professional'
              }
            }
          ];
          
          state.generationHistory = sampleData;
          localStorage.setItem('videoGenerationHistory', JSON.stringify(sampleData));
          renderHistory();
          updateHistoryBadge();
        }
      }

      // Initialize the application
      document.addEventListener('DOMContentLoaded', function() {
        initializeHistory();
        setupEventListeners();
        addSampleData(); // For demonstration only
      });

      // Update history count display
      function updateHistoryCount() {
        const count = state.generationHistory.length;
        const countElement = document.getElementById('history-count');
        if (countElement) {
          countElement.textContent = count;
        }
        
        // Show/hide empty message
        const emptyMessage = document.querySelector('.empty-message');
        if (emptyMessage) {
          emptyMessage.style.display = count > 0 ? 'none' : 'block';
        }
      }
      
      // Show empty history message
      function showEmptyMessage() {
          const emptyMessage = document.createElement('p');
          emptyMessage.className = 'empty-message';
          emptyMessage.textContent = 'No generation history yet. Create your first video to see it here.';
          emptyMessage.style.display = 'block';
          
          if (elements.historyList) {
              elements.historyList.innerHTML = '';
              elements.historyList.appendChild(emptyMessage);
          }
          updateHistoryCount();
      }

      // Initialize history from localStorage
      function initializeHistory() {
          try {
              const historyData = localStorage.getItem('videoGenerationHistory');
              if (historyData) {
                  state.generationHistory = JSON.parse(historyData);
                  renderHistory();
                  updateHistoryCount();
              } else {
                  showEmptyMessage();
              }
          } catch (error) {
              console.error('Error loading history:', error);
              showEmptyMessage();
          }
      }


  // Create history list if it doesn't exist
  if (!elements.historyList) {
    elements.historyList = document.createElement("div");
    elements.historyList.id = "history-list";
    historyContainer.appendChild(elements.historyList);
  }

  // Show history tab for logged in users
  const historyTab = document.querySelector('[data-tab="history"]');
  if (historyTab) {
    historyTab.style.display = "";
    if (historyContainer) {
      historyContainer.style.display = "";
    }
  }

  // Fetch user-specific history from server
  fetchUserHistory(userId);

// Update fetchUserHistory function
function fetchUserHistory() {
  try {
    const localHistory = JSON.parse(localStorage.getItem("localHistory") || "[]");
    state.generationHistory = localHistory;
    updateHistoryBadge();
    renderHistory();
  } catch (error) {
    console.error("Error loading history from localStorage:", error);
    state.generationHistory = [];
    updateHistoryBadge();
    renderHistory();
  }
}

// Render history items
function renderHistory() {
  if (!state.generationHistory || state.generationHistory.length === 0) {
      showEmptyMessage();
      return;
  }

  state.historyElement.innerHTML = '';
  
  state.generationHistory.forEach((item, index) => {
      const historyItem = createHistoryItem(item, index);
      state.historyElement.appendChild(historyItem);
  });
}

// Create a history item element
function createHistoryItem(item, index) {
  const historyItem = document.createElement('div');
  historyItem.className = 'history-item';
  
  const date = new Date(item.date).toLocaleString();
  const text = item.text || (item.request && item.request.text) || 'No text available';
  const truncatedText = text.length > 100 ? text.substring(0, 100) + '...' : text;
  const status = (item.status || (item.response && item.response.status) || 'success').toLowerCase();
  
  historyItem.innerHTML = `
      <div class="history-header">
          <span class="history-date">${date}</span>
          <span class="badge ${status === 'success' ? 'badge-success' : 'badge-danger'}">
              ${status === 'success' ? 'Success' : 'Error'}
          </span>
      </div>
      <div class="history-text">${truncatedText}</div>
      <div class="history-actions">
          <button class="btn btn-view" data-id="${item._id || index}">
              <i class="fas fa-eye"></i> View
          </button>
          <button class="btn btn-download" data-id="${item._id || index}">
              <i class="fas fa-download"></i> Download
          </button>
          <button class="btn btn-delete" data-id="${item._id || index}">
              <i class="fas fa-trash"></i> Delete
          </button>
      </div>
  `;
  
  // Add event listeners
  const viewBtn = historyItem.querySelector('.btn-view');
  const downloadBtn = historyItem.querySelector('.btn-download');
  const deleteBtn = historyItem.querySelector('.btn-delete');
  
  if (viewBtn) viewBtn.addEventListener('click', () => viewHistoryItem(item._id || index));
  if (downloadBtn) downloadBtn.addEventListener('click', () => downloadHistoryVideo(item));
  if (deleteBtn) deleteBtn.addEventListener('click', () => deleteHistoryItem(item._id || index));
  
  return historyItem;
}

// Load history item into form
function loadHistoryItem(id) {
  const item = state.generationHistory.find((i) => i.id.toString() === id);
  if (!item) return;

  // Switch to generator tab
  switchTab("generator");

  // Populate form with history data
  const req = item.request;
  elements.text.value = req.text;
  elements.language.value = req.language;
  elements.style.value = req.style;
  elements.videoAssets.value = req.video_assets;
  elements.resolution.value = req.resolution;
  elements.compression.value = req.compression;
  elements.noOfWords.value = req.no_of_words;
  elements.fontSize.value = req.font_size;
  elements.animation.checked = req.animation;
  elements.showProgressBar.checked = req.show_progress_bar;
  elements.watermark.checked = req.watermark;
  elements.colorText1.value = req.color_text1;
  elements.colorText1Hex.value = req.color_text1;
  elements.colorText2.value = req.color_text2;
  elements.colorText2Hex.value = req.color_text2;
  elements.colorBg.value = req.color_bg;
  elements.colorBgHex.value = req.color_bg;
  elements.positionY.value = req.position_y;
  elements.positionYValue.textContent = `${req.position_y}%`;
  elements.videoType.value = req.video_type;
  elements.transcriptionFormat.value = req.transcription_format;

  // Update toggle labels
  updateToggleLabels();

  // Show the video if available
  if (item.response.video_url) {
    elements.previewPlaceholder.style.display = "none";
    elements.videoPlayer.style.display = "block";
    elements.videoControls.style.display = "flex";

    // Check if video is in local storage
    const videoBlob = localStorage.getItem(`video_${id}`);
    if (videoBlob) {
      // Create blob URL from stored data
      const blob = new Blob([videoBlob], { type: "video/mp4" });
      const videoUrl = URL.createObjectURL(blob);

      // Set up video player with local storage video
      elements.videoPlayer.innerHTML = `
        <video controls style="width: 100%; border-radius: 8px;">
          <source src="${videoUrl}" type="video/mp4">
          Your browser does not support the video tag.
        </video>
      `;
    } else {
      // Set up video player with server URL
      elements.videoPlayer.innerHTML = `
        <video controls style="width: 100%; border-radius: 8px;">
          <source src="${item.response.video_url}" type="video/mp4">
          Your browser does not support the video tag.
        </video>
      `;

      // Download and store video in local storage
      fetch(item.response.video_url)
        .then((response) => response.blob())
        .then((blob) => {
          const reader = new FileReader();
          reader.readAsDataURL(blob);
          reader.onloadend = () => {
            localStorage.setItem(`video_${id}`, reader.result);
          };
        })
        .catch((error) => console.error("Error storing video:", error));
    }

    // Set up download button
    elements.downloadBtn.onclick = (e) => {
      e.preventDefault();
      downloadHistoryVideo(item.response.video_url);
    };

    // Enable generate button
    elements.generateBtn.disabled = false;

    // Store current video URL
    state.currentVideo = item.response.video_url;
  } else {
    elements.previewPlaceholder.style.display = "flex";
    elements.videoPlayer.style.display = "none";
    elements.videoControls.style.display = "none";
  }
}

// View a history item by ID
function viewHistoryItem(id) {
  const item = state.generationHistory.find((item) => item._id === id || item.id === id);
  if (!item) {
    showNotification("Item not found in history");
    return;
  }

  const videoUrl = item.response?.video_url || item.videoUrl;
  if (!videoUrl) {
    showNotification("Video URL not available for this item");
    return;
  }

  state.currentVideo = item;

  if (state.previewPlaceholder) state.previewPlaceholder.style.display = "none";
  if (state.videoPlayer) {
    state.videoPlayer.style.display = "block";
    state.videoPlayer.innerHTML = `
      <video controls style="width: 100%;">
        <source src="${videoUrl}" type="video/mp4">
        Your browser does not support the video tag.
      </video>
    `;
  }

  // Show video controls if available
  if (state.videoControls) state.videoControls.style.display = "flex";
}

// Delete a history item by ID
function deleteHistoryItem(id) {
  if (!confirm("Are you sure you want to delete this item?")) return;

  try {
    // Find the item index
    const itemIndex = state.generationHistory.findIndex((item) => item._id === id || item.id === id);
    if (itemIndex === -1) {
      console.error("Item not found in history");
      return;
    }

    // Store the item before deleting it
    const deletedItem = state.generationHistory[itemIndex];

    // Remove from array
    state.generationHistory.splice(itemIndex, 1);

    // Update localStorage
    localStorage.setItem("videoGenerationHistory", JSON.stringify(state.generationHistory));

    // Update UI
    renderHistory();
    updateHistoryCount();
    
    // Clear preview if the deleted item was being viewed
    if (state.currentVideo && (state.currentVideo._id === id || state.currentVideo.id === id)) {
      clearPreview();
    }
    
    showNotification('Item deleted successfully');
  } catch (error) {
    console.error('Error deleting history item:', error);
    showError('Failed to delete history item');
  }
}

function showLimitModal() {
  const modal = document.createElement("div");
  modal.className = "limit-modal";
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>You've used your free video generation</h3>
      </div>
      <div class="modal-body">
        <p>You have already generated and downloaded your free video. Create unlimited videos by signing up.</p>
        <div class="modal-buttons">
          <button class="btn btn-primary login-btn">Login</button>
          <button class="btn btn-secondary signup-btn">Sign Up</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const loginBtn = modal.querySelector(".login-btn");
  const signupBtn = modal.querySelector(".signup-btn");

  loginBtn.onclick = () => {
    window.location.href = "/login.html";
  };

  signupBtn.onclick = () => {
    window.location.href = "/signup.html";
  };
}

function showSuccessModal() {
  const modal = document.createElement("div");
  modal.className = "success-modal";
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>Video Downloaded Successfully!</h3>
      </div>
      <div class="modal-body">
        <p>You've used your free video generation and download. Create unlimited videos by signing up.</p>
        <div class="modal-buttons">
          <button class="btn btn-primary login-now">Login Now</button>
          <button class="btn btn-secondary signup-now">Sign Up</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const loginNowBtn = modal.querySelector(".login-now");
  const signupNowBtn = modal.querySelector(".signup-now");

  loginNowBtn.onclick = () => {
    window.location.href = "/login.html";
  };

  signupNowBtn.onclick = () => {
    window.location.href = "/signup.html";
  };
}

function logout() {
  // Clear all auth related data
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("guestGenerated");

  // Redirect to login page
  window.location.href = "/login.html";
}

// Create and style download button
function createDownloadButton(videoUrl) {
  const buttonContainer = document.createElement("div");
  buttonContainer.className = "download-button-container";
  buttonContainer.style.cssText = `
          text-align: center;
          margin-top: 20px;
          position: relative;
      `;

  // Create main download button
  const downloadBtn = document.createElement("button");
  downloadBtn.className = "download-btn";
  downloadBtn.innerHTML = `
          <i class="fas fa-download"></i>
          <span>Download Video</span>
      `;
  downloadBtn.style.cssText = `
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin: 10px;
          padding: 12px 24px;
          background: linear-gradient(45deg, #2ecc71, #27ae60);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          box-shadow: 0 4px 15px rgba(46, 204, 113, 0.3);
      `;

  // Add hover and active effects
  downloadBtn.addEventListener("mouseover", () => {
    downloadBtn.style.transform = "translateY(-2px)";
    downloadBtn.style.boxShadow = "0 6px 20px rgba(46, 204, 113, 0.4)";
  });

  downloadBtn.addEventListener("mouseout", () => {
    downloadBtn.style.transform = "translateY(0)";
    downloadBtn.style.boxShadow = "0 4px 15px rgba(46, 204, 113, 0.3)";
  });

  downloadBtn.addEventListener("mousedown", () => {
    downloadBtn.style.transform = "translateY(1px)";
  });

  downloadBtn.addEventListener("mouseup", () => {
    downloadBtn.style.transform = "translateY(-2px)";
  });

  // Add progress bar container
  const progressContainer = document.createElement("div");
  progressContainer.className = "download-progress-container";
  progressContainer.style.cssText = `
          width: 100%;
          height: 4px;
          background-color: rgba(255, 255, 255, 0.3);
          border-radius: 2px;
          position: absolute;
          bottom: 0;
          left: 0;
          display: none;
      `;

  const progressBar = document.createElement("div");
  progressBar.className = "download-progress-bar";
  progressBar.style.cssText = `
          width: 0%;
          height: 100%;
          background-color: #fff;
          border-radius: 2px;
          transition: width 0.3s ease;
      `;

  progressContainer.appendChild(progressBar);
  downloadBtn.appendChild(progressContainer);

  // Add click handler for download with progress
  downloadBtn.onclick = async () => {
    try {
      // Disable button during download
      downloadBtn.disabled = true;
      downloadBtn.style.opacity = "0.8";
      progressContainer.style.display = "block";

      // Start download
      const response = await fetch(videoUrl);
      const contentLength = response.headers.get("content-length");
      const total = parseInt(contentLength, 10);
      const reader = response.body.getReader();
      let received = 0;

      // Create download link
      const chunks = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.length;

        // Update progress bar
        const progress = (received / total) * 100;
        progressBar.style.width = progress + "%";
      }

      // Create blob and trigger download link
      const blob = new Blob(chunks);
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "generated-video.mp4";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      // Show success state
      progressBar.style.width = "100%";
      downloadBtn.innerHTML = `
                  <i class="fas fa-check"></i>
                  <span>Downloaded</span>
              `;
      downloadBtn.style.background = "linear-gradient(45deg, #27ae60, #2ecc71)";

      // Update history if needed
      const historyItem = state.generationHistory.find(
        (item) => item.response.video_url === videoUrl
      );
      if (historyItem) {
        historyItem.downloaded = new Date().toISOString();
        localStorage.setItem(
          "videoGenerationHistory",
          JSON.stringify(state.generationHistory)
        );
        renderHistory();
      }

      // Reset button after 2 seconds
      setTimeout(() => {
        downloadBtn.disabled = false;
        downloadBtn.style.opacity = "1";
        progressContainer.style.display = "none";
        progressBar.style.width = "0%";
        downloadBtn.innerHTML = `
                      <i class="fas fa-download"></i>
                      <span>Download Video</span>
                  `;
        downloadBtn.style.background =
          "linear-gradient(45deg, #2ecc71, #27ae60)";
      }, 2000);
    } catch (error) {
      console.error("Download error:", error);

      // Show error state
      downloadBtn.innerHTML = `
                  <i class="fas fa-exclamation-circle"></i>
                  <span>Download Failed</span>
              `;
      downloadBtn.style.background = "linear-gradient(45deg, #e74c3c, #c0392b)";

      // Reset button after 2 seconds
      setTimeout(() => {
        downloadBtn.disabled = false;
        downloadBtn.style.opacity = "1";
        progressContainer.style.display = "none";
        progressBar.style.width = "0%";
        downloadBtn.innerHTML = `
                      <i class="fas fa-download"></i>
                      <span>Try Again</span>
                  `;
        downloadBtn.style.background =
          "linear-gradient(45deg, #2ecc71, #27ae60)";
      }, 2000);

      showError("Download failed. Please try again.");
    }
  };

  buttonContainer.appendChild(downloadBtn);
  return buttonContainer;
}

// Update displayVideoOnly function
// Add loading state to video element
async function displayVideoOnly(videoUrl) {
  try {
    // Show loading state
    elements.spinner.style.display = "inline-block";
    elements.progress.style.display = "block";
    elements.progressText.textContent = "Loading video...";

    // Create video element
    const video = document.createElement("video");
    video.controls = true;
    video.width = 640;
    video.height = 360;
    video.src = videoUrl;

    // Add video to container
    if (elements.videoContainer) {
      elements.videoContainer.innerHTML = "";
      elements.videoContainer.appendChild(video);
      elements.videoContainer.style.display = "block";
    }

    // Create download button
    const downloadBtn = document.createElement("button");
    downloadBtn.className = "btn btn-primary";
    downloadBtn.innerHTML = "<i class='fas fa-download'></i> Download Video";
    downloadBtn.onclick = () => downloadVideo(videoUrl);

    // Add download button to container
    if (elements.videoContainer) {
      elements.videoContainer.appendChild(downloadBtn);
    }

    // Hide loading state
    elements.spinner.style.display = "none";
    elements.progress.style.display = "none";
    elements.progressText.textContent = "";
  } catch (error) {
    console.error("Error displaying video:", error);
    showError("Failed to display video");
    // Hide loading state on error
    elements.spinner.style.display = "none";
    elements.progress.style.display = "none";
    elements.progressText.textContent = "";
  }
}


// Improved response handler
async function handleResponse(response) {
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`
    );
  }
  return response.json();
}

// Save generation to history
function saveToHistory(requestData, responseData) {
  try {
    const historyItem = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      request: requestData,
      response: responseData,
      videoUrl: responseData.videoUrl, // Ensure videoUrl is at the top level
      status: responseData.error ? 'error' : 'success'
    };
    
    // Add to beginning of history array
    state.generationHistory.unshift(historyItem);
    
    // Save to localStorage
    localStorage.setItem('videoGenerationHistory', JSON.stringify(state.generationHistory));
    
    // Update UI
    renderHistory();
    updateHistoryBadge();
    
    return historyItem;
  } catch (error) {
    console.error('Error saving to history:', error);
    return null;
  }
}

// Enhanced error handling
function handleGenerationError(error, requestData) {
  console.error("Generation error:", error);
  const errorMessage = error.message.includes("Failed to fetch")
    ? "Connection to server failed. Please check your network."
    : error.message;

  showError(errorMessage);
  
  // Only save to history if we have request data
  if (requestData) {
    saveToHistory(requestData, { 
      error: errorMessage,
      status: 'error',
      timestamp: new Date().toISOString()
    });
  }
}

// State reset function
function resetGenerationState() {
  state.isGenerating = false;
  if (state.pollingInterval) {
      clearInterval(state.pollingInterval);
      state.pollingInterval = null;
  }

  elements.generateBtn.disabled = false;
  elements.generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Video';
  
  setTimeout(() => {
    elements.progressContainer.style.display = "none";
    elements.progress.style.width = "0%";
    elements.progressText.textContent = "Preparing generation...";
  }, 2000);
}

// Updated curl command generator
function generateCurlCommand(requestData) {
  const endpoint = "http://localhost:3000/generate-video";
  const formattedData = JSON.stringify(requestData, null, 2)
    .replace(/'/g, "'\\''")
    .replace(/\n/g, "\\n");

  return `curl -X POST '${endpoint}' \\
  -H 'Content-Type: application/json' \\
  -d '${formattedData}'`;
}

function downloadVideo(e) {
  e.preventDefault();

  if (!state.currentVideo) {
    showError("No video available to download");
    return;
  }

  try {
    const link = document.createElement("a");
    link.href = state.currentVideo;
    link.download = `generated-video-${Date.now()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Update download history
    const historyItem = state.generationHistory.find(
      (item) => item.response.video_url === state.currentVideo
    );

    if (historyItem) {
      historyItem.downloaded = new Date().toISOString();
      state.generationHistory = state.generationHistory.map((item) => {
        if (item.response.video_url === state.currentVideo) {
          return { ...item, downloaded: new Date().toISOString() };
        }
        return item;
      });
      updateHistoryBadge();
      renderHistory();
    }
  } catch (error) {
    showError("Download failed. Please try again.");
    console.error("Download error:", error);
  }
}

// Show error message (using the existing notification system)
function showError(message) {
  const notification = document.createElement("div");
  notification.className = "notification error";
  notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background-color: #e74c3c;
    color: white;
    padding: 12px 24px;
    border-radius: 4px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    z-index: 1000;
    opacity: 0;
    transform: translateY(20px);
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 8px;
  `;
  
  notification.innerHTML = `
    <i class="fas fa-exclamation-circle"></i>
    <span>${message}</span>
  `;
  
  document.body.appendChild(notification);
  
  // Trigger animation
  setTimeout(() => {
    notification.style.opacity = "1";
    notification.style.transform = "translateY(0)";
  }, 100);
  
  // Remove notification after 5 seconds
  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform = "translateY(20px)";
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 5000);
}

// Show notification
function showNotification(message) {
  const notification = document.createElement("div");
  notification.className = "notification";
  notification.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background-color: #2ecc71;
      color: white;
      padding: 12px 24px;
      border-radius: 4px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
      z-index: 1000;
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.3s ease;
    `;

  notification.textContent = message;
  document.body.appendChild(notification);

  // Trigger animation
  setTimeout(() => {
    notification.style.opacity = "1";
    notification.style.transform = "translateY(0)";
  }, 100);

  // Remove notification after 3 seconds
  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform = "translateY(20px)";
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

// Add downloadHistoryVideo function
async function downloadHistoryVideo(videoUrl) {
  try {
    // Show loading state on the button
    const button = event.target.closest("button");
    const originalContent = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Downloading...';

    // Start download
    const response = await fetch(videoUrl);
    if (!response.ok) throw new Error("Download failed");

    const blob = await response.blob();
    const downloadUrl = URL.createObjectURL(blob);

    // Create and trigger download link
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = `video-${Date.now()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Cleanup
    URL.revokeObjectURL(downloadUrl);

    // Show success state
    button.innerHTML = '<i class="fas fa-check"></i> Downloaded';
    button.style.backgroundColor = "#2ecc71";

    // Reset button after 2 seconds
    setTimeout(() => {
      button.disabled = false;
      button.innerHTML = originalContent;
      button.style.backgroundColor = "";
    }, 2000);
  } catch (error) {
    console.error("Download error:", error);

    // Show error state on button
    const button = event.target.closest("button");
    button.innerHTML = `
      <i class="fas fa-exclamation-circle"></i>
      <span>Failed</span>
    `;
    button.style.backgroundColor = "#e74c3c";

    // Reset button after 2 seconds
    setTimeout(() => {
      button.disabled = false;
      button.innerHTML = `
        <i class="fas fa-download"></i>
        <span>Try Again</span>
      `;
      button.style.backgroundColor = "";
    }, 2000);

    showError("Download failed. Please try again.");
  }
}

const toggleBtn = document.getElementById("darkModeToggle");
const icon = document.getElementById("themeIcon");

// Load saved theme
window.addEventListener("DOMContentLoaded", () => {
  const isDark = localStorage.getItem("theme") === "dark";
  if (isDark) {
    document.body.classList.add("dark-mode");
    icon.classList.replace("fa-moon", "fa-sun");
  }
});

toggleBtn.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");

  icon.classList.replace(
    isDark ? "fa-moon" : "fa-sun",
    isDark ? "fa-sun" : "fa-moon"
  );
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// Initialize the app
init();

// Make functions available globally for history item actions
window.loadHistoryItem = loadHistoryItem;
window.deleteHistoryItem = deleteHistoryItem;
window.downloadHistoryVideo = downloadHistoryVideo;

// Add modal styles
const modalStyles = document.createElement("style");
modalStyles.textContent = `
  .limit-modal, .success-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
  }

  .modal-content {
    background: white;
    border-radius: 12px;
    padding: 24px;
    max-width: 400px;
    width: 90%;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .modal-header h3 {
    margin: 0;
    color: #333;
    font-size: 1.5rem;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #666;
  }

  .modal-body {
    text-align: center;
  }

  .modal-body p {
    margin-bottom: 20px;
    color: #666;
  }

  .timer {
    margin: 16px 0;
    color: #666;
    font-size: 14px;
  }

  .modal-buttons {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .modal-buttons button {
    width: 100%;
    padding: 12px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
  }

  .btn-primary {
    background: #4361ee;
    color: white;
  }

  .btn-secondary {
    background: #3a0ca3;
    color: white;
  }

  .btn-text {
    background: none;
    color: #666;
  }

  .btn-primary:hover {
    background: #3a0ca3;
  }

  .btn-secondary:hover {
    background: #4361ee;
  }

  .btn-text:hover {
    background: #f5f5f5;
  }

  [data-theme="dark"] .modal-content {
    background: #1a1a2e;
  }

  [data-theme="dark"] .modal-header h3 {
    color: #fff;
  }

  [data-theme="dark"] .modal-body p,
  [data-theme="dark"] .timer {
    color: #ccc;
  }

  [data-theme="dark"] .btn-text {
    color: #ccc;
  }

  [data-theme="dark"] .btn-text:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

document.head.appendChild(modalStyles);

// Add styles for login prompt
const loginPromptStyles = document.createElement("style");
loginPromptStyles.textContent = `
  .login-prompt {
    text-align: center;
    padding: 2rem;
    background: var(--card-bg);
    border-radius: 12px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    margin: 2rem auto;
    max-width: 400px;
  }

  .login-prompt h3 {
    color: var(--text-color);
    margin-bottom: 1rem;
    font-size: 1.5rem;
  }

  .login-prompt p {
    color: var(--text-secondary);
    margin-bottom: 1.5rem;
  }

  .login-prompt-buttons {
    display: flex;
    gap: 1rem;
    justify-content: center;
  }

  .login-prompt-buttons button {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 6px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .login-prompt-buttons .btn-primary {
    background: var(--primary-color);
    color: white;
  }

  .login-prompt-buttons .btn-secondary {
    background: var(--primary-dark);
    color: white;
  }

  .login-prompt-buttons button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
`;

document.head.appendChild(loginPromptStyles);

// Add viewHistoryVideo function
function viewHistoryVideo(videoUrl) {
  window.open(videoUrl, "_blank");
}

const faqQuestions = document.querySelectorAll(".faq-question");
if (faqQuestions) {
  faqQuestions.forEach((question) => {
    question.addEventListener("click", () => {
      const faqCard = question.parentElement;
      faqCard.classList.toggle("active");

      // Close other open FAQs
      document.querySelectorAll(".faq-card").forEach((card) => {
        if (card !== faqCard && card.classList.contains("active")) {
          card.classList.remove("active");
        }
      });
    });
  });
}
