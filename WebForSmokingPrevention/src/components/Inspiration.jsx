import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';

const Inspiration = () => {
  const quotes = [
    "Every journey begins with a single step. Your decision to quit smoking is a powerful first step towards a healthier life.",
    "You are stronger than your cravings. Each moment you resist is a victory worth celebrating.",
    "Healing starts the moment you decide to quit. Your body is already thanking you for this brave choice.",
    "Don't let a single slip define your journey. Progress, not perfection, is what matters most.",
    "Your lungs are clearing, your heart is strengthening, and your future is brightening with each smoke-free day.",
    "The urge to smoke will pass whether you light up or not. Choose freedom over fleeting relief.",
    "Every cigarette you don't smoke is doing your body good. You're investing in your health with every choice.",
    "Quitting smoking is hard, but so is living with smoking-related diseases. Choose your hard wisely.",
    "You didn't come this far to only come this far. Keep pushing forward, one day at a time.",
    "The best time to plant a tree was 20 years ago. The second best time is now. Start your smoke-free journey today.",
    "Cravings are temporary, but your health is permanent. Make choices that your future self will thank you for.",
    "You are rewriting your story, one smoke-free moment at a time. Be proud of your courage.",
    "Breathing fresh air is a gift you give yourself. Embrace the freedom of being smoke-free.",
    "Your family believes in you, your body needs you, and your future depends on you. You can do this.",
    "Every day without smoking is a day your body heals, your mind clears, and your spirit strengthens."
  ];

  const [currentQuote, setCurrentQuote] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Get quote of the day based on date
    const today = new Date().toDateString();
    const savedQuoteDate = localStorage.getItem('quote_date');
    
    if (savedQuoteDate !== today) {
      // New day, get new quote
      const randomIndex = Math.floor(Math.random() * quotes.length);
      const quote = quotes[randomIndex];
      setCurrentQuote(quote);
      localStorage.setItem('daily_quote', quote);
      localStorage.setItem('quote_date', today);
    } else {
      // Same day, use saved quote
      const savedQuote = localStorage.getItem('daily_quote');
      setCurrentQuote(savedQuote || quotes[0]);
    }
  }, []);

  const getNewQuote = () => {
    setIsAnimating(true);
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * quotes.length);
      setCurrentQuote(quotes[randomIndex]);
      setIsAnimating(false);
    }, 300);
  };

  return (
    <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-3xl p-6 shadow-lg border border-yellow-100">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="text-amber-500" size={24} />
          <h3 className="text-xl font-bold text-gray-800">Today's Inspiration</h3>
        </div>
        <button
          onClick={getNewQuote}
          className="p-2 bg-white rounded-full hover:bg-amber-100 transition-colors shadow-md"
          title="Get new quote"
        >
          <RefreshCw className={`text-amber-600 ${isAnimating ? 'animate-spin' : ''}`} size={20} />
        </button>
      </div>
      
      <div className={`transition-opacity duration-300 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
        <p className="text-gray-700 text-base leading-relaxed italic">
          "{currentQuote}"
        </p>
      </div>

      <div className="mt-4 pt-4 border-t border-yellow-200">
        <p className="text-sm text-amber-700 font-medium">
          💪 Remember: You're stronger than you think!
        </p>
      </div>
    </div>
  );
};

export default Inspiration;
