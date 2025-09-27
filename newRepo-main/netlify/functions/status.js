const fetch = require("node-fetch");

exports.handler = async (event, context) => {
  try {
    const { jobId } = event.queryStringParameters;

    if (!jobId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "jobId is required" }),
      };
    }

    const backendUrl = `http://48.222.91.82:3000/status/${jobId}`;

    const options = {
      method: "GET",
      headers: {
        "Accept": "application/json",
      },
    };

    const response = await fetch(backendUrl, options);
    const responseData = await response.json();

    return {
      statusCode: response.status,
      body: JSON.stringify(responseData),
    };
  } catch (err) {
    console.error("Function error:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Internal Proxy error",
        message: err.message,
        ...(process.env.NETLIFY_DEV && { stack: err.stack }),
      }),
    };
  }
};
