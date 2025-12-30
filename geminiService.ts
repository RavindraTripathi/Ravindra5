
import { GoogleGenAI, Type } from "@google/genai";
import { InterviewQuestion, UserInputs, AnswerFeedback } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const INTERVIEW_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING },
      category: { 
        type: Type.STRING,
        description: "Category of the question: Technical, Behavioral, Experience, or Cultural Fit"
      },
      question: { type: Type.STRING },
      purpose: { type: Type.STRING, description: "Brief explanation of why this question is being asked." },
      proTip: { type: Type.STRING, description: "Advice on how the candidate should frame their answer." }
    },
    required: ["id", "category", "question", "purpose", "proTip"],
    propertyOrdering: ["id", "category", "question", "purpose", "proTip"]
  }
};

const FEEDBACK_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.NUMBER, description: "Score from 1 to 10" },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
    refinedAnswer: { type: Type.STRING, description: "An improved version of the user's answer." }
  },
  required: ["score", "strengths", "improvements", "refinedAnswer"],
  propertyOrdering: ["score", "strengths", "improvements", "refinedAnswer"]
};

export async function generateInterviewQuestions(inputs: UserInputs): Promise<InterviewQuestion[]> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    You are an expert HR interviewer and Senior Technical Lead.
    Analyze the following resume and job description to generate targeted interview questions.
    
    JOB DESCRIPTION:
    ${inputs.jobDescription}
    
    CONTEXT:
    Level: ${inputs.interviewLevel} | Industry: ${inputs.industry}
    
    RESUME:
    ${inputs.resumeText}
    
    Generate 8-10 specific interview questions connecting the candidate's background to the job.
  `;

  const contents: any[] = [{ text: prompt }];
  if (inputs.resumeImage) {
    contents.push({
      inlineData: { mimeType: 'image/jpeg', data: inputs.resumeImage.split(',')[1] }
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts: contents },
    config: {
      responseMimeType: "application/json",
      responseSchema: INTERVIEW_SCHEMA,
    },
  });

  return JSON.parse(response.text || '[]') as InterviewQuestion[];
}

export async function evaluateAnswer(
  question: string, 
  userAnswer: string, 
  resume: string, 
  jd: string
): Promise<AnswerFeedback> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Evaluate this interview answer.
    Question: ${question}
    User's Answer: ${userAnswer}
    Context Resume: ${resume}
    Job Description: ${jd}
    
    Provide a score (1-10), list strengths, areas for improvement, and a refined version of their answer that sounds professional and highlights their skills better.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: FEEDBACK_SCHEMA,
    },
  });

  return JSON.parse(response.text || '{}') as AnswerFeedback;
}
