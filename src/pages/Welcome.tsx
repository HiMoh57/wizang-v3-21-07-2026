import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle2, Rocket, Code, Zap } from 'lucide-react';
import { toast } from "sonner";

export default function Welcome() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [saving, setSaving] = useState(false);
    const [userData, setUserData] = useState({
        role: '',
        useCase: '',
        teamSize: ''
    });

    const handleComplete = async (finalTeamSize: string) => {
        setSaving(true);
        try {
            // Include the final selection manually since state update is async
            const finalData = { ...userData, teamSize: finalTeamSize };
            
            const { error } = await supabase.auth.updateUser({
                data: {
                    onboarding_completed: true,
                    role: finalData.role,
                    use_case: finalData.useCase,
                    team_size: finalData.teamSize,
                    onboarding_date: new Date().toISOString()
                }
            });

            if (error) throw error;
            
            toast.success("Profile setup complete!");
            navigate('/developer');
        } catch (error: any) {
            console.error('Onboarding save error:', error);
            toast.error("Failed to save profile. Please try again.");
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-6">
            <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full p-12 relative">
                {saving && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center rounded-3xl">
                        <div className="text-center">
                            <div className="animate-spin w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                            <p className="text-gray-600 font-medium">Setting up your dashboard...</p>
                        </div>
                    </div>
                )}
                
                {/* Progress */}
                <div className="flex items-center justify-between mb-12">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className="flex items-center flex-1">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${s <= step ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-400'
                                }`}>
                                {s < step ? <CheckCircle2 className="w-6 h-6" /> : s}
                            </div>
                            {s < 3 && <div className={`flex-1 h-1 mx-4 ${s < step ? 'bg-purple-600' : 'bg-gray-200'}`} />}
                        </div>
                    ))}
                </div>

                {/* Step 1: Role */}
                {step === 1 && (
                    <div className="text-center">
                        <Rocket className="w-16 h-16 text-purple-600 mx-auto mb-6" />
                        <h1 className="text-4xl font-bold text-black mb-4">Welcome to Wizang!</h1>
                        <p className="text-gray-600 mb-12">Let's personalize your experience</p>

                        <div className="space-y-4 max-w-md mx-auto">
                            <p className="text-left font-medium text-black mb-4">What best describes your role?</p>
                            {[
                                { value: 'developer', label: 'Developer / Engineer' },
                                { value: 'product', label: 'Product Manager' },
                                { value: 'founder', label: 'Founder / CEO' },
                                { value: 'other', label: 'Other' }
                            ].map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => {
                                        setUserData({ ...userData, role: option.value });
                                        setStep(2);
                                    }}
                                    className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-colors text-left font-medium"
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Step 2: Use Case */}
                {step === 2 && (
                    <div className="text-center">
                        <Code className="w-16 h-16 text-purple-600 mx-auto mb-6" />
                        <h2 className="text-3xl font-bold text-black mb-4">What are you building?</h2>
                        <p className="text-gray-600 mb-12">This helps us provide better recommendations</p>

                        <div className="space-y-4 max-w-md mx-auto">
                            {[
                                { value: 'chatbot', label: 'AI Chatbot / Assistant' },
                                { value: 'cell-agent', label: 'Autonomous Agent' },
                                { value: 'research', label: 'Research Tool' },
                                { value: 'rag', label: 'RAG Pipeline' },
                                { value: 'other', label: 'Something else' }
                            ].map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => {
                                        setUserData({ ...userData, useCase: option.value });
                                        setStep(3);
                                    }}
                                    className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-colors text-left font-medium"
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>

                        <button onClick={() => setStep(1)} className="mt-8 text-gray-500 hover:text-black">
                            ← Back
                        </button>
                    </div>
                )}

                {/* Step 3: Team Size */}
                {step === 3 && (
                    <div className="text-center">
                        <Zap className="w-16 h-16 text-purple-600 mx-auto mb-6" />
                        <h2 className="text-3xl font-bold text-black mb-4">Almost there!</h2>
                        <p className="text-gray-600 mb-12">How large is your team?</p>

                        <div className="space-y-4 max-w-md mx-auto">
                            {[
                                { value: 'solo', label: 'Just me' },
                                { value: 'small', label: '2-10 people' },
                                { value: 'medium', label: '11-50 people' },
                                { value: 'large', label: '50+ people' }
                            ].map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => handleComplete(option.value)}
                                    className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-colors text-left font-medium"
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>

                        <button onClick={() => setStep(2)} className="mt-8 text-gray-500 hover:text-black">
                            ← Back
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
