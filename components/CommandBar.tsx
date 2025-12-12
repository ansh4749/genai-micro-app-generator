import React, { useState, useRef, useEffect } from 'react';
import { Send, Plane, Headphones, TrendingUp } from 'lucide-react';
import gsap from 'gsap';

interface CommandBarProps {
  onSubmit: (goal: string) => void;
  isProcessing: boolean;
}

export const CommandBar: React.FC<CommandBarProps> = ({ onSubmit, isProcessing }) => {
  const [input, setInput] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const examplesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate title with split text effect
      if (titleRef.current) {
        const text = titleRef.current.textContent || '';
        titleRef.current.innerHTML = text.split('').map((char, i) => 
          char === ' ' ? '&nbsp;' : `<span style="display: inline-block; opacity: 0;">${char}</span>`
        ).join('');
        
        gsap.to(titleRef.current.querySelectorAll('span'), {
          opacity: 1,
          duration: 0.05,
          stagger: 0.02,
          ease: "power2.out",
          delay: 0.2
        });
      }

      // Animate subtitle
      if (subtitleRef.current) {
        gsap.from(subtitleRef.current, {
          opacity: 0,
          y: 20,
          duration: 0.8,
          ease: "power3.out",
          delay: 0.6
        });
      }

      // Animate input form
      if (formRef.current) {
        gsap.from(formRef.current, {
          opacity: 0,
          y: 30,
          scale: 0.95,
          duration: 0.8,
          ease: "back.out(1.2)",
          delay: 0.8
        });
      }

      // Animate example buttons with stagger (only if not processing and examples exist)
      if (examplesRef.current && !isProcessing) {
        const buttons = examplesRef.current.querySelectorAll('button');
        if (buttons.length > 0) {
          gsap.from(buttons, {
            opacity: 0,
            y: 20,
            scale: 0.9,
            duration: 0.5,
            stagger: 0.1,
            ease: "back.out(1.1)",
            delay: 1.2
          });
        }
      }
    }, containerRef);

    // Focus input after animations
    const focusTimer = setTimeout(() => {
      if (inputRef.current && !isProcessing) {
        inputRef.current.focus();
      }
    }, 1500);

    return () => {
      ctx.revert();
      clearTimeout(focusTimer);
    };
  }, [isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      onSubmit(input);
      setInput('');
    }
  };

  const handleExampleClick = (example: string) => {
    setInput(example);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="w-full max-w-3xl mx-auto relative z-50">
      <style>{`
        input::placeholder {
          color: #6b7280 !important;
          font-weight: 500 !important;
          opacity: 1 !important;
          font-size: 1.125rem !important;
          transition: opacity 0.3s ease;
        }
        input:focus::placeholder {
          opacity: 0.6 !important;
        }
        input {
          font-weight: 600 !important;
          color: #f3f4f6 !important;
          background-color: transparent !important;
        }
        .input-container {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .example-btn {
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
        }
        .submit-btn {
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }
        .logo-container {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
        }
      `}</style>
      {/* Title */}
      <div className="text-center mb-8">
        <h2 
          ref={titleRef}
          className="text-5xl font-black mb-4 text-gray-300" 
          style={{
            textRendering: 'optimizeLegibility',
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            fontWeight: '900',
            color: '#d1d5db'
          }}
        >
          What would you like to build?
        </h2>
        <p 
          ref={subtitleRef}
          className="text-gray-400 text-base font-medium" 
          style={{
            textRendering: 'optimizeLegibility',
            WebkitFontSmoothing: 'antialiased',
            fontWeight: '500',
            color: '#9ca3af'
          }}
        >
          Describe your goal and I'll create a custom interface.
        </p>
      </div>

      {/* Input Form */}
      <form ref={formRef} onSubmit={handleSubmit} className="relative group z-50">
        <div 
          className="relative bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-3 shadow-lg transition-all duration-300 hover:border-gray-600 focus-within:border-purple-500/60 input-container"
          style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}
          onMouseEnter={(e) => {
            gsap.to(e.currentTarget, {
              boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
              scale: 1.01,
              borderColor: 'rgba(156, 163, 175, 0.6)',
              duration: 0.3,
              ease: "power2.out"
            });
          }}
          onMouseLeave={(e) => {
            if (document.activeElement !== inputRef.current) {
              gsap.to(e.currentTarget, {
                boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
                scale: 1,
                borderColor: 'rgba(75, 85, 99, 0.5)',
                duration: 0.3,
                ease: "power2.out"
              });
            }
          }}
        >
          <div className="flex items-center gap-3 relative z-10">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
              }}
              onFocus={(e) => {
                gsap.to(e.currentTarget.parentElement?.parentElement, {
                  borderColor: 'rgba(147, 51, 234, 0.6)',
                  boxShadow: "0 0 0 3px rgba(147, 51, 234, 0.2)",
                  duration: 0.3,
                  ease: "power2.out"
                });
              }}
              onBlur={(e) => {
                gsap.to(e.currentTarget.parentElement?.parentElement, {
                  borderColor: 'rgba(75, 85, 99, 0.5)',
                  boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
                  duration: 0.3,
                  ease: "power2.out"
                });
              }}
              placeholder="e.g., Plan my trip to Tokyo, Compare headphones..."
              disabled={isProcessing}
              className="flex-1 bg-transparent text-gray-100 text-lg py-3 px-2 focus:outline-none focus:ring-0 disabled:opacity-50 relative z-20 font-semibold"
              style={{ 
                opacity: 1, 
                visibility: 'visible',
                color: '#f3f4f6',
                fontWeight: '600',
                caretColor: '#a78bfa',
                textRendering: 'optimizeLegibility',
                fontSmooth: 'always',
                WebkitFontSmoothing: 'antialiased',
                MozOsxFontSmoothing: 'grayscale',
                transition: 'all 0.2s ease'
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isProcessing}
              className="p-3 bg-indigo-600/80 hover:bg-indigo-500/80 rounded-lg text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95 relative z-20 flex items-center justify-center submit-btn"
              style={{ 
                minWidth: '44px', 
                minHeight: '44px'
              }}
              onMouseEnter={(e) => {
                if (!e.currentTarget.disabled) {
                  gsap.to(e.currentTarget, {
                    scale: 1.05,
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
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Examples */}
      {!isProcessing && (
        <div ref={examplesRef} className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => handleExampleClick("Plan my trip to Tokyo for next week")}
            className="example-btn px-4 py-2.5 bg-gray-800/60 backdrop-blur-sm hover:bg-gray-700/60 border border-gray-700/50 hover:border-gray-600 rounded-lg text-sm text-gray-300 hover:text-gray-100 transition-all font-semibold flex items-center gap-2"
            onMouseEnter={(e) => {
              gsap.to(e.currentTarget, {
                y: -2,
                duration: 0.2,
                ease: "power2.out"
              });
            }}
            onMouseLeave={(e) => {
              gsap.to(e.currentTarget, {
                y: 0,
                duration: 0.2,
                ease: "power2.out"
              });
            }}
          >
            <Plane className="w-4 h-4" />
            <span>Plan Trip</span>
          </button>
          <button
            onClick={() => handleExampleClick("Compare best noise cancelling headphones under $300")}
            className="example-btn px-4 py-2.5 bg-gray-800/60 backdrop-blur-sm hover:bg-gray-700/60 border border-gray-700/50 hover:border-gray-600 rounded-lg text-sm text-gray-300 hover:text-gray-100 transition-all font-semibold flex items-center gap-2"
            onMouseEnter={(e) => {
              gsap.to(e.currentTarget, {
                y: -2,
                duration: 0.2,
                ease: "power2.out"
              });
            }}
            onMouseLeave={(e) => {
              gsap.to(e.currentTarget, {
                y: 0,
                duration: 0.2,
                ease: "power2.out"
              });
            }}
          >
            <Headphones className="w-4 h-4" />
            <span>Compare Headphones</span>
          </button>
          <button
            onClick={() => handleExampleClick("Monitor tech stock trends")}
            className="example-btn px-4 py-2.5 bg-gray-800/60 backdrop-blur-sm hover:bg-gray-700/60 border border-gray-700/50 hover:border-gray-600 rounded-lg text-sm text-gray-300 hover:text-gray-100 transition-all font-semibold flex items-center gap-2"
            onMouseEnter={(e) => {
              gsap.to(e.currentTarget, {
                y: -2,
                duration: 0.2,
                ease: "power2.out"
              });
            }}
            onMouseLeave={(e) => {
              gsap.to(e.currentTarget, {
                y: 0,
                duration: 0.2,
                ease: "power2.out"
              });
            }}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Monitor Stocks</span>
          </button>
        </div>
      )}
    </div>
  );
};
