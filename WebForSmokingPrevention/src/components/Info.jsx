import React, { useState } from 'react';
import { AlertCircle, Heart, Lungs, Brain, Activity, TrendingDown, Shield } from 'lucide-react';

const Info = () => {
  const [expandedSection, setExpandedSection] = useState(null);

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">📚 Health Information</h2>

      {/* Reality of Smoking */}
      <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-3xl p-6 shadow-lg border border-red-100">
        <div className="flex items-start gap-3 mb-4">
          <AlertCircle className="text-red-600 flex-shrink-0" size={28} />
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">The Reality of Smoking</h3>
            <p className="text-gray-700 text-sm leading-relaxed">
              Smoking affects nearly every organ in your body and is responsible for nearly 1 in 5 deaths worldwide. 
              Understanding these risks is the first step towards a change.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white rounded-xl p-4 text-center shadow-md">
            <div className="text-3xl font-bold text-red-600 mb-1">90%</div>
            <div className="text-xs text-gray-600">of lung cancer cases</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-md">
            <div className="text-3xl font-bold text-orange-600 mb-1">30%</div>
            <div className="text-xs text-gray-600">higher stroke risk</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-md">
            <div className="text-3xl font-bold text-red-700 mb-1">12+</div>
            <div className="text-xs text-gray-600">years of life lost</div>
          </div>
        </div>
      </div>

      {/* Physical Health Impact */}
      <div className="bg-white rounded-3xl p-6 shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="text-green-600" size={24} />
          <h3 className="text-xl font-bold text-gray-800">Physical Health Impact</h3>
        </div>

        <div className="space-y-3">
          {/* Respiratory System */}
          <div 
            className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
              expandedSection === 'respiratory' ? 'border-red-300' : 'border-gray-200'
            }`}
          >
            <button
              onClick={() => toggleSection('respiratory')}
              className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors"
            >
              <Lungs className="text-red-500" size={24} />
              <div className="flex-1 text-left">
                <h4 className="font-semibold text-gray-800">Respiratory System</h4>
              </div>
              <span className="text-gray-400">{expandedSection === 'respiratory' ? '−' : '+'}</span>
            </button>
            {expandedSection === 'respiratory' && (
              <div className="px-4 pb-4 space-y-3 bg-red-50">
                <div className="bg-white p-3 rounded-xl">
                  <h5 className="font-semibold text-gray-800 mb-1">🫁 Lung Cancer</h5>
                  <p className="text-sm text-gray-600">Smoking causes 90% of lung cancer deaths. Risk drops significantly after quitting.</p>
                </div>
                <div className="bg-white p-3 rounded-xl">
                  <h5 className="font-semibold text-gray-800 mb-1">😮‍💨 COPD</h5>
                  <p className="text-sm text-gray-600">Chronic bronchitis and emphysema. Quitting slows progression dramatically.</p>
                </div>
                <div className="bg-white p-3 rounded-xl">
                  <h5 className="font-semibold text-gray-800 mb-1">🤧 Asthma</h5>
                  <p className="text-sm text-gray-600">Triggers attacks and worsens symptoms. Quitting improves breathing significantly.</p>
                </div>
              </div>
            )}
          </div>

          {/* Cardiovascular System */}
          <div 
            className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
              expandedSection === 'cardiovascular' ? 'border-red-300' : 'border-gray-200'
            }`}
          >
            <button
              onClick={() => toggleSection('cardiovascular')}
              className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors"
            >
              <Heart className="text-red-500" size={24} />
              <div className="flex-1 text-left">
                <h4 className="font-semibold text-gray-800">Cardiovascular System</h4>
              </div>
              <span className="text-gray-400">{expandedSection === 'cardiovascular' ? '−' : '+'}</span>
            </button>
            {expandedSection === 'cardiovascular' && (
              <div className="px-4 pb-4 space-y-3 bg-red-50">
                <div className="bg-white p-3 rounded-xl">
                  <h5 className="font-semibold text-gray-800 mb-1">❤️ Heart Disease</h5>
                  <p className="text-sm text-gray-600">Risk drops by 50% one year after quitting smoking.</p>
                </div>
                <div className="bg-white p-3 rounded-xl">
                  <h5 className="font-semibold text-gray-800 mb-1">🧠 Stroke</h5>
                  <p className="text-sm text-gray-600">30% higher risk. Drops to normal levels 5-15 years after quitting.</p>
                </div>
                <div className="bg-white p-3 rounded-xl">
                  <h5 className="font-semibold text-gray-800 mb-1">🩸 Blood Clots</h5>
                  <p className="text-sm text-gray-600">Smoking thickens blood and damages blood vessels. Improves within weeks.</p>
                </div>
              </div>
            )}
          </div>

          {/* Other Health Effects */}
          <div 
            className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
              expandedSection === 'other' ? 'border-red-300' : 'border-gray-200'
            }`}
          >
            <button
              onClick={() => toggleSection('other')}
              className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors"
            >
              <Brain className="text-red-500" size={24} />
              <div className="flex-1 text-left">
                <h4 className="font-semibold text-gray-800">Other Health Effects</h4>
              </div>
              <span className="text-gray-400">{expandedSection === 'other' ? '−' : '+'}</span>
            </button>
            {expandedSection === 'other' && (
              <div className="px-4 pb-4 space-y-3 bg-red-50">
                <div className="bg-white p-3 rounded-xl">
                  <h5 className="font-semibold text-gray-800 mb-1">🦴 Bone Health</h5>
                  <p className="text-sm text-gray-600">Increases osteoporosis risk. Bone density improves after quitting.</p>
                </div>
                <div className="bg-white p-3 rounded-xl">
                  <h5 className="font-semibold text-gray-800 mb-1">👁️ Vision</h5>
                  <p className="text-sm text-gray-600">Higher risk of cataracts and macular degeneration.</p>
                </div>
                <div className="bg-white p-3 rounded-xl">
                  <h5 className="font-semibold text-gray-800 mb-1">🦷 Oral Health</h5>
                  <p className="text-sm text-gray-600">Gum disease, tooth loss, and oral cancer risks decrease after quitting.</p>
                </div>
                <div className="bg-white p-3 rounded-xl">
                  <h5 className="font-semibold text-gray-800 mb-1">🤰 Reproductive Health</h5>
                  <p className="text-sm text-gray-600">Affects fertility and pregnancy outcomes. Improves rapidly after quitting.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Benefits of Quitting Timeline */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-6 shadow-lg border border-green-100">
        <div className="flex items-center gap-2 mb-4">
          <TrendingDown className="text-green-600" size={24} />
          <h3 className="text-xl font-bold text-gray-800">Benefits Timeline After Quitting</h3>
        </div>

        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-24 text-center">
              <div className="bg-green-600 text-white rounded-xl py-2 px-3 font-semibold text-sm">
                20 min
              </div>
            </div>
            <div className="flex-1 bg-white p-3 rounded-xl">
              <p className="text-sm text-gray-700">Heart rate and blood pressure drop to normal levels</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-24 text-center">
              <div className="bg-green-600 text-white rounded-xl py-2 px-3 font-semibold text-sm">
                12 hours
              </div>
            </div>
            <div className="flex-1 bg-white p-3 rounded-xl">
              <p className="text-sm text-gray-700">Carbon monoxide level in blood drops to normal</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-24 text-center">
              <div className="bg-green-600 text-white rounded-xl py-2 px-3 font-semibold text-sm">
                2 weeks
              </div>
            </div>
            <div className="flex-1 bg-white p-3 rounded-xl">
              <p className="text-sm text-gray-700">Circulation improves and lung function increases</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-24 text-center">
              <div className="bg-green-600 text-white rounded-xl py-2 px-3 font-semibold text-sm">
                1 month
              </div>
            </div>
            <div className="flex-1 bg-white p-3 rounded-xl">
              <p className="text-sm text-gray-700">Coughing and shortness of breath decrease significantly</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-24 text-center">
              <div className="bg-green-600 text-white rounded-xl py-2 px-3 font-semibold text-sm">
                1 year
              </div>
            </div>
            <div className="flex-1 bg-white p-3 rounded-xl">
              <p className="text-sm text-gray-700">Heart disease risk drops by 50%</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-24 text-center">
              <div className="bg-green-600 text-white rounded-xl py-2 px-3 font-semibold text-sm">
                5 years
              </div>
            </div>
            <div className="flex-1 bg-white p-3 rounded-xl">
              <p className="text-sm text-gray-700">Stroke risk reduced to that of a non-smoker</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-24 text-center">
              <div className="bg-green-600 text-white rounded-xl py-2 px-3 font-semibold text-sm">
                10 years
              </div>
            </div>
            <div className="flex-1 bg-white p-3 rounded-xl">
              <p className="text-sm text-gray-700">Lung cancer death rate is half that of a smoker</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-24 text-center">
              <div className="bg-green-600 text-white rounded-xl py-2 px-3 font-semibold text-sm">
                15 years
              </div>
            </div>
            <div className="flex-1 bg-white p-3 rounded-xl">
              <p className="text-sm text-gray-700">Heart disease risk is same as someone who never smoked</p>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Support */}
      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-3xl p-6 shadow-lg border border-blue-100">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="text-blue-600" size={24} />
          <h3 className="text-xl font-bold text-gray-800">Need Help Right Now?</h3>
        </div>
        <p className="text-gray-700 mb-4">
          If you're experiencing strong cravings or need support, don't hesitate to reach out:
        </p>
        <div className="space-y-3">
          <div className="bg-white p-4 rounded-xl flex items-center gap-3">
            <div className="text-2xl">📞</div>
            <div>
              <div className="font-semibold text-gray-800">National Quit Line</div>
              <div className="text-lg font-bold text-blue-600">1-800-QUIT-NOW</div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl flex items-center gap-3">
            <div className="text-2xl">💬</div>
            <div>
              <div className="font-semibold text-gray-800">Crisis Text Line</div>
              <div className="text-sm text-gray-600">Text QUIT to 47848</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Info;
