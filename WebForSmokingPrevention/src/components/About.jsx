import React from 'react';
import { Heart, Target, Users, Award, Brain, TrendingUp, Shield, Zap } from 'lucide-react';

function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-full shadow-lg">
              <Heart className="w-16 h-16 text-white" strokeWidth={2} />
            </div>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            About Our Mission
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Empowering individuals to quit smoking through AI-powered personalized guidance and support
          </p>
        </div>

        {/* Mission Statement */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Our Mission</h2>
          <p className="text-lg text-gray-700 leading-relaxed mb-6">
            We are dedicated to helping individuals break free from smoking addiction by providing data-driven, 
            personalized cessation strategies. Our AI-powered platform analyzes your unique smoking profile 
            and delivers tailored recommendations that increase your chances of success.
          </p>
          <p className="text-lg text-gray-700 leading-relaxed">
            Every person's journey to quit smoking is different. That's why we combine advanced machine learning 
            with evidence-based smoking cessation research to create custom plans that address your specific 
            challenges, triggers, and circumstances.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white p-6 rounded-xl shadow-lg card-hover text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">AI-Powered</h3>
            <p className="text-gray-600 text-sm">
              Machine learning algorithms analyze your data for accurate predictions
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg card-hover text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Personalized</h3>
            <p className="text-gray-600 text-sm">
              Custom recommendations tailored to your unique smoking profile
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg card-hover text-center">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Evidence-Based</h3>
            <p className="text-gray-600 text-sm">
              Strategies backed by scientific research and clinical studies
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg card-hover text-center">
            <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-pink-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Confidential</h3>
            <p className="text-gray-600 text-sm">
              Your data is secure and your privacy is our top priority
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-br from-blue-400 to-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Complete Assessment</h3>
              <p className="text-gray-600">
                Fill out a comprehensive questionnaire about your smoking habits, lifestyle, and health factors.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-gradient-to-br from-purple-400 to-purple-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">AI Analysis</h3>
              <p className="text-gray-600">
                Our machine learning model analyzes your profile and predicts your quit success probability.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-gradient-to-br from-pink-400 to-pink-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Get Recommendations</h3>
              <p className="text-gray-600">
                Receive personalized strategies, resources, and an actionable quit plan tailored to you.
              </p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white p-8 rounded-xl shadow-lg text-center">
            <div className="text-5xl font-bold mb-2">95%</div>
            <p className="text-blue-100">Prediction Accuracy</p>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-700 text-white p-8 rounded-xl shadow-lg text-center">
            <div className="text-5xl font-bold mb-2">10K+</div>
            <p className="text-purple-100">Users Helped</p>
          </div>
          <div className="bg-gradient-to-br from-pink-500 to-pink-700 text-white p-8 rounded-xl shadow-lg text-center">
            <div className="text-5xl font-bold mb-2">24/7</div>
            <p className="text-pink-100">Support Available</p>
          </div>
        </div>

        {/* Why Choose Us */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-2xl p-8 md:p-12 text-white">
          <h2 className="text-3xl font-bold mb-8 text-center">Why Choose Our Platform</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start gap-4">
              <div className="bg-white/20 p-3 rounded-lg flex-shrink-0">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-2">Instant Results</h3>
                <p className="text-white/90">Get your personalized report immediately after completing the assessment.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-white/20 p-3 rounded-lg flex-shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-2">Expert-Backed</h3>
                <p className="text-white/90">Recommendations developed in consultation with smoking cessation experts.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-white/20 p-3 rounded-lg flex-shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-2">Proven Methods</h3>
                <p className="text-white/90">Strategies based on clinical research and proven success rates.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-white/20 p-3 rounded-lg flex-shrink-0">
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-2">Holistic Approach</h3>
                <p className="text-white/90">Address physical, psychological, and social aspects of smoking cessation.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-12 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Ready to Start Your Journey?</h2>
          <p className="text-xl text-gray-600 mb-8">Take the first step towards a smoke-free life today.</p>
          <a
            href="/"
            className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
          >
            Get Started Now
          </a>
        </div>
      </div>
    </div>
  );
}

export default About;
