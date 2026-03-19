import { Link } from 'react-router-dom';
import { Leaf, Mail, Phone, MapPin, Heart, Twitter, Linkedin, Github } from 'lucide-react';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 pt-14 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                <Leaf size={16} className="text-white" />
              </div>
              <span className="font-extrabold text-white text-lg">QuitWise</span>
            </Link>
            <p className="text-sm leading-relaxed">
              Empowering individuals to quit smoking with AI-driven reports, evidence-based strategies, and ongoing community support.
            </p>
            <div className="flex items-center gap-3 mt-5">
              <a href="#" aria-label="Twitter" className="w-9 h-9 rounded-full bg-slate-800 hover:bg-emerald-600 flex items-center justify-center text-slate-400 hover:text-white transition-colors"><Twitter size={15} /></a>
              <a href="#" aria-label="LinkedIn" className="w-9 h-9 rounded-full bg-slate-800 hover:bg-emerald-600 flex items-center justify-center text-slate-400 hover:text-white transition-colors"><Linkedin size={15} /></a>
              <a href="#" aria-label="GitHub" className="w-9 h-9 rounded-full bg-slate-800 hover:bg-emerald-600 flex items-center justify-center text-slate-400 hover:text-white transition-colors"><Github size={15} /></a>
            </div>
          </div>

          {/* Navigate */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-5">Navigate</h4>
            <ul className="space-y-3">
              {[{ to: '/', label: 'Home' }, { to: '/dashboard', label: 'Dashboard' }, { to: '/blog', label: 'Blog' }, { to: '/wellness', label: 'Wellness Hub' }, { to: '/contact', label: 'Contact Us' }].map(({ to, label }) => (
                <li key={label}><Link to={to} className="text-sm hover:text-emerald-400 transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-5">Resources</h4>
            <ul className="space-y-3">
              {[{ to: '/blog', label: 'All Articles' }, { to: '/blog', label: 'Quit Methods' }, { to: '/blog', label: 'Health Tips' }, { to: '/blog', label: 'Success Stories' }, { to: '/reports', label: 'My Reports' }].map(({ to, label }) => (
                <li key={label}><Link to={to} className="text-sm hover:text-emerald-400 transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-5">Get in Touch</h4>
            <ul className="space-y-3.5">
              <li className="flex items-center gap-2.5 text-sm">
                <Mail size={15} className="text-emerald-500 flex-shrink-0" />
                <a href="mailto:support@quitwise.in" className="hover:text-emerald-400 transition-colors">support@quitwise.in</a>
              </li>
              <li className="flex items-center gap-2.5 text-sm">
                <Phone size={15} className="text-emerald-500 flex-shrink-0" />
                <span>+91 800-QUIT-NOW</span>
              </li>
              <li className="flex items-start gap-2.5 text-sm">
                <MapPin size={15} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Supporting smokers across India</span>
              </li>
            </ul>
            <Link to="/contact" className="inline-block mt-5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg transition-colors">Send a Message</Link>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-500">© {year} QuitWise. Made with <Heart size={11} className="inline text-red-400 mx-0.5" /> for a smoke-free India.</p>
          <div className="flex items-center gap-5 text-xs text-slate-500">
            <Link to="/contact" className="hover:text-slate-300 transition-colors">Privacy Policy</Link>
            <Link to="/contact" className="hover:text-slate-300 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}