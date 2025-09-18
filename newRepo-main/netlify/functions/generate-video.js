const fetch = require("node-fetch");

exports.handler = async (event, context) => {
  try {
    // Always use the generate-video endpoint (no job ID system)
    const backendUrl = "http://48.222.91.82:3000/generate-video";

    // Configure fetch options
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      }
    };

    if (event.body) {
      options.body = event.body;
    }

    // Make request to backend
    const response = await fetch(backendUrl, options);

    // Handle non-JSON responses
    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const responseText = await response.text();

    if (!isJson) {
      throw new Error(`Backend returned non-JSON response: ${responseText.substring(0, 100)}`);
    }

    const responseData = JSON.parse(responseText);

    return {
      statusCode: response.status,
      body: JSON.stringify(responseData)
    };

  } catch (err) {
    console.error('Function error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ 
        error: "Internal Proxy error",
        message: err.message,
        ...(process.env.NETLIFY_DEV && { stack: err.stack })
      })
    };
  }
};