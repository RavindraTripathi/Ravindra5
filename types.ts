
export interface InterviewQuestion {
  id: string;
  category: 'Technical' | 'Behavioral' | 'Experience' | 'Cultural Fit';
  question: string;
  purpose: string;
  proTip: string;
}

export interface AnswerFeedback {
  score: number;
  strengths: string[];
  improvements: string[];
  refinedAnswer: string;
}

export interface GenerationState {
  isGenerating: boolean;
  error: string | null;
  questions: InterviewQuestion[];
}

export interface UserInputs {
  resumeText: string;
  resumeImage: string | null;
  jobDescription: string;
  interviewLevel: string;
  industry: string;
}
