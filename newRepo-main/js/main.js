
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

  // History elements
  historyList: document.getElementById("history-list"),
  historyBadge: document.getElementById("history-badge"),
  tabs: document.querySelectorAll(".tab"),
  tabContents: document.querySelectorAll(".tab-content"),
  historyContainer: document.querySelector(".history-container"),
  deleteAllHistoryBtn: document.getElementById("delete-all-history"),
  
  // Auth elements
  loginBtn: document.querySelector(".login-btn"),
  signupBtn: document.querySelector(".signup-btn"),
  profileDropdownWrapper: document.getElementById("profileDropdownWrapper"),
  
  // Dark mode
  darkModeToggle: document.getElementById('darkModeToggle'),
  themeIcon: document.getElementById('themeIcon'),

  //FAQ
  faqQuestions: document.querySelectorAll('.faq-question'),
};

// State management
const state = {
  generationHistory: [],
  currentVideo: null,
  isGenerating: false,
  advancedSettingsVisible: false,
  historyElement: document.getElementById("history-list"),
};

document.addEventListener("DOMContentLoaded", function () {
  init();
});

function init() {
  if (!elements.generateBtn || !elements.darkModeToggle || !elements.tabs) {
    console.error("Required elements not found");
    return;
  }
  
  state.isGenerating = false;

  if (elements.generateBtn) {
    elements.generateBtn.disabled = false;
    elements.generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Video';
  }
  if (elements.spinner) elements.spinner.style.display = "none";
  if (elements.progress) elements.progress.style.width = "0%";
  if (elements.progressText) elements.progressText.textContent = "";
  if (elements.videoPlayer) elements.videoPlayer.style.display = "none";
  if (elements.downloadBtn) elements.downloadBtn.style.display = "none";

  initializeHistory();
  setupEventListeners();
  updateWordCountDisplay();

  const isDark = localStorage.getItem('theme') === 'dark';
  
  if (elements.darkModeToggle && elements.themeIcon) {
    document.body.classList.toggle('dark-mode', isDark);
    elements.themeIcon.classList.toggle('fa-moon', !isDark);
    elements.themeIcon.classList.toggle('fa-sun', isDark);
  }

  const token = localStorage.getItem("token");
  const isLoggedIn = !!token;
  updateUIForLoginStatus(isLoggedIn);
}

function setupEventListeners() {
  elements.generateBtn.addEventListener('click', generateVideo);
  elements.downloadBtn.addEventListener('click', downloadVideo);
  elements.deleteAllHistoryBtn.addEventListener('click', deleteAllHistory);

  elements.tabs.forEach((tab) => {
    if (tab) {
      tab.addEventListener("click", () => switchTab(tab.dataset.tab));
    }
  });

  if (elements.toggleAdvanced) {
    elements.toggleAdvanced.addEventListener("click", toggleAdvancedSettings);
  }

  elements.faqQuestions.forEach((question) => {
    question.addEventListener("click", (e) => {
      e.preventDefault();
      const faqCard = question.closest('.faq-card');
      if (faqCard) {
        document.querySelectorAll('.faq-card.active').forEach((card) => {
          if (card !== faqCard) {
            card.classList.remove('active');
          }
        });
        faqCard.classList.toggle('active');
      }
    });
  });

  if (elements.darkModeToggle) {
    elements.darkModeToggle.addEventListener('click', () => {
      const isCurrentlyDark = document.body.classList.contains('dark-mode');
      document.body.classList.toggle('dark-mode', !isCurrentlyDark);
      elements.themeIcon.classList.toggle('fa-moon', isCurrentlyDark);
      elements.themeIcon.classList.toggle('fa-sun', !isCurrentlyDark);
      localStorage.setItem('theme', isCurrentlyDark ? 'light' : 'dark');
    });
  }

  if(elements.loginBtn) {
    elements.loginBtn.addEventListener("click", function () {
      window.location.href = "/login.html";
    });
  }

  if(elements.signupBtn) {
    elements.signupBtn.addEventListener("click", function () {
      window.location.href = "/signup.html";
    });
  }
}

async function generateVideo() {
  if (state.isGenerating) return;

  try {
    if (!elements.text.value.trim()) {
      showError("Please enter some text to generate a video");
      return;
    }

    state.isGenerating = true;
    elements.generateBtn.disabled = true;
    elements.generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Starting...';
    elements.spinner.style.display = "block";
    elements.progressContainer.style.display = "block";
    elements.progress.style.width = "0%";
    elements.progressText.textContent = "Initiating video generation...";

    const requestData = {
      text: elements.text.value.trim(),
      language: elements.language.value,
      style: elements.style.value,
      animation: elements.animation.checked,
      show_progress_bar: elements.showProgressBar.checked,
      watermark: elements.watermark.checked,
      video_assets: elements.videoAssets.value,
      resolution: elements.resolution.value,
      compression: elements.compression.value,
      no_of_words: elements.noOfWords.value,
      font_size: elements.fontSize.value,
      color_text1: elements.colorText1.value,
      color_text2: elements.colorText2.value,
      color_bg: elements.colorBg.value,
      position_y: elements.positionY.value,
      video_type: elements.videoType.value,
      transcription_format: elements.transcriptionFormat.value,
      videoSource: elements.videoSource.value,
    };

    const response = await fetch("/.netlify/functions/generate-video", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to start generation job.");
    }

    const { jobId } = await response.json();

    if (!jobId) {
      throw new Error("No job ID received from the server.");
    }

    elements.progressText.textContent = "Video generation in progress...";
    pollWithBackoff(jobId, requestData);

  } catch (error) {
    console.error("Error generating video:", error);
    showError(error.message || "Failed to generate video. Please try again.");
    resetGenerationState();
  }
}

async function pollWithBackoff(jobId, requestData, attempt = 1) {
  const maxAttempts = 30;
  const baseDelay = 4000;

  if (attempt > maxAttempts) {
    showError("Video generation timed out. Please try again.");
    resetGenerationState();
    return;
  }

  try {
    const response = await fetch(`/.netlify/functions/status?jobId=${jobId}`);
    if (!response.ok) {
      throw new Error(`Polling failed with status: ${response.status}`);
    }
    const data = await response.json();

    elements.progress.style.width = `${(attempt / maxAttempts) * 100}%`;

    if (data.status === "completed") {
      elements.progressText.textContent = "Video generated successfully!";
      elements.progress.style.width = "100%";
      
      displayVideo(data.videoUrl);
      saveToHistory(requestData, { videoUrl: data.videoUrl, timestamp: new Date().toISOString(), status: 'success' });
      
      // Explicitly reset generation UI elements
      state.isGenerating = false;
      if (elements.generateBtn) {
        elements.generateBtn.disabled = false;
        elements.generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Video';
      }
      if (elements.spinner) elements.spinner.style.display = "none";
      if (elements.progressContainer) elements.progressContainer.style.display = "none";

    } else if (data.status === "failed") {
      showError(data.error || "Video generation failed.");
      resetGenerationState();
    } else {
      const delay = baseDelay * Math.pow(1.2, attempt);
      setTimeout(() => pollWithBackoff(jobId, requestData, attempt + 1), delay);
      elements.progressText.textContent = `Checking status... (Attempt ${attempt} of ${maxAttempts})`;
    }
  } catch (error) {
    console.error(`Polling attempt ${attempt} failed:`, error);
    const delay = baseDelay * Math.pow(1.2, attempt);
    setTimeout(() => pollWithBackoff(jobId, requestData, attempt + 1), delay);
  }
}

function displayVideo(videoUrl) {
  if (elements.previewPlaceholder) elements.previewPlaceholder.style.display = "none";
  if (elements.videoPlayer) {
    elements.videoPlayer.style.display = "block";
    elements.videoPlayer.innerHTML = `
      <video controls style="width: 100%; border-radius: 8px;">
        <source src="${videoUrl}" type="video/mp4">
        Your browser does not support the video tag.
      </video>
    `;
  }
  if (elements.videoControls) elements.videoControls.style.display = "flex";
  if (elements.downloadBtn) {
    elements.downloadBtn.onclick = (e) => {
      e.preventDefault();
      downloadVideo(videoUrl);
    };
  }
  state.currentVideo = videoUrl;
}

function resetGenerationState() {
  state.isGenerating = false;
  
  if (elements.generateBtn) {
    elements.generateBtn.disabled = false;
    elements.generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Video';
  }
  
  if (elements.spinner) {
    elements.spinner.style.display = "none";
  }
  
  if (elements.progressContainer) {
    elements.progressContainer.style.display = "none";
  }
  
  if (elements.progress) {
    elements.progress.style.width = "0%";
  }
  
  if (elements.progressText) {
    elements.progressText.textContent = "Preparing generation...";
  }

  // Keep video player visible if a video was successfully generated
  // Only clear and hide if no video is present or if it was an error state
  if (!state.currentVideo) {
    if (elements.videoPlayer) {
      elements.videoPlayer.innerHTML = "";
      elements.videoPlayer.style.display = "none";
    }

    if (elements.videoControls) {
      elements.videoControls.style.display = "none";
    }

    if (elements.previewPlaceholder) {
      elements.previewPlaceholder.style.display = "flex";
    }
  }
}

function updateUIForLoginStatus(isLoggedIn) {
  document.body.classList.toggle('logged-in', isLoggedIn);
  
  if (isLoggedIn) {
    if (elements.loginBtn) elements.loginBtn.style.display = "none";
    if (elements.signupBtn) elements.signupBtn.style.display = "none";
    if (elements.historyTab) elements.historyTab.style.display = "block";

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

    if (elements.profileDropdownWrapper) {
      elements.profileDropdownWrapper.innerHTML = profileHtml;
    }
  } else {
    if (elements.loginBtn) elements.loginBtn.style.display = "flex";
    if (elements.signupBtn) elements.signupBtn.style.display = "flex";
    if (elements.historyTab) elements.historyTab.style.display = "none";
    if (elements.profileDropdownWrapper) elements.profileDropdownWrapper.innerHTML = "";
  }
}

function toggleDropdown() {
  const dropdown = document.getElementById("profileDropdown");
  if (dropdown) {
    dropdown.classList.toggle("hidden");
  }
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("guestGenerated");
  window.location.href = "/login.html";
}

function updateWordCountDisplay() {
  // This function is not fully implemented in the original code
  // I will leave it as it is for now.
}

function switchTab(tabId) {
  elements.tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === tabId);
  });

  elements.tabContents.forEach((content) => {
    content.classList.toggle("active", content.id === `${tabId}-tab`);
  });
}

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

function initializeHistory() {
  try {
    const historyData = localStorage.getItem('videoGenerationHistory');
    if (historyData) {
      state.generationHistory = JSON.parse(historyData);
      renderHistory();
      updateHistoryBadge();
    } else {
      showEmptyMessage();
    }
  } catch (error) {
    console.error('Error loading history:', error);
    showEmptyMessage();
  }
}

function renderHistory() {
  if (!state.historyElement) return;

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

function createHistoryItem(item, index) {
  const historyItem = document.createElement('div');
  historyItem.className = 'history-item';
  
  const date = new Date(item.timestamp).toLocaleString();
  const text = item.request.text || 'No text available';
  const truncatedText = text.length > 100 ? text.substring(0, 100) + '...' : text;
  const status = item.status || 'success';
  
  historyItem.innerHTML = `
      <div class="history-header">
          <span class="history-date">${date}</span>
          <span class="badge ${status === 'success' ? 'badge-success' : 'badge-danger'}">
              ${status === 'success' ? 'Success' : 'Error'}
          </span>
      </div>
      <div class="history-text">${truncatedText}</div>
      <div class="history-actions">
          <button class="btn btn-view" data-id="${item.id || index}">
              <i class="fas fa-eye"></i> View
          </button>
          <button class="btn btn-download" data-id="${item.id || index}">
              <i class="fas fa-download"></i> Download
          </button>
          <button class="btn btn-delete" data-id="${item.id || index}">
              <i class="fas fa-trash"></i> Delete
          </button>
      </div>
  `;
  
  const viewBtn = historyItem.querySelector('.btn-view');
  const downloadBtn = historyItem.querySelector('.btn-download');
  const deleteBtn = historyItem.querySelector('.btn-delete');
  
  if (viewBtn) viewBtn.addEventListener('click', () => viewHistoryItem(item.id || index));
  if (downloadBtn) downloadBtn.addEventListener('click', () => downloadVideo(item.response.videoUrl));
  if (deleteBtn) deleteBtn.addEventListener('click', () => deleteHistoryItem(item.id || index));
  
  return historyItem;
}

function viewHistoryItem(id) {
  const item = state.generationHistory.find((item) => (item.id || item.index) === id);
  if (!item) {
    showNotification("Item not found in history");
    return;
  }

  const videoUrl = item.response?.videoUrl;
  if (!videoUrl) {
    showNotification("Video URL not available for this item");
    return;
  }

  state.currentVideo = videoUrl;
  displayVideo(videoUrl);
  switchTab('generator');
}

function deleteHistoryItem(id) {
  if (!confirm("Are you sure you want to delete this item?")) return;

  try {
    const itemIndex = state.generationHistory.findIndex((item) => (item.id || item.index) === id);
    if (itemIndex === -1) {
      console.error("Item not found in history");
      return;
    }

    state.generationHistory.splice(itemIndex, 1);
    localStorage.setItem("videoGenerationHistory", JSON.stringify(state.generationHistory));

    renderHistory();
    updateHistoryBadge();
    
    showNotification('Item deleted successfully');
  } catch (error) {
    console.error('Error deleting history item:', error);
    showError('Failed to delete history item');
  }
}

function deleteAllHistory() {
  if (confirm("Are you sure you want to delete all history?")) {
    state.generationHistory = [];
    localStorage.removeItem("videoGenerationHistory");
    renderHistory();
    updateHistoryBadge();
  }
}

function downloadVideo(videoUrl) {
  if (!videoUrl) {
    showError("No video available to download");
    return;
  }

  try {
    const link = document.createElement("a");
    link.href = videoUrl;
    link.download = `generated-video-${Date.now()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    showError("Download failed. Please try again.");
    console.error("Download error:", error);
  }
}

function updateHistoryBadge() {
  if (!elements.historyBadge) return;

  const count = state.generationHistory.length;
  if (count > 0) {
    elements.historyBadge.style.display = "flex";
    elements.historyBadge.textContent = count;
    elements.historyBadge.classList.add("badge-pulse");
    setTimeout(() => {
      elements.historyBadge.classList.remove("badge-pulse");
    }, 3000);
  } else {
    elements.historyBadge.style.display = "none";
  }
}

function showEmptyMessage() {
  if (state.historyElement) {
    state.historyElement.innerHTML = '<p class="empty-message">No generation history yet. Create your first video to see it here.</p>';
  }
}

function saveToHistory(requestData, responseData) {
  try {
    const historyItem = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      request: requestData,
      response: responseData,
      status: responseData.error ? 'error' : 'success'
    };
    
    state.generationHistory.unshift(historyItem);
    localStorage.setItem('videoGenerationHistory', JSON.stringify(state.generationHistory));
    
    renderHistory();
    updateHistoryBadge();
    
    return historyItem;
  } catch (error) {
    console.error('Error saving to history:', error);
    return null;
  }
}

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
  
  setTimeout(() => {
    notification.style.opacity = "1";
    notification.style.transform = "translateY(0)";
  }, 100);
  
  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform = "translateY(20px)";
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 5000);
  resetGenerationState();
}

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

  setTimeout(() => {
    notification.style.opacity = "1";
    notification.style.transform = "translateY(0)";
  }, 100);

  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform = "translateY(20px)";
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}
