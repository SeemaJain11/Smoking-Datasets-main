import { useState } from 'react';
import { Mail, Phone, Clock, MapPin, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { apiFetch } from '../utils/api';

function ContactUs() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  
  const [status, setStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus('Submitting...');

    try {
      const result = await apiFetch('/contacts', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      if (result.success) {
        setStatus('success');
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setStatus('Failed to send message. Please try again.');
      }
    } catch (error) {
      console.error(error);
      setStatus('Error sending message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const IN = 'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition placeholder:text-gray-400';

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      {/* Page header */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-600 text-white">
        <div className="max-w-5xl mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3">Get in Touch</h1>
          <p className="text-emerald-100 text-lg max-w-xl mx-auto">
            Questions, feedback, or just need support on your quit journey? We're here for you.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-14 grid lg:grid-cols-5 gap-10">

        {/* Contact info panel */}
        <div className="lg:col-span-2 space-y-5">
          <h2 className="text-xl font-bold text-gray-800 mb-1">Contact Information</h2>
          <p className="text-sm text-gray-500 leading-relaxed mb-6">
            Our team responds to all enquiries within 24 hours on working days.
          </p>

          {[{
            icon: Mail, color: 'bg-emerald-100 text-emerald-600',
            label: 'Email Us', value: 'support@quitwise.in', href: 'mailto:support@quitwise.in'
          }, {
            icon: Phone, color: 'bg-sky-100 text-sky-600',
            label: 'Call Us', value: '+91 800-QUIT-NOW', href: 'tel:+918004848669'
          }, {
            icon: Clock, color: 'bg-amber-100 text-amber-600',
            label: 'Working Hours', value: 'Mon – Fri, 9 AM – 6 PM IST', href: null
          }, {
            icon: MapPin, color: 'bg-rose-100 text-rose-600',
            label: 'Location', value: 'India — supporting smokers nationwide', href: null
          }].map(({ icon: Icon, color, label, value, href }) => (
            <div key={label} className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <div className={`p-2.5 rounded-xl ${color} flex-shrink-0`}><Icon size={18} /></div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
                {href
                  ? <a href={href} className="text-sm font-medium text-gray-800 hover:text-emerald-600 transition-colors mt-0.5 block">{value}</a>
                  : <p className="text-sm font-medium text-gray-800 mt-0.5">{value}</p>
                }
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Send us a Message</h2>

          {status.includes('success') ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <CheckCircle size={52} className="text-emerald-500 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">Message Sent!</h3>
              <p className="text-gray-500 text-sm">We'll get back to you within 24 hours.</p>
              <button onClick={() => setStatus('')} className="mt-6 px-5 py-2 text-sm font-semibold text-emerald-700 border border-emerald-200 rounded-xl hover:bg-emerald-50 transition-colors">
                Send Another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Full Name</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} className={IN} placeholder="Your full name" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email Address</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} className={IN} placeholder="you@example.com" required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Subject</label>
                <input type="text" name="subject" value={formData.subject} onChange={handleChange} className={IN} placeholder="How can we help?" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Message</label>
                <textarea name="message" value={formData.message} onChange={handleChange} rows={5} className={IN} placeholder="Tell us more…" required />
              </div>

              {status && !status.includes('success') && (
                <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
                  <AlertCircle size={16} className="flex-shrink-0" /> {status}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-colors shadow disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
                {isSubmitting ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default ContactUs;
