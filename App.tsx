
import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  FileText, 
  Sparkles, 
  ChevronRight, 
  AlertCircle,
  Loader2,
  Trash2,
  BrainCircuit,
  Lightbulb,
  MessageSquareQuote,
  Trophy,
  ArrowRight,
  RotateCcw,
  CreditCard,
  ShieldCheck,
  Globe,
  Github,
  Twitter,
  Linkedin,
  X,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { UserInputs, GenerationState, InterviewQuestion, AnswerFeedback } from './types';
import { generateInterviewQuestions, evaluateAnswer } from './services/geminiService';

const INITIAL_CREDITS = 3;

const App: React.FC = () => {
  const [credits, setCredits] = useState<number>(() => {
    const saved = localStorage.getItem('interview_gpt_credits');
    return saved !== null ? parseInt(saved, 10) : INITIAL_CREDITS;
  });

  const [inputs, setInputs] = useState<UserInputs>({
    resumeText: '',
    resumeImage: null,
    jobDescription: '',
    interviewLevel: 'Mid-Level',
    industry: 'Technology',
  });

  const [state, setState] = useState<GenerationState>({
    isGenerating: false,
    error: null,
    questions: [],
  });

  const [activeTab, setActiveTab] = useState<'input' | 'results' | 'pricing'>('input');
  const [modalContent, setModalContent] = useState<{ title: string; body: string } | null>(null);

  useEffect(() => {
    localStorage.setItem('interview_gpt_credits', credits.toString());
  }, [credits]);

  const useCredit = () => {
    if (credits <= 0) {
      setActiveTab('pricing');
      return false;
    }
    setCredits(prev => prev - 1);
    return true;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInputs(prev => ({ ...prev, resumeImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (credits <= 0) {
      setActiveTab('pricing');
      return;
    }
    if (!inputs.resumeText && !inputs.resumeImage) {
      alert("Please provide resume text or an image.");
      return;
    }
    if (!inputs.jobDescription) {
      alert("Please provide a job description.");
      return;
    }

    if (!useCredit()) return;

    setState(prev => ({ ...prev, isGenerating: true, error: null }));
    setActiveTab('results');

    try {
      const result = await generateInterviewQuestions(inputs);
      setState(prev => ({ ...prev, questions: result, isGenerating: false }));
    } catch (err: any) {
      console.error(err);
      setState(prev => ({ 
        ...prev, 
        isGenerating: false, 
        error: "Failed to generate questions. Please try again later." 
      }));
    }
  };

  const clearInputs = () => {
    setInputs({
      resumeText: '',
      resumeImage: null,
      jobDescription: '',
      interviewLevel: 'Mid-Level',
      industry: 'Technology',
    });
    setState({
      isGenerating: false,
      error: null,
      questions: [],
    });
    setActiveTab('input');
  };

  const openLegal = (type: 'privacy' | 'terms' | 'about') => {
    const content = {
      privacy: {
        title: "Privacy Policy",
        body: "Your data is handled with extreme care. We only use your resume and job description to generate interview questions. Your data is processed via Google's Gemini API and is not stored permanently on our servers. We do not sell your personal information to third parties."
      },
      terms: {
        title: "Terms and Conditions",
        body: "By using InterviewGPT, you agree to use the service for personal career preparation only. The credits are non-transferable and have no cash value. We provide the AI output 'as-is' and do not guarantee employment results. Misuse of the API may lead to a permanent ban."
      },
      about: {
        title: "About Us",
        body: "InterviewGPT was founded by a team of recruiters and software engineers who believe everyone should have access to world-class career coaching. Our mission is to democratize interview preparation using the power of Generative AI."
      }
    };
    setModalContent(content[type]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('input')}>
            <div className="bg-indigo-600 p-2 rounded-lg shadow-sm shadow-indigo-200">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-black tracking-tighter text-slate-900 hidden sm:block">
              Interview<span className="text-indigo-600">GPT</span>
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-6">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-full border border-indigo-100">
              <Zap className="w-4 h-4 text-indigo-600 fill-indigo-600" />
              <span className="text-sm font-black text-indigo-700">{credits} <span className="hidden xs:inline">Credits</span></span>
            </div>
            <nav className="flex gap-1 sm:gap-2">
              <button 
                onClick={() => setActiveTab('input')}
                className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  activeTab === 'input' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Start
              </button>
              <button 
                onClick={() => setActiveTab('pricing')}
                className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  activeTab === 'pricing' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Pricing
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-6xl mx-auto w-full px-4 pt-8">
        {activeTab === 'input' && (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-12 text-center">
              <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-4 tracking-tight leading-tight">
                Ace your next interview <br className="hidden sm:block" /> with <span className="gradient-text">Gemini Intelligence.</span>
              </h2>
              <p className="text-slate-500 text-lg sm:text-xl max-w-2xl mx-auto font-medium">
                The most advanced AI interview coach. Generate targeted questions and get real-time feedback.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 hover:shadow-xl transition-shadow duration-300">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-indigo-50 rounded-lg"><FileText className="w-5 h-5 text-indigo-600" /></div>
                    <h3 className="font-black text-slate-800 text-lg">Your Resume</h3>
                  </div>
                  <textarea 
                    className="w-full h-56 p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-sm bg-slate-50 text-black placeholder-slate-400 font-medium"
                    placeholder="Paste resume content here..."
                    value={inputs.resumeText}
                    onChange={(e) => setInputs(prev => ({ ...prev, resumeText: e.target.value }))}
                  />
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="resume-upload" />
                    <label htmlFor="resume-upload" className="inline-flex items-center gap-2 text-xs font-black text-indigo-600 cursor-pointer hover:bg-indigo-50 px-4 py-2 rounded-lg transition-colors uppercase tracking-widest">
                      Upload Snapshot
                    </label>
                    {inputs.resumeImage && (
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-slate-200 group">
                        <img src={inputs.resumeImage} className="w-full h-full object-cover" alt="Resume preview" />
                        <button type="button" onClick={() => setInputs(prev => ({ ...prev, resumeImage: null }))} className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 hover:shadow-xl transition-shadow duration-300">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-indigo-50 rounded-lg"><Briefcase className="w-5 h-5 text-indigo-600" /></div>
                    <h3 className="font-black text-slate-800 text-lg">Job Context</h3>
                  </div>
                  <textarea 
                    className="w-full h-56 p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-sm bg-slate-50 text-black placeholder-slate-400 font-medium"
                    placeholder="Paste job description here..."
                    value={inputs.jobDescription}
                    onChange={(e) => setInputs(prev => ({ ...prev, jobDescription: e.target.value }))}
                  />
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <select 
                      className="p-3 rounded-xl border border-slate-200 text-xs font-black bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500 text-black uppercase tracking-wider"
                      value={inputs.industry}
                      onChange={(e) => setInputs(prev => ({ ...prev, industry: e.target.value }))}
                    >
                      <option>Technology</option>
                      <option>Finance</option>
                      <option>Design</option>
                      <option>Marketing</option>
                      <option>Healthcare</option>
                    </select>
                    <select 
                      className="p-3 rounded-xl border border-slate-200 text-xs font-black bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500 text-black uppercase tracking-wider"
                      value={inputs.interviewLevel}
                      onChange={(e) => setInputs(prev => ({ ...prev, interviewLevel: e.target.value }))}
                    >
                      <option>Entry</option>
                      <option>Mid-Level</option>
                      <option>Senior</option>
                      <option>Executive</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
                <button type="button" onClick={clearInputs} className="w-full sm:w-auto px-8 py-4 rounded-2xl border border-slate-200 text-slate-600 font-black hover:bg-white hover:shadow-md transition-all uppercase tracking-widest text-sm">
                  Clear Form
                </button>
                <button type="submit" className="w-full sm:w-auto px-12 py-4 rounded-2xl bg-indigo-600 text-white font-black flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 uppercase tracking-widest text-sm">
                  <Sparkles className="w-5 h-5" />
                  Generate Coach
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'results' && (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            {state.isGenerating ? (
              <div className="flex flex-col items-center justify-center py-32 text-center">
                <div className="relative mb-8">
                  <div className="w-24 h-24 border-[6px] border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                  <BrainCircuit className="w-12 h-12 text-indigo-600 absolute inset-6 animate-pulse" />
                </div>
                <h3 className="text-4xl font-black text-slate-900 mb-4 tracking-tighter">Analyzing your edge...</h3>
                <p className="text-slate-500 font-medium max-w-sm mx-auto">Gemini is finding the exact questions that will test your experience against the role requirements.</p>
              </div>
            ) : state.error ? (
              <div className="bg-red-50 p-12 rounded-3xl border border-red-100 text-center shadow-lg">
                <AlertCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
                <h3 className="text-3xl font-black text-red-900">Wait, something went wrong</h3>
                <p className="text-red-700 mt-2 font-medium">{state.error}</p>
                <button onClick={() => setActiveTab('input')} className="mt-8 px-10 py-4 bg-red-600 text-white rounded-2xl font-black hover:bg-red-700 transition-all shadow-xl shadow-red-100">
                  Try Again
                </button>
              </div>
            ) : (
              <div className="space-y-8 pb-12">
                <div className="flex items-center justify-between pb-6 border-b border-slate-200">
                  <div>
                    <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Your Coach is Ready</h2>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">1 Credit was consumed</p>
                  </div>
                  <button onClick={() => window.print()} className="hidden sm:flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold hover:bg-slate-50 transition-all">
                    <RotateCcw className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid gap-6">
                  {state.questions.map((q, idx) => (
                    <QuestionCard 
                      key={q.id} 
                      question={q} 
                      index={idx + 1} 
                      resume={inputs.resumeText} 
                      jd={inputs.jobDescription}
                      onCreditAction={useCredit}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'pricing' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            <div className="text-center mb-16">
              <h2 className="text-4xl sm:text-6xl font-black text-slate-900 mb-6 tracking-tighter">Simple, transparent pricing.</h2>
              <p className="text-slate-500 text-xl font-medium">Get exactly the credits you need to prep for your dream role.</p>
            </div>

            <div className="grid sm:grid-cols-3 gap-8">
              {/* Free Tier */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 flex flex-col hover:border-indigo-200 transition-all">
                <h3 className="text-xl font-black text-slate-800 mb-2">Starter</h3>
                <p className="text-slate-500 text-sm mb-6">Experience the power of AI coaching.</p>
                <div className="text-4xl font-black text-slate-900 mb-8">$0<span className="text-sm text-slate-400 font-bold">/forever</span></div>
                <ul className="space-y-4 mb-10 flex-grow">
                  <li className="flex items-center gap-3 text-slate-600 font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5 text-indigo-600" /> 3 Initial Credits
                  </li>
                  <li className="flex items-center gap-3 text-slate-600 font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5 text-indigo-600" /> Standard Questions
                  </li>
                  <li className="flex items-center gap-3 text-slate-600 font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5 text-indigo-600" /> AI Feedback (Basic)
                  </li>
                </ul>
                <button disabled className="w-full py-4 rounded-2xl bg-slate-100 text-slate-400 font-black text-sm uppercase tracking-widest cursor-not-allowed">
                  Current Plan
                </button>
              </div>

              {/* Pro Tier */}
              <div className="bg-slate-900 p-8 rounded-3xl border-4 border-indigo-600 flex flex-col relative transform sm:scale-105 shadow-2xl">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">Most Popular</div>
                <h3 className="text-xl font-black text-white mb-2">Pro Prep</h3>
                <p className="text-slate-400 text-sm mb-6">For serious job seekers aiming high.</p>
                <div className="text-4xl font-black text-white mb-8">$19<span className="text-sm text-slate-400 font-bold">/one-time</span></div>
                <ul className="space-y-4 mb-10 flex-grow">
                  <li className="flex items-center gap-3 text-slate-300 font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5 text-indigo-400" /> 50 AI Credits
                  </li>
                  <li className="flex items-center gap-3 text-slate-300 font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5 text-indigo-400" /> Unlimited Retakes
                  </li>
                  <li className="flex items-center gap-3 text-slate-300 font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5 text-indigo-400" /> Personalized Coaching
                  </li>
                  <li className="flex items-center gap-3 text-slate-300 font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5 text-indigo-400" /> Interview Strategy Guide
                  </li>
                </ul>
                <button 
                  onClick={() => alert("Redirecting to checkout...")} 
                  className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black text-sm uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-900"
                >
                  Buy Now
                </button>
              </div>

              {/* Enterprise Tier */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 flex flex-col hover:border-indigo-200 transition-all">
                <h3 className="text-xl font-black text-slate-800 mb-2">Enterprise</h3>
                <p className="text-slate-500 text-sm mb-6">Custom solutions for coaching teams.</p>
                <div className="text-4xl font-black text-slate-900 mb-8">Custom</div>
                <ul className="space-y-4 mb-10 flex-grow">
                  <li className="flex items-center gap-3 text-slate-600 font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5 text-indigo-600" /> Team Dashboard
                  </li>
                  <li className="flex items-center gap-3 text-slate-600 font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5 text-indigo-600" /> Custom HR Models
                  </li>
                  <li className="flex items-center gap-3 text-slate-600 font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5 text-indigo-600" /> Priority Support
                  </li>
                </ul>
                <button 
                  onClick={() => alert("Our sales team will contact you shortly.")}
                  className="w-full py-4 rounded-2xl border border-slate-200 text-slate-900 font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition-all"
                >
                  Contact Sales
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 pt-16 pb-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="bg-indigo-600 p-1.5 rounded-lg">
                  <BrainCircuit className="w-5 h-5 text-white" />
                </div>
                <h4 className="text-xl font-black tracking-tighter text-slate-900">
                  Interview<span className="text-indigo-600">GPT</span>
                </h4>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed font-medium">
                The world's leading AI-powered interview preparation platform. Master the art of interviewing and land your dream job.
              </p>
              <div className="flex gap-3">
                <a href="#" className="p-2 bg-slate-50 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors"><Twitter className="w-5 h-5" /></a>
                <a href="#" className="p-2 bg-slate-50 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors"><Linkedin className="w-5 h-5" /></a>
                <a href="#" className="p-2 bg-slate-50 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors"><Github className="w-5 h-5" /></a>
              </div>
            </div>

            <div>
              <h5 className="font-black text-slate-900 text-sm uppercase tracking-widest mb-6">Product</h5>
              <ul className="space-y-3">
                <li><button onClick={() => setActiveTab('input')} className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">Question Generator</button></li>
                <li><button onClick={() => setActiveTab('pricing')} className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">Pricing Plans</button></li>
                <li><a href="#" className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">Success Stories</a></li>
                <li><a href="#" className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">Enterprise Tooling</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-black text-slate-900 text-sm uppercase tracking-widest mb-6">Company</h5>
              <ul className="space-y-3">
                <li><button onClick={() => openLegal('about')} className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">About Us</button></li>
                <li><a href="#" className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">Career Blog</a></li>
                <li><a href="#" className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">Press Kit</a></li>
                <li><a href="#" className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">Contact Support</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-black text-slate-900 text-sm uppercase tracking-widest mb-6">Legal</h5>
              <ul className="space-y-3">
                <li><button onClick={() => openLegal('privacy')} className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">Privacy Policy</button></li>
                <li><button onClick={() => openLegal('terms')} className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">Terms of Service</button></li>
                <li><a href="#" className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">Cookie Policy</a></li>
                <li><a href="#" className="text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors">GDPR Compliance</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">© 2025 InterviewGPT Inc. All rights reserved.</p>
            <div className="flex items-center gap-1 text-slate-400 font-bold text-xs uppercase tracking-widest">
              <Globe className="w-4 h-4" /> <span>English (US)</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal Modal */}
      {modalContent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-xl rounded-3xl p-8 shadow-2xl relative animate-in zoom-in-95 duration-300">
            <button onClick={() => setModalContent(null)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-3xl font-black text-slate-900 mb-6 tracking-tighter">{modalContent.title}</h3>
            <p className="text-slate-600 leading-relaxed font-medium">
              {modalContent.body}
            </p>
            <div className="mt-10 flex justify-end">
              <button onClick={() => setModalContent(null)} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-black uppercase tracking-widest text-xs hover:bg-indigo-700 transition-all">
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface QuestionCardProps {
  question: InterviewQuestion;
  index: number;
  resume: string;
  jd: string;
  onCreditAction: () => boolean;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, index, resume, jd, onCreditAction }) => {
  const [isPracticing, setIsPracticing] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const handleTest = async () => {
    if (!userAnswer.trim()) return;
    
    // Check credits before evaluating
    if (!onCreditAction()) return;

    setIsEvaluating(true);
    try {
      const res = await evaluateAnswer(question.question, userAnswer, resume, jd);
      setFeedback(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const resetPractice = () => {
    setFeedback(null);
    setUserAnswer('');
    setIsPracticing(false);
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Technical': return 'bg-blue-100 text-blue-800';
      case 'Behavioral': return 'bg-amber-100 text-amber-800';
      case 'Experience': return 'bg-purple-100 text-purple-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
      <div className="p-8">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-lg">
              {index}
            </span>
            <span className={`text-[11px] font-black uppercase tracking-widest px-3 py-1 rounded-lg ${getCategoryColor(question.category)}`}>
              {question.category}
            </span>
          </div>
          <button 
            onClick={() => setIsPracticing(!isPracticing)}
            className={`flex items-center gap-2 px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-widest transition-all ${
              isPracticing ? 'bg-slate-100 text-slate-500' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            {isPracticing ? 'Cancel' : 'Try practicing'}
            <ArrowRight className={`w-3 h-3 transition-transform ${isPracticing ? 'rotate-90' : ''}`} />
          </button>
        </div>

        <h4 className="text-2xl font-black text-slate-900 leading-tight mb-4 tracking-tighter">
          {question.question}
        </h4>

        {isPracticing ? (
          <div className="mt-8 pt-8 border-t border-slate-100 animate-in zoom-in-95 duration-200">
            {!feedback ? (
              <div className="space-y-6">
                <div className="bg-indigo-50/50 p-6 rounded-2xl flex gap-4 border border-indigo-100/50">
                  <div className="p-2 bg-indigo-100 rounded-lg h-fit"><Lightbulb className="w-5 h-5 text-indigo-600 shrink-0" /></div>
                  <div>
                    <p className="text-[10px] font-black text-indigo-900 uppercase tracking-widest mb-1">Coach's Pro-Tip</p>
                    <p className="text-sm text-indigo-900/80 leading-relaxed italic font-medium">"{question.proTip}"</p>
                  </div>
                </div>
                <textarea 
                  className="w-full h-40 p-6 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-medium bg-slate-50 text-black placeholder-slate-400"
                  placeholder="Draft your response here. Aim for STAR method (Situation, Task, Action, Result)..."
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                />
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Costs 1 Credit</span>
                  <button 
                    disabled={isEvaluating || !userAnswer.trim()}
                    onClick={handleTest}
                    className="px-10 py-3 bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100"
                  >
                    {isEvaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                    Evaluate Answer
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-2xl border-[5px] border-indigo-600 flex items-center justify-center bg-indigo-50 shadow-inner">
                      <span className="text-3xl font-black text-indigo-700 tracking-tighter">{feedback.score}<span className="text-sm opacity-40">/10</span></span>
                    </div>
                    <div>
                      <h5 className="font-black text-slate-900 text-xl tracking-tighter">Your Performance</h5>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Feedback Complete</p>
                    </div>
                  </div>
                  <button onClick={resetPractice} className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
                    <RotateCcw className="w-6 h-6" />
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-green-50 p-6 rounded-3xl border border-green-100">
                    <div className="flex items-center gap-2 mb-4">
                      <Trophy className="w-4 h-4 text-green-600" />
                      <h6 className="text-[10px] font-black text-green-900 uppercase tracking-widest">Top Strengths</h6>
                    </div>
                    <ul className="space-y-3">
                      {feedback.strengths.map((s, i) => (
                        <li key={i} className="text-sm text-green-800 flex items-start gap-3 font-medium">
                          <CheckCircle2 className="mt-1 w-3.5 h-3.5 text-green-500 shrink-0" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100">
                    <div className="flex items-center gap-2 mb-4">
                      <Lightbulb className="w-4 h-4 text-amber-600" />
                      <h6 className="text-[10px] font-black text-amber-900 uppercase tracking-widest">Refinement Areas</h6>
                    </div>
                    <ul className="space-y-3">
                      {feedback.improvements.map((im, i) => (
                        <li key={i} className="text-sm text-amber-800 flex items-start gap-3 font-medium">
                          <AlertCircle className="mt-1 w-3.5 h-3.5 text-amber-500 shrink-0" />
                          {im}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-2xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-indigo-900/50 rounded-lg"><MessageSquareQuote className="w-5 h-5 text-indigo-400" /></div>
                    <h6 className="text-[11px] font-black text-indigo-400 uppercase tracking-widest">The "Ideal" Response</h6>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed italic font-medium">
                    "{feedback.refinedAnswer}"
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 pt-6 border-t border-slate-100">
             <div className="flex items-center gap-2 mb-3">
               <ShieldCheck className="w-4 h-4 text-slate-400" />
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Interview Strategy</p>
             </div>
             <p className="text-sm text-slate-600 leading-relaxed font-medium">
               {question.purpose}
             </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
