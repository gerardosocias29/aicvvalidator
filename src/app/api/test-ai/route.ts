import { NextRequest, NextResponse } from "next/server";
import { env } from "~/env";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function POST(request: NextRequest) {
  try {
    if (!env.OPENROUTER_API_KEY) {
      return NextResponse.json(
        { error: "OpenRouter API key not configured" },
        { status: 400 }
      );
    }

    const { testData } = await request.json();

    const prompt = `You are an AI assistant that validates CV information. 
    
    Given the following CV text and the user's entered information, determine if they match:
    
    CV TEXT:
    ${testData.cvText || "John Doe\njohn@example.com\nJavaScript, React"}
    
    USER ENTERED INFORMATION:
    - Full Name: ${testData.fullName || "John Doe"}
    - Email: ${testData.email || "john@example.com"}
    - Phone: ${testData.phone || "Not provided"}
    - Skills: ${testData.skills || "Not provided"}
    - Experience: ${testData.experience || "Not provided"}
    
    Please analyze each field and respond with a JSON object in this exact format:
    {
      "isValid": boolean,
      "nameMatch": boolean,
      "emailMatch": boolean,
      "phoneMatch": boolean,
      "skillsMatch": boolean,
      "experienceMatch": boolean,
      "confidence": number (between 0 and 1),
      "aiResponse": {
        "summary": "string",
        "details": {
          "name": "string",
          "email": "string", 
          "phone": "string",
          "skills": "string",
          "experience": "string"
        }
      }
    }
    
    Be strict in your validation. Only mark as true if the information clearly matches or is present in the CV text.`;

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'AI CV Validator',
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.1,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json() as {
      choices: Array<{
        message: {
          content: string;
        };
      }>;
    };

    const aiResponse = data.choices[0]?.message?.content;

    if (!aiResponse) {
      throw new Error('No response from AI');
    }

    // Parse the JSON response from AI
    const validationResult = JSON.parse(aiResponse);

    return NextResponse.json({
      success: true,
      result: validationResult,
      rawResponse: aiResponse,
    });
  } catch (error) {
    console.error('AI test error:', error);
    return NextResponse.json(
      { 
        error: "AI validation failed", 
        details: error instanceof Error ? error.message : "Unknown error" 
      },
      { status: 500 }
    );
  }
} 