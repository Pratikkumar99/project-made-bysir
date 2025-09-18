const usageDetails = document.querySelector('.usage-details');

// Payment Flow Handler
async function initiateUpgrade(planType) {
  try {
    // Validate plan type
    const validPlans = ['plan1', 'plan2'];
    if (!validPlans.includes(planType)) {
      throw new Error('Invalid plan type');
    }

    // Store current plan intent in localStorage
    localStorage.setItem('upgradeIntent', planType);
    
    // Redirect to Stripe
    const stripeLinks = {
      'plan1': 'https://buy.stripe.com/fZeaENab63I46dyfZ4',
      'plan2': 'https://buy.stripe.com/5kA8wF972a6scBW3ch'
    };

    if (!stripeLinks[planType]) {
      throw new Error('No Stripe link available for this plan');
    }

    // Show loading state
    showLoadingState();
    
    // Redirect to Stripe
    window.location.href = stripeLinks[planType];
  } catch (error) {
    showError(error.message);
    hideLoadingState();
  }
}

// Check for successful payment return
async function checkPaymentStatus() {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentStatus = urlParams.get('payment');

    if (paymentStatus === 'success') {
      // Get which plan was purchased
      const planType = localStorage.getItem('upgradeIntent');
      
      if (!planType) {
        throw new Error('No plan type found');
      }

      // Get current word count
      let wordcount = parseInt(localStorage.getItem('totalWords')) || 0;
      
      // Set wordcount based on plan
      if (planType === 'plan1') {
        wordcount = 50000;
      } else if (planType === 'plan2') {
        wordcount = 'unlimited';
      }

      // Save wordcount to localStorage
      localStorage.setItem('wordcount', wordcount);
      localStorage.removeItem('upgradeIntent'); // Clear upgrade intent

      // Show success message
      showPaymentSuccess();
      
      // Refresh user data
      await fetchUserData().then(updateUI);

      // Update UI immediately
      const usageDetails = document.querySelector('.usage-details');
      if (usageDetails) {
        usageDetails.textContent = `Wordcount: ${wordcount}`;
      }
    } else if (paymentStatus === 'failed') {
      showPaymentError();
    } else {
      // Handle unknown payment status
      showError('Unknown payment status');
    }
  } catch (error) {
    console.error('Payment status check error:', error);
    showError('An error occurred while processing your payment');
  } finally {
    hideLoadingState();
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Check for successful payment return
  checkPaymentStatus();
  
  // Initialize word count display
  const wordsUsed = document.getElementById('wordsUsed');
  const wordLimit = document.getElementById('wordLimit').textContent||1000;
  
  if (wordsUsed && wordLimit) {
    // Get total words used from localStorage
    const totalWords = parseInt(localStorage.getItem('totalWords')) || 0;
    const planWordLimit = localStorage.getItem('wordcount');
    
    // Update display
    wordsUsed.textContent = totalWords;
    wordLimit.textContent = planWordLimit === 'unlimited' ? '∞' : planWordLimit;
  }
});