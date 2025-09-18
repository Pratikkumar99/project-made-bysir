// testimonial.js
const API_BASE_URL = "https://ltqlisa626.execute-api.us-east-2.amazonaws.com/api";
const PROJECT_TYPE = "FeedbackSystem";

let stars = document.getElementsByClassName("star");
let output = document.getElementById("output");
let currentRating = 0; // Track the current rating

// Function to update rating
function feedstar(n) {
  currentRating = n; // Store the selected rating
  document.getElementById("rating").textContent = n; // Update the display
  remove();
  for (let i = 0; i < n; i++) {
    if (n == 1) cls = "one";
    else if (n == 2) cls = "two";
    else if (n == 3) cls = "three";
    else if (n == 4) cls = "four";
    else if (n == 5) cls = "five";
    stars[i].className = "star " + cls;
  }
  output.innerText = "Rating is: " + n + "/5";
}

// To remove the pre-applied styling
function remove() {
  let i = 0;
  while (i < 5) {
    stars[i].className = "star";
    i++;
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const feedbackForm = document.getElementById("feedbackForm");
  const feedbackList = document.getElementById("feedbackList");

  // Load and display approved feedback
  displayApprovedFeedback();

  feedbackForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const feedback = {
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      rating: currentRating, // Use the stored rating value
      text: document.getElementById("feedbacktext").value,
      date: new Date().toISOString(),
      status: "pending",
    };

    try {
      const response = await fetch(API_BASE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          task: "data",
          operation: "add",
          projectType: PROJECT_TYPE,
          data: feedback,
        }),
      });

      if (response.ok) {
        alert("Thank you! Your feedback has been submitted for admin approval.");
        feedbackForm.reset();
        currentRating = 0; // Reset rating
        document.getElementById("rating").textContent = "0";
        remove(); // Reset stars
      } else {
        throw new Error("Failed to submit feedback via API");
      }
    } catch (error) {
      console.error("API Error:", error);
      saveFeedbackToLocalStorage(feedback);
      alert("Thank you! Your feedback has been submitted for admin approval.");
      feedbackForm.reset();
      currentRating = 0; // Reset rating
      document.getElementById("rating").textContent = "0";
      remove(); // Reset stars
    }
  });

  function saveFeedbackToLocalStorage(feedback) {
    let pendingFeedback = JSON.parse(localStorage.getItem("pendingFeedback") || "[]");
    pendingFeedback.push(feedback);
    localStorage.setItem("pendingFeedback", JSON.stringify(pendingFeedback));
  }

  function displayApprovedFeedback() {
    if (!feedbackList) {
      console.warn('Feedback list element not found');
      return;
    }
    
    feedbackList.innerHTML = "";
    
    // Show loading state
    feedbackList.innerHTML = '<p class="loading-text">Loading testimonials...</p>';

    // Get API key from environment or use empty string
    const API_KEY = ''; // Add your API key here or load from environment
    
    try {
      const headers = {
        "Content-Type": "application/json"
      };
      
      // Only add API key if it exists
      if (API_KEY) {
        headers["x-api-key"] = API_KEY;
      }
      
      fetch(API_BASE_URL, {
        method: "POST",
        headers: headers,
        body: JSON.stringify({
          task: "fetch",
          projectType: PROJECT_TYPE,
          filters: {
            status: "approved",
          },
        }),
      })
        .then((response) => response.ok ? response.json() : Promise.reject("API failed"))
        .then((data) => {
          if (data.items && data.items.length > 0) {
            data.items.forEach((feedback) => {
              addFeedbackToDisplay(feedback.data);
            });
          } else {
            // Fallback to localStorage
            const approvedFeedback = JSON.parse(localStorage.getItem("approvedFeedback") || "[]");
            if (approvedFeedback.length > 0) {
              approvedFeedback.forEach((feedback) => {
                addFeedbackToDisplay(feedback);
              });
            } else {
              feedbackList.innerHTML = '<p class="no-feedback">No approved feedback yet.</p>';
            }
          }
        })
        .catch((error) => {
          console.error("API Error:", error);
          // Fallback to localStorage
          const approvedFeedback = JSON.parse(localStorage.getItem("approvedFeedback") || "[]");
          if (approvedFeedback.length > 0) {
            approvedFeedback.forEach((feedback) => {
              addFeedbackToDisplay(feedback);
            });
          } else {
            feedbackList.innerHTML = '<p class="no-feedback">No approved feedback yet.</p>';
          }
        });
    } catch (error) {
      console.error("Error:", error);
      feedbackList.innerHTML = '<p class="no-feedback">Error loading feedback.</p>';
    }
  }

  function addFeedbackToDisplay(feedback) {
    if (document.querySelector(".no-feedback")) {
      feedbackList.innerHTML = "";
    }

    const feedbackItem = document.createElement("div");
    feedbackItem.className = "feedback-item";
    
    // Create stars with appropriate rating
    let starsHTML = "";
    const rating = feedback.rating || 0;
    for (let i = 1; i <= 5; i++) {
      const activeClass = i <= rating ? getRatingClass(rating) : "";
      starsHTML += `<span class="star ${activeClass}">★</span>`;
    }

    feedbackItem.innerHTML = `
      <div class="feedback-name">${feedback.name}</div>
      <div class="feedback-stars">${starsHTML}</div>
      <div class="feedback-text">${feedback.text}</div>
      <div class="feedback-date">${new Date(feedback.date).toLocaleDateString()}</div>
    `;

    feedbackList.appendChild(feedbackItem);
  }

  function getRatingClass(rating) {
    switch(rating) {
      case 1: return "one";
      case 2: return "two";
      case 3: return "three";
      case 4: return "four";
      case 5: return "five";
      default: return "";
    }
  }
});