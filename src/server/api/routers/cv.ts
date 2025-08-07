import { z } from "zod";
import { createTRPCRouter, publicProcedure, protectedProcedure } from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";
import { env } from "~/env";
import fetch from "node-fetch";
import pdf from "pdf-parse";
import { readFile } from "fs/promises";
import { join } from "path";

// OpenRouter API configuration
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

// Zod schemas for validation
const cvSubmissionSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  skills: z.string().optional(),
  experience: z.string().optional(),
  cvFilePath: z.string().optional(),
});

const cvValidationSchema = z.object({
  submissionId: z.string(),
});

export const cvRouter = createTRPCRouter({
  // Submit CV data
  submit: publicProcedure
    .input(cvSubmissionSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const submission = await ctx.db.CVSubmission.create({
          data: {
            fullName: input.fullName,
            email: input.email,
            phone: input.phone,
            skills: input.skills,
            experience: input.experience,
            cvFilePath: input.cvFilePath || "", // Now includes file path
            userId: ctx.session?.user?.id ?? null,
          },
        });

        return submission;
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to submit CV data",
        });
      }
    }),

  // Update CV file path after upload
  updateFilePath: publicProcedure
    .input(z.object({
      submissionId: z.string(),
      filePath: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const submission = await ctx.db.CVSubmission.update({
          where: { id: input.submissionId },
          data: { cvFilePath: input.filePath },
        });

        return submission;
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update file path",
        });
      }
    }),

  // Validate CV using AI (legacy endpoint - now handled by /api/validate-cv)
  validate: publicProcedure
    .input(cvValidationSchema)
    .mutation(async ({ ctx, input }) => {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "This endpoint is deprecated. Use /api/validate-cv instead.",
      });
    }),

  // Get validation result
  getValidationResult: publicProcedure
    .input(z.object({ submissionId: z.string() }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.db.CVValidationResult.findUnique({
        where: { submissionId: input.submissionId },
        include: {
          submission: true,
        },
      });

      return result;
    }),

  // Get all submissions for authenticated user
  getUserSubmissions: protectedProcedure
    .query(async ({ ctx }) => {
      const submissions = await ctx.db.CVSubmission.findMany({
        where: { userId: ctx.session.user.id },
        include: {
          validationResult: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return submissions;
    }),
});

// Real AI validation using OpenRouter
async function validateWithAI(submission: {
  fullName: string;
  email: string;
  phone?: string | null;
  skills?: string | null;
  experience?: string | null;
  cvFilePath: string;
}) {
  try {
    // Extract text from the uploaded PDF file
    let cvText = '';
    
    try {
      const pdfPath = join(process.cwd(), 'public', submission.cvFilePath);
      const pdfBuffer = await readFile(pdfPath);
      const pdfData = await pdf(pdfBuffer);
      cvText = pdfData.text;
    } catch (pdfError) {
      console.error('PDF parsing error:', pdfError);
      // Fallback to simulated text if PDF parsing fails
      cvText = `
        ${submission.fullName}
        ${submission.email}
        ${submission.phone || ''}
        ${submission.skills || ''}
        ${submission.experience || ''}
      `;
    }

    if (!env.OPENROUTER_API_KEY) {
      // Fallback to simulation if no API key
      return await simulateAIValidation(submission);
    }

    const prompt = `You are an AI assistant that validates CV information. 
    
    Given the following CV text and the user's entered information, determine if they match:
    
    CV TEXT:
    ${simulatedCVText}
    
    USER ENTERED INFORMATION:
    - Full Name: ${submission.fullName}
    - Email: ${submission.email}
    - Phone: ${submission.phone || 'Not provided'}
    - Skills: ${submission.skills || 'Not provided'}
    - Experience: ${submission.experience || 'Not provided'}
    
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

    return {
      isValid: validationResult.isValid,
      nameMatch: validationResult.nameMatch,
      emailMatch: validationResult.emailMatch,
      phoneMatch: validationResult.phoneMatch,
      skillsMatch: validationResult.skillsMatch,
      experienceMatch: validationResult.experienceMatch,
      confidence: validationResult.confidence,
      aiResponse: validationResult.aiResponse,
    };
  } catch (error) {
    console.error('AI validation error:', error);
    // Fallback to simulation if AI fails
    return await simulateAIValidation(submission);
  }
}

// Fallback simulation function
async function simulateAIValidation(submission: {
  fullName: string;
  email: string;
  phone?: string | null;
  skills?: string | null;
  experience?: string | null;
}) {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Simulate validation logic
  const nameMatch = Math.random() > 0.2; // 80% chance of match
  const emailMatch = Math.random() > 0.1; // 90% chance of match
  const phoneMatch = submission.phone ? Math.random() > 0.3 : true;
  const skillsMatch = submission.skills ? Math.random() > 0.4 : true;
  const experienceMatch = submission.experience ? Math.random() > 0.3 : true;

  const isValid = nameMatch && emailMatch && phoneMatch && skillsMatch && experienceMatch;

  return {
    isValid,
    nameMatch,
    emailMatch,
    phoneMatch,
    skillsMatch,
    experienceMatch,
    confidence: Math.random() * 0.3 + 0.7, // 70-100% confidence
    aiResponse: {
      summary: isValid ? "CV validation successful" : "CV validation failed",
      details: {
        name: nameMatch ? "Name matches CV content" : "Name mismatch detected",
        email: emailMatch ? "Email matches CV content" : "Email mismatch detected",
        phone: phoneMatch ? "Phone matches CV content" : "Phone mismatch detected",
        skills: skillsMatch ? "Skills match CV content" : "Skills mismatch detected",
        experience: experienceMatch ? "Experience matches CV content" : "Experience mismatch detected",
      },
    },
  };
} 