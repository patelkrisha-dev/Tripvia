
const generateTripPlan = async (req, res) => {
  try {
    // Get details from frontend
    const {
      destination,
      days,
      budget,
      interests,
      travelStyle
    } = req.body;

    // Validate destination
    if (
      !destination ||
      typeof destination !== "string" ||
      !destination.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid destination."
      });
    }

    // Validate number of days
    const numberOfDays = Number(days);

    if (
      !Number.isInteger(numberOfDays) ||
      numberOfDays < 1 ||
      numberOfDays > 30
    ) {
      return res.status(400).json({
        success: false,
        message: "Trip duration must be between 1 and 30 days."
      });
    }

    // Validate budget
    if (
      budget === undefined ||
      budget === null ||
      (typeof budget === "string" && !budget.trim()) ||
      (typeof budget === "number" &&
        (!Number.isFinite(budget) || budget <= 0))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid budget."
      });
    }

    // Validate optional text fields
    if (
      (interests !== undefined &&
        (typeof interests !== "string" || interests.length > 500)) ||
      (travelStyle !== undefined &&
        (typeof travelStyle !== "string" || travelStyle.length > 100))
    ) {
      return res.status(400).json({
        success: false,
        message: "Interests or travel style is invalid or too long."
      });
    }

    // Check Gemini API key
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "AI service is not configured."
      });
    }

    // Connect to Gemini
    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    // Create travel planning prompt
    const prompt = `
      You are Tripvia AI Travel Concierge.

      Create a detailed travel plan using these details:

      Destination: ${destination.trim()}
      Number of Days: ${numberOfDays}
      Budget: ${budget}
      Interests: ${interests || "General sightseeing"}
      Travel Style: ${travelStyle || "Balanced"}

      Include:
      1. Best places to visit.
      2. Day-wise itinerary.
      3. Activities and experiences.
      4. Food recommendations.
      5. Estimated expenses.
      6. Useful travel tips.

      Make the plan beginner-friendly and easy to understand.
      Mention that prices and opening hours should be verified.
    `;

    // Generate AI response
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt
    });

    // Check AI response
    if (!response || !response.text) {
      return res.status(502).json({
        success: false,
        message: "AI could not generate a travel plan. Please try again."
      });
    }

    // Send response
    res.status(200).json({
      success: true,
      message: "AI travel plan generated successfully.",
      travelPlan: response.text
    });

  } catch (error) {
    // Log detailed error only on backend
    console.error("AI Travel Planner Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to generate a travel plan right now. Please try again."
    });
  }
};

// Export Controller
module.exports = {
  generateTripPlan
};
