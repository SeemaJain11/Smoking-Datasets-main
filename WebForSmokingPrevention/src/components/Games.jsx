import React, { useState, useEffect } from 'react';
import { Gamepad2, X, Zap, Check, Target, Brain } from 'lucide-react';

const Games = () => {
  const [selectedGame, setSelectedGame] = useState(null);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">🎮 Distraction Games</h2>
      <p className="text-gray-600">
        Feeling a craving? Play a quick game to distract yourself and let the urge pass!
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => setSelectedGame('breathing')}
          className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 text-left hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <Brain size={32} className="mb-3" />
          <h3 className="text-xl font-bold mb-2">Breathing Exercise</h3>
          <p className="text-blue-100 text-sm">
            Calm your mind with guided breathing exercises
          </p>
        </button>

        <button
          onClick={() => setSelectedGame('memory')}
          className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl p-6 text-left hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <Target size={32} className="mb-3" />
          <h3 className="text-xl font-bold mb-2">Memory Match</h3>
          <p className="text-purple-100 text-sm">
            Test your memory and focus with this card matching game
          </p>
        </button>

        <button
          onClick={() => setSelectedGame('reaction')}
          className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl p-6 text-left hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <Zap size={32} className="mb-3" />
          <h3 className="text-xl font-bold mb-2">Reaction Time</h3>
          <p className="text-orange-100 text-sm">
            Test your reflexes and stay alert
          </p>
        </button>

        <button
          onClick={() => setSelectedGame('quiz')}
          className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl p-6 text-left hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <Gamepad2 size={32} className="mb-3" />
          <h3 className="text-xl font-bold mb-2">Health Quiz</h3>
          <p className="text-green-100 text-sm">
            Learn interesting facts about smoking cessation
          </p>
        </button>
      </div>

      {/* Game Modals */}
      {selectedGame === 'breathing' && <BreathingGame onClose={() => setSelectedGame(null)} />}
      {selectedGame === 'memory' && <MemoryGame onClose={() => setSelectedGame(null)} />}
      {selectedGame === 'reaction' && <ReactionGame onClose={() => setSelectedGame(null)} />}
      {selectedGame === 'quiz' && <QuizGame onClose={() => setSelectedGame(null)} />}
    </div>
  );
};

// Breathing Exercise Game
const BreathingGame = ({ onClose }) => {
  const [phase, setPhase] = useState('inhale');
  const [count, setCount] = useState(4);
  const [round, setRound] = useState(1);

  useEffect(() => {
    if (count > 0) {
      const timer = setTimeout(() => setCount(count - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      if (phase === 'inhale') {
        setPhase('hold');
        setCount(4);
      } else if (phase === 'hold') {
        setPhase('exhale');
        setCount(4);
      } else {
        if (round < 5) {
          setPhase('inhale');
          setCount(4);
          setRound(round + 1);
        }
      }
    }
  }, [count, phase, round]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-gray-800">Breathing Exercise</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X size={24} />
          </button>
        </div>

        <div className="text-center">
          <div className="mb-6">
            <div className={`w-48 h-48 mx-auto rounded-full flex items-center justify-center transition-all duration-1000 ${
              phase === 'inhale' ? 'bg-blue-200 scale-110' : 
              phase === 'hold' ? 'bg-purple-200 scale-110' : 
              'bg-green-200 scale-90'
            }`}>
              <div className="text-center">
                <div className="text-6xl font-bold text-gray-800">{count}</div>
                <div className="text-xl font-semibold text-gray-600 capitalize mt-2">{phase}</div>
              </div>
            </div>
          </div>

          <div className="text-lg text-gray-600 mb-4">
            {phase === 'inhale' && '🌬️ Breathe in slowly through your nose'}
            {phase === 'hold' && '⏸️ Hold your breath'}
            {phase === 'exhale' && '😮‍💨 Exhale slowly through your mouth'}
          </div>

          <div className="text-sm text-gray-500">
            Round {round} of 5
          </div>

          {round === 5 && count === 0 && (
            <div className="mt-4 p-4 bg-green-100 rounded-xl">
              <p className="text-green-800 font-semibold">✅ Great job! You completed the exercise!</p>
              <p className="text-green-600 text-sm mt-2">Your craving should be weaker now. Keep going!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Memory Match Game
const MemoryGame = ({ onClose }) => {
  const symbols = ['🍎', '🥦', '🏃', '💪', '❤️', '🧘', '🥗', '💧'];
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    // Initialize cards
    const gameCards = [...symbols, ...symbols]
      .sort(() => Math.random() - 0.5)
      .map((symbol, index) => ({ id: index, symbol, flipped: false }));
    setCards(gameCards);
  }, []);

  const handleCardClick = (id) => {
    if (flipped.length === 2 || flipped.includes(id) || matched.includes(id)) return;

    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(moves + 1);
      const [first, second] = newFlipped;
      if (cards[first].symbol === cards[second].symbol) {
        setMatched([...matched, first, second]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  const isGameWon = matched.length === cards.length && cards.length > 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-800">Memory Match</h3>
            <p className="text-sm text-gray-600">Moves: {moves}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X size={24} />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-6">
          {cards.map((card) => (
            <button
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className={`aspect-square rounded-xl text-3xl flex items-center justify-center transition-all duration-300 ${
                flipped.includes(card.id) || matched.includes(card.id)
                  ? 'bg-gradient-to-br from-green-400 to-green-500'
                  : 'bg-gradient-to-br from-gray-300 to-gray-400'
              }`}
            >
              {(flipped.includes(card.id) || matched.includes(card.id)) ? card.symbol : '?'}
            </button>
          ))}
        </div>

        {isGameWon && (
          <div className="p-4 bg-green-100 rounded-xl text-center">
            <p className="text-green-800 font-semibold text-lg">🎉 You Won!</p>
            <p className="text-green-600 text-sm mt-2">Completed in {moves} moves!</p>
            <p className="text-gray-600 text-sm mt-2">Great job distracting yourself! 💪</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Reaction Time Game
const ReactionGame = ({ onClose }) => {
  const [gameState, setGameState] = useState('ready'); // ready, waiting, click, result
  const [startTime, setStartTime] = useState(0);
  const [reactionTime, setReactionTime] = useState(0);
  const [attempts, setAttempts] = useState([]);

  const startGame = () => {
    setGameState('waiting');
    const delay = Math.random() * 3000 + 1000; // 1-4 seconds
    setTimeout(() => {
      setGameState('click');
      setStartTime(Date.now());
    }, delay);
  };

  const handleClick = () => {
    if (gameState === 'waiting') {
      setGameState('too-soon');
      return;
    }
    if (gameState === 'click') {
      const time = Date.now() - startTime;
      setReactionTime(time);
      setAttempts([...attempts, time]);
      setGameState('result');
    }
  };

  const reset = () => {
    setGameState('ready');
    setReactionTime(0);
  };

  const avgTime = attempts.length > 0 ? Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length) : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-800">Reaction Time</h3>
            {attempts.length > 0 && (
              <p className="text-sm text-gray-600">Average: {avgTime}ms</p>
            )}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X size={24} />
          </button>
        </div>

        <div
          onClick={handleClick}
          className={`h-64 rounded-2xl flex items-center justify-center cursor-pointer transition-all duration-300 ${
            gameState === 'ready' ? 'bg-blue-500' :
            gameState === 'waiting' ? 'bg-red-500' :
            gameState === 'click' ? 'bg-green-500' :
            gameState === 'too-soon' ? 'bg-orange-500' :
            'bg-purple-500'
          }`}
        >
          <div className="text-white text-center p-6">
            {gameState === 'ready' && (
              <div>
                <Zap size={64} className="mx-auto mb-4" />
                <p className="text-xl font-bold">Click to Start</p>
                <p className="text-sm mt-2">Wait for green, then click!</p>
              </div>
            )}
            {gameState === 'waiting' && (
              <div>
                <p className="text-2xl font-bold">Wait for it...</p>
              </div>
            )}
            {gameState === 'click' && (
              <div>
                <p className="text-3xl font-bold">CLICK NOW!</p>
              </div>
            )}
            {gameState === 'too-soon' && (
              <div>
                <p className="text-2xl font-bold mb-4">Too Soon!</p>
                <button onClick={reset} className="bg-white text-orange-600 px-6 py-2 rounded-xl font-semibold">
                  Try Again
                </button>
              </div>
            )}
            {gameState === 'result' && (
              <div>
                <p className="text-4xl font-bold mb-2">{reactionTime}ms</p>
                <p className="text-lg mb-4">
                  {reactionTime < 200 ? '🔥 Amazing!' :
                   reactionTime < 300 ? '👍 Great!' :
                   reactionTime < 400 ? '✅ Good!' : '💪 Keep practicing!'}
                </p>
                <button onClick={reset} className="bg-white text-purple-600 px-6 py-2 rounded-xl font-semibold">
                  Play Again
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 text-center text-sm text-gray-600">
          Craving lasts about 3-5 minutes. Keep playing! 🎯
        </div>
      </div>
    </div>
  );
};

// Quiz Game
const QuizGame = ({ onClose }) => {
  const quizData = [
    {
      question: "How long after quitting does your heart rate drop to normal levels?",
      options: ["20 minutes", "2 hours", "1 day", "1 week"],
      correct: 0,
      explanation: "Within 20 minutes of quitting, your heart rate and blood pressure drop."
    },
    {
      question: "How much does your risk of heart disease drop after 1 year smoke-free?",
      options: ["25%", "50%", "75%", "100%"],
      correct: 1,
      explanation: "After 1 year, your risk of heart disease is about half that of a smoker."
    },
    {
      question: "What percentage of smokers successfully quit with support vs. alone?",
      options: ["10% vs 5%", "25% vs 10%", "50% vs 25%", "75% vs 50%"],
      correct: 1,
      explanation: "With support and treatment, quit rates can be 2-3 times higher than going it alone."
    },
    {
      question: "How long do most nicotine cravings last?",
      options: ["30 seconds", "3-5 minutes", "15 minutes", "1 hour"],
      correct: 1,
      explanation: "Most cravings peak and pass within 3-5 minutes. Just ride it out!"
    },
    {
      question: "After how many years smoke-free is your stroke risk the same as a non-smoker?",
      options: ["1 year", "5 years", "10 years", "15 years"],
      correct: 2,
      explanation: "After 5-15 years, your stroke risk is reduced to that of a non-smoker."
    }
  ];

  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  const handleAnswer = (index) => {
    setSelected(index);
    setShowExplanation(true);
    if (index === quizData[currentQ].correct) {
      setScore(score + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQ < quizData.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelected(null);
      setShowExplanation(false);
    }
  };

  const isQuizComplete = currentQ === quizData.length - 1 && showExplanation;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-800">Health Quiz</h3>
            <p className="text-sm text-gray-600">Question {currentQ + 1} of {quizData.length}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X size={24} />
          </button>
        </div>

        {!isQuizComplete ? (
          <>
            <div className="mb-6">
              <p className="text-lg font-semibold text-gray-800 mb-4">
                {quizData[currentQ].question}
              </p>

              <div className="space-y-3">
                {quizData[currentQ].options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswer(index)}
                    disabled={selected !== null}
                    className={`w-full p-4 rounded-xl text-left transition-all duration-300 ${
                      selected === null
                        ? 'bg-gray-100 hover:bg-gray-200'
                        : index === quizData[currentQ].correct
                        ? 'bg-green-500 text-white'
                        : selected === index
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {selected !== null && (
                        <div>
                          {index === quizData[currentQ].correct ? (
                            <Check size={20} />
                          ) : selected === index ? (
                            <X size={20} />
                          ) : null}
                        </div>
                      )}
                      <span>{option}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {showExplanation && (
              <div className="mb-4 p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-900">
                  <strong>Did you know?</strong> {quizData[currentQ].explanation}
                </p>
              </div>
            )}

            {showExplanation && currentQ < quizData.length - 1 && (
              <button
                onClick={nextQuestion}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300"
              >
                Next Question
              </button>
            )}
          </>
        ) : (
          <div className="text-center">
            <div className="text-6xl mb-4">
              {score === quizData.length ? '🏆' : score >= quizData.length * 0.7 ? '🎉' : '💪'}
            </div>
            <h4 className="text-2xl font-bold text-gray-800 mb-2">Quiz Complete!</h4>
            <p className="text-lg text-gray-600 mb-6">
              You scored {score} out of {quizData.length}
            </p>
            <p className="text-sm text-gray-600 mb-4">
              {score === quizData.length
                ? "Perfect score! You're a quit smoking expert! 🌟"
                : score >= quizData.length * 0.7
                ? "Great job! You know a lot about quitting smoking! 👏"
                : "Keep learning! Every step counts on your journey! 💪"}
            </p>
            <div className="p-4 bg-green-50 rounded-xl">
              <p className="text-green-800 text-sm">
                You've successfully distracted yourself from a craving! Keep it up! 🎯
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Games;
