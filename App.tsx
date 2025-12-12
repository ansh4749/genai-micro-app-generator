import React, { useState, useCallback, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { CommandBar } from './components/CommandBar';
import { AgentOrchestrator } from './components/AgentOrchestrator';
import { MicroAppContainer } from './components/MicroAppContainer';
import { LogEvent, AppState, MicroAppSpec } from './types';
import { runIntentAgent, runArchitectAgent, runDataFetcher } from './services/geminiService';
import { Sparkles } from 'lucide-react';
import gsap from 'gsap';

export default function App() {
  const [appState, setAppState] = useState<AppState>({
    phase: 'idle',
    logs: [],
    currentSpec: null,
    progress: 0
  });

  const [workflowExecuting, setWorkflowExecuting] = useState(false);
  const appRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate logo
      if (logoRef.current) {
        gsap.from(logoRef.current, {
          scale: 0,
          rotation: -180,
          duration: 0.8,
          ease: "back.out(1.5)",
          delay: 0.1
        });
      }

      // Animate header elements
      if (headerRef.current) {
        const leftSection = headerRef.current.querySelector('.flex.items-center.gap-3');
        const rightSection = headerRef.current.querySelector('.status-container');
        
        if (leftSection) {
          gsap.from(leftSection, {
            opacity: 0,
            x: -30,
            duration: 0.6,
            ease: "power3.out",
            delay: 0.3
          });
        }
        
        if (rightSection) {
          gsap.from(rightSection, {
            opacity: 0,
            x: 30,
            duration: 0.6,
            ease: "power3.out",
            delay: 0.4
          });
        }
      }

      // Animate background circles with floating effect
      const circles = document.querySelectorAll('.bg-blue-100, .bg-purple-100, .bg-indigo-100');
      gsap.from(circles, {
        scale: 0,
        opacity: 0,
        duration: 1.5,
        stagger: 0.2,
        ease: "power2.out",
        delay: 0.5
      });
      
      // Add floating animation to circles
      circles.forEach((circle, index) => {
        gsap.to(circle, {
          y: `+=${20 + index * 10}`,
          duration: 3 + index,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: 2 + index * 0.5
        });
      });
    }, appRef);

    return () => ctx.revert();
  }, []);

  const addLog = (actor: LogEvent['actor'], message: string, status: LogEvent['status'] = 'info', metadata?: any) => {
    const newLog: LogEvent = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      actor,
      message,
      status,
      metadata
    };
    setAppState(prev => ({ ...prev, logs: [...prev.logs, newLog] }));
  };

  const handleGoalSubmit = useCallback(async (goal: string) => {
    setAppState({ phase: 'analyzing', logs: [], currentSpec: null, progress: 10 });
    addLog('User', `Goal submitted: "${goal}"`, 'info');
    addLog('Client UI', 'Captured page context (simulated 512KB snapshot)', 'info');
    
    try {
      addLog('Backend API', 'Validating request and checking auth...', 'info');
      await new Promise(r => setTimeout(r, 600));
      addLog('Backend API', 'Request accepted. Forwarding to GenAI Orchestrator.', 'success');

      setAppState(prev => ({ ...prev, phase: 'analyzing', progress: 30 }));
      addLog('GenAI Orchestrator', 'Invoking IntentAgent...', 'info');
      
      const intentData = await runIntentAgent(goal, "Context: E-commerce browsing history, User Pref: Dark Mode");
      addLog('IntentAgent', 'Intent extracted successfully', 'success', intentData);

      setAppState(prev => ({ ...prev, phase: 'architecting', progress: 50 }));
      addLog('GenAI Orchestrator', 'Invoking MicroAppArchitectAgent with intent...', 'info');
      
      const partialSpec = await runArchitectAgent(intentData);
      addLog('MicroAppArchitectAgent', 'MicroApp Spec generated. Validating schema...', 'success');
      
      setAppState(prev => ({ 
        ...prev, 
        phase: 'populating', 
        currentSpec: partialSpec,
        progress: 70 
      }));
      addLog('Client UI', 'Rendering MicroApp skeleton...', 'info');

      addLog('GenAI Orchestrator', 'Fanning out to specialized agents (DataFetcher, ComparisonAgent)...', 'info');
      
      const fullSpec = await runDataFetcher(partialSpec);
      
      addLog('Data Fetcher', 'Data pipelines active. Content retrieved.', 'success');
      addLog('GenAI Orchestrator', 'Spec resolution complete. Signing payload.', 'success');

      setAppState(prev => ({
        ...prev,
        phase: 'ready',
        currentSpec: fullSpec,
        progress: 100
      }));
      addLog('Client UI', 'MicroApp fully hydrated and interactive.', 'success');

    } catch (error: any) {
      console.error(error);
      const errorMessage = error.message || 'Unknown error occurred';
      
      // Check if it's a backend connection error
      if (errorMessage.includes('Backend server is not running')) {
        addLog('GenAI Orchestrator', 'Backend server is not running. Please start it with: cd backend && npm start', 'error');
        addLog('Client UI', 'Make sure you have OPENROUTER_API_KEY set in backend/.env file', 'warning');
      } else {
        addLog('GenAI Orchestrator', `Process failed: ${errorMessage}`, 'error');
      }
      
      setAppState(prev => ({ ...prev, phase: 'error' }));
    }
  }, []);

  const executeWorkflow = async () => {
    if (!appState.currentSpec?.workflow) return;
    
    setWorkflowExecuting(true);
    const steps = appState.currentSpec.workflow.steps;

    addLog('Workflow Executor', `Starting workflow execution: ${appState.currentSpec.title}`, 'info');

    for (const step of steps) {
      await new Promise(r => setTimeout(r, 1200));
      addLog('Workflow Executor', `Executing step: ${step.description}`, 'info', { action: step.action });
      
      if (step.action === 'external_api_call') {
        addLog('Backend API', 'Calling external endpoint...', 'warning');
      }
    }
    
    addLog('Workflow Executor', 'Workflow completed successfully.', 'success');
    addLog('Automation Scheduler', 'Registered monitoring job for this workflow.', 'info');
    setWorkflowExecuting(false);
  };

  return (
    <div 
      ref={appRef} 
      className="min-h-screen text-gray-100" 
      style={{ 
        width: '100%',
        minHeight: '100vh',
        margin: 0,
        padding: 0,
        overflow: 'visible',
        backgroundColor: '#1f2937'
      }}
    >
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
      
      {/* Subtle dusky gradient background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full opacity-40 blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full opacity-40 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full opacity-30 blur-3xl"></div>
      </div>

      {/* Header */}
      <header ref={headerRef} className="relative z-50 border-b border-gray-700/50 bg-gray-800/80 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              ref={logoRef}
              className="w-10 h-10 bg-gradient-to-br from-indigo-600/80 to-purple-600/80 rounded-lg flex items-center justify-center logo-container cursor-pointer border border-indigo-500/30"
              style={{ boxShadow: '0 4px 16px rgba(79, 70, 229, 0.2)' }}
              onMouseEnter={(e) => {
                gsap.to(e.currentTarget, {
                  rotation: 360,
                  scale: 1.1,
                  boxShadow: '0 6px 20px rgba(79, 70, 229, 0.3)',
                  duration: 0.5,
                  ease: "back.out(1.2)"
                });
              }}
              onMouseLeave={(e) => {
                gsap.to(e.currentTarget, {
                  rotation: 0,
                  scale: 1,
                  boxShadow: '0 4px 16px rgba(79, 70, 229, 0.2)',
                  duration: 0.3,
                  ease: "power2.out"
                });
              }}
            >
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white/95" style={{
                textRendering: 'optimizeLegibility',
                WebkitFontSmoothing: 'antialiased',
                fontWeight: '700',
                letterSpacing: '-0.02em'
              }}>
                MicroAppGen
              </h1>
              <p className="text-xs text-white/60 font-medium" style={{
                textRendering: 'optimizeLegibility',
                WebkitFontSmoothing: 'antialiased',
                fontWeight: '500'
              }}>AI-Powered App Generator</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs status-container">
            <div 
              className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/15 backdrop-blur-sm border border-emerald-500/25 rounded-lg status-badge cursor-pointer"
              onMouseEnter={(e) => {
                gsap.to(e.currentTarget, {
                  scale: 1.03,
                  backgroundColor: 'rgba(16, 185, 129, 0.2)',
                  duration: 0.2,
                  ease: "power2.out"
                });
              }}
              onMouseLeave={(e) => {
                gsap.to(e.currentTarget, {
                  scale: 1,
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  duration: 0.2,
                  ease: "power2.out"
                });
              }}
            >
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              <span className="text-emerald-300 font-medium text-[10px]">LIVE</span>
            </div>
            <span className="text-white/50 font-medium text-[10px]">12ms • US-EAST-1</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-20 max-w-7xl mx-auto px-6 py-12" style={{ minHeight: 'calc(100vh - 80px)' }}>
        {/* Command Bar Section */}
        <div className={`transition-all duration-500 relative z-50 ${appState.currentSpec ? 'mb-8' : 'flex items-center justify-center'}`} style={{ minHeight: appState.currentSpec ? 'auto' : 'calc(100vh - 200px)' }}>
          <CommandBar 
            onSubmit={handleGoalSubmit} 
            isProcessing={appState.phase !== 'idle' && appState.phase !== 'error' && appState.phase !== 'ready'} 
          />
        </div>

        {/* Results Section */}
        {appState.phase !== 'idle' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Observability */}
            <div className="lg:col-span-1">
              <AgentOrchestrator logs={appState.logs} />
            </div>

            {/* Right: Micro App */}
            <div className="lg:col-span-2">
              {appState.currentSpec ? (
                <MicroAppContainer 
                  spec={appState.currentSpec} 
                  onExecuteWorkflow={executeWorkflow}
                  isExecuting={workflowExecuting}
                />
              ) : (
                <div className="w-full h-[500px] bg-black/20 backdrop-blur-xl rounded-2xl border border-white/5 flex items-center justify-center">
                  <div className="text-center space-y-5">
                    <div className="relative">
                      <div className="w-16 h-16 border-2 border-white/10 border-t-indigo-400/60 rounded-full animate-spin mx-auto"></div>
                    </div>
                    <p className="text-white/70 text-xs uppercase tracking-widest font-medium">
                      {appState.phase === 'analyzing' && 'Analyzing Intent...'}
                      {appState.phase === 'architecting' && 'Architecting Solution...'}
                      {appState.phase === 'populating' && 'Populating Data...'}
                    </p>
                    <p className="text-white/90 text-3xl font-bold">{appState.progress}%</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
