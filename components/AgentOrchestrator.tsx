import React, { useEffect, useRef } from 'react';
import { LogEvent } from '../types';
import { Bot, Terminal, Cpu, Database, CheckCircle2, Circle, AlertCircle, Zap, Sparkles } from 'lucide-react';
import gsap from 'gsap';

interface AgentOrchestratorProps {
  logs: LogEvent[];
}

export const AgentOrchestrator: React.FC<AgentOrchestratorProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const logsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Ensure container is visible
    if (containerRef.current) {
      gsap.set(containerRef.current, { opacity: 1, x: 0 });
      gsap.from(containerRef.current, {
        x: -20,
        opacity: 0.8,
        duration: 0.4,
        ease: "power2.out",
        immediateRender: false
      });
    }
  }, []);

  useEffect(() => {
    // Auto scroll to bottom
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  useEffect(() => {
    // Animate new log entries
    if (logsRef.current && logs.length > 0) {
      const lastLog = logsRef.current.lastElementChild;
      if (lastLog) {
        gsap.from(lastLog, {
          x: -20,
          opacity: 0,
          duration: 0.4,
          ease: "power2.out"
        });
      }
    }
  }, [logs]);

  const getIcon = (actor: string) => {
    switch (actor) {
      case 'GenAI Orchestrator': return <Cpu className="w-5 h-5 text-purple-300" />;
      case 'IntentAgent': return <Bot className="w-5 h-5 text-blue-300" />;
      case 'MicroAppArchitectAgent': return <Terminal className="w-5 h-5 text-orange-300" />;
      case 'Data Fetcher': return <Database className="w-5 h-5 text-green-300" />;
      case 'Workflow Executor': return <Zap className="w-5 h-5 text-yellow-300" />;
      case 'Automation Scheduler': return <Sparkles className="w-5 h-5 text-pink-300" />;
      default: return <Circle className="w-5 h-5 text-white/60" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'success': return 'text-emerald-300';
      case 'error': return 'text-red-300';
      case 'warning': return 'text-yellow-300';
      default: return 'text-white/70';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'success': return <CheckCircle2 className="w-3 h-3 text-emerald-300" />;
      case 'error': return <AlertCircle className="w-3 h-3 text-red-300" />;
      case 'warning': return <AlertCircle className="w-3 h-3 text-yellow-300" />;
      default: return <Circle className="w-3 h-3 text-white/50" />;
    }
  };

  return (
    <div 
      ref={containerRef}
      className="bg-black/30 backdrop-blur-xl rounded-2xl border border-white/5 overflow-hidden h-[600px] flex flex-col"
      style={{ opacity: 1, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/5 bg-black/20 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-600/30 rounded border border-indigo-500/30">
            <Cpu className="w-4 h-4 text-indigo-300" />
          </div>
          <h3 className="text-xs font-medium text-white/90">System Logs</h3>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-500/15 backdrop-blur-sm rounded border border-emerald-500/25">
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
          <span className="text-[10px] text-emerald-300 font-medium">LIVE</span>
        </div>
      </div>
      
      {/* Logs */}
      <div ref={logsRef} className="flex-1 overflow-y-auto p-3 space-y-2 text-xs bg-black/10 backdrop-blur-sm">
        {logs.length === 0 && (
          <div className="text-center text-white/40 mt-20">
            <Circle className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="font-normal text-xs">Waiting for activity...</p>
          </div>
        )}
        
        {logs.map((log) => (
          <div 
            key={log.id} 
            className="p-3 bg-black/20 backdrop-blur-sm rounded-lg border border-white/5 hover:bg-black/30 hover:border-white/10 transition-all"
            onMouseEnter={(e) => {
              gsap.to(e.currentTarget, {
                x: 2,
                duration: 0.15,
                ease: "power2.out"
              });
            }}
            onMouseLeave={(e) => {
              gsap.to(e.currentTarget, {
                x: 0,
                duration: 0.15,
                ease: "power2.out"
              });
            }}
          >
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 shrink-0 p-1 bg-black/30 rounded border border-white/5">
                {getIcon(log.actor)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`font-medium text-xs flex items-center gap-1 ${
                    log.status === 'success' ? 'text-emerald-300' :
                    log.status === 'error' ? 'text-red-300' :
                    log.status === 'warning' ? 'text-yellow-300' :
                    'text-white/70'
                  }`}>
                    {getStatusIcon(log.status)}
                    {log.actor}
                  </span>
                  <span className="text-white/40 text-[9px] font-normal">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-white/80 text-xs leading-relaxed font-normal" style={{
                  textRendering: 'optimizeLegibility',
                  WebkitFontSmoothing: 'antialiased',
                  fontWeight: '400'
                }}>
                  {log.message}
                </p>
                {log.metadata && (
                  <div className="mt-2 p-2 bg-black/30 backdrop-blur-sm rounded border border-white/5 text-white/60 text-[9px] overflow-x-auto font-mono">
                    <pre>{JSON.stringify(log.metadata, null, 2)}</pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
