import React, { useState, useEffect, useRef } from 'react';
import { MicroAppSpec, MicroAppView } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';
import { Zap, Download } from 'lucide-react';
import gsap from 'gsap';

interface MicroAppContainerProps {
  spec: MicroAppSpec | null;
  onExecuteWorkflow: () => void;
  isExecuting: boolean;
}

export const MicroAppContainer: React.FC<MicroAppContainerProps> = ({ spec, onExecuteWorkflow, isExecuting }) => {
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (spec?.views.length) {
      setActiveViewId(spec.views[0].id);
    }
  }, [spec]);

  useEffect(() => {
    // Ensure container is visible
    if (containerRef.current && spec) {
      gsap.set(containerRef.current, { opacity: 1, scale: 1, y: 0 });
      gsap.from(containerRef.current, {
        scale: 0.98,
        opacity: 0.8,
        y: 10,
        duration: 0.4,
        ease: "power2.out",
        immediateRender: false
      });
    }
  }, [spec]);

  if (!spec) return null;

  const activeView = spec.views.find(v => v.id === activeViewId) || spec.views[0];

  return (
    <div 
      ref={containerRef}
      className="bg-black/30 backdrop-blur-xl rounded-2xl border border-white/5 overflow-hidden"
      style={{ opacity: 1, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/5 bg-black/20 backdrop-blur-md flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white/95 flex items-center gap-2" style={{ 
            textRendering: 'optimizeLegibility',
            WebkitFontSmoothing: 'antialiased',
            fontWeight: '600',
            letterSpacing: '-0.01em'
          }}>
            <div className="w-2 h-2 bg-emerald-400/70 rounded-full animate-pulse"></div>
            {spec.title}
          </h3>
          <p className="text-xs text-white/60 mt-1 font-normal" style={{ 
            textRendering: 'optimizeLegibility',
            WebkitFontSmoothing: 'antialiased',
            fontWeight: '400'
          }}>{spec.description}</p>
        </div>
        <div className="flex items-center gap-2">
          {spec.workflow.one_click && (
            <button
              onClick={onExecuteWorkflow}
              disabled={isExecuting}
              className="px-4 py-2 bg-emerald-600/80 hover:bg-emerald-500/80 text-white rounded-lg text-xs font-medium disabled:opacity-50 transition-all flex items-center gap-2"
              onMouseEnter={(e) => {
                if (!e.currentTarget.disabled) {
                  gsap.to(e.currentTarget, {
                    scale: 1.03,
                    duration: 0.2,
                    ease: "power2.out"
                  });
                }
              }}
              onMouseLeave={(e) => {
                gsap.to(e.currentTarget, {
                  scale: 1,
                  duration: 0.2,
                  ease: "power2.out"
                });
              }}
            >
              <Zap className="w-3.5 h-3.5" />
              {isExecuting ? 'Running...' : 'Execute'}
            </button>
          )}
          <button 
            className="p-2 hover:bg-white/5 rounded-lg transition-colors"
            onMouseEnter={(e) => {
              gsap.to(e.currentTarget, {
                scale: 1.05,
                duration: 0.2,
                ease: "power2.out"
              });
            }}
            onMouseLeave={(e) => {
              gsap.to(e.currentTarget, {
                scale: 1,
                duration: 0.2,
                ease: "power2.out"
              });
            }}
          >
            <Download className="w-4 h-4 text-white/70" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      {spec.views.length > 1 && (
        <div className="flex border-b border-white/5 bg-black/10 backdrop-blur-sm">
          {spec.views.map(view => (
            <button
              key={view.id}
              onClick={(e) => {
                setActiveViewId(view.id);
                gsap.from(e.currentTarget, {
                  scale: 0.98,
                  duration: 0.15,
                  ease: "power2.out"
                });
              }}
              data-tab-button
              className={`px-5 py-2.5 text-xs font-medium transition-all ${
                activeViewId === view.id
                  ? 'text-white border-b-2 border-indigo-400/60 bg-black/10'
                  : 'text-white/50 hover:text-white/70 hover:bg-black/5'
              }`}
            >
              {view.title}
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      <div className="p-5 min-h-[400px] bg-black/10 backdrop-blur-sm">
        {spec.status === 'generating' && (
          <div className="absolute inset-0 bg-black/30 backdrop-blur-md flex items-center justify-center rounded-2xl z-10 border border-white/5">
            <div className="text-center">
              <div className="w-12 h-12 border-2 border-white/10 border-t-indigo-400/60 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-white/70 text-xs font-medium">Generating content...</p>
            </div>
          </div>
        )}

        <ViewRenderer view={activeView} />
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-white/5 bg-black/20 backdrop-blur-md flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <span className={`px-2 py-1 rounded font-medium text-[10px] ${
            spec.status === 'ready' 
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
              : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
          }`}>
            {spec.status.toUpperCase()}
          </span>
          <span className="text-white/50 font-normal text-[10px]">ID: {spec.microapp_id.substring(0, 8)}</span>
        </div>
        {spec.automations && spec.automations.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-white/50 font-normal text-[10px]">Automations:</span>
            {spec.automations.map(auto => (
              <span key={auto.id} className="px-2 py-1 bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30 font-medium text-[10px]">
                {auto.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ViewRenderer: React.FC<{ view: MicroAppView }> = ({ view }) => {
  const viewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewRef.current) {
      gsap.set(viewRef.current, { opacity: 1, x: 0 });
      gsap.from(viewRef.current, {
        opacity: 0.9,
        x: 10,
        duration: 0.3,
        ease: "power2.out",
        immediateRender: false
      });
    }
  }, [view]);

  if (!view.data && !view.type) return null;

  if (!view.data) {
      return (
        <div ref={viewRef} className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-4 bg-gray-200 rounded animate-pulse"></div>
          ))}
        </div>
      );
  }

  switch (view.type) {
    case 'dashboard':
      return (
        <div ref={viewRef} className="w-full">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={view.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <RechartsTooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(0,0,0,0.9)', 
                  backdropFilter: 'blur(10px)',
                  borderColor: 'rgba(255,255,255,0.1)', 
                  color: '#f3f4f6',
                  borderRadius: '8px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                  fontWeight: '500'
                }} 
              />
              <Bar dataKey="value" fill="url(#colorGradient)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#818cf8" stopOpacity={0.7}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      );
    
    case 'comparison':
    case 'list':
      const keys = view.data.length > 0 ? Object.keys(view.data[0]) : [];
      return (
        <div ref={viewRef} className="overflow-x-auto rounded-lg border border-white/5 bg-black/20 backdrop-blur-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-black/30 backdrop-blur-sm border-b border-white/5">
              <tr>
                {keys.map(k => (
                  <th key={k} className="px-4 py-2.5 text-white/80 font-medium text-xs">
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {view.data.map((row: any, i: number) => (
                <tr 
                  key={i} 
                  className="hover:bg-black/20 transition-colors"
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
                  {keys.map(k => (
                    <td key={k} className="px-4 py-2.5 text-white/70 font-normal text-xs">
                      {row[k]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'summary':
      return (
        <div ref={viewRef} className="p-5 bg-black/20 backdrop-blur-sm rounded-lg border border-white/5">
          <p className="text-white/70 leading-relaxed font-normal text-sm">
            {typeof view.data === 'string' ? view.data : JSON.stringify(view.data)}
          </p>
        </div>
      );

    case 'form':
      return (
        <div ref={viewRef} className="max-w-xl mx-auto space-y-4">
          {Object.keys(view.data || {}).map((key) => (
            <div key={key}>
              <label className="block text-xs font-medium text-white/80 mb-1.5 capitalize">
                {key.replace(/_/g, ' ')}
              </label>
              <input 
                type="text" 
                defaultValue={view.data[key]} 
                className="w-full bg-black/30 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-2 text-white/90 placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/50 font-normal text-sm"
              />
            </div>
          ))}
          <button 
            className="w-full py-3 bg-indigo-600/80 hover:bg-indigo-500/80 text-white rounded-lg font-medium transition-all"
            onMouseEnter={(e) => {
              gsap.to(e.currentTarget, {
                scale: 1.01,
                duration: 0.2,
                ease: "power2.out"
              });
            }}
            onMouseLeave={(e) => {
              gsap.to(e.currentTarget, {
                scale: 1,
                duration: 0.2,
                ease: "power2.out"
              });
            }}
          >
            Submit
          </button>
        </div>
      );

    default:
      return <div className="text-red-400">Unsupported view type: {view.type}</div>;
  }
};
