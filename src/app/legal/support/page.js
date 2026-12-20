'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';

export default function SupportPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.subject || !form.message) {
      toast.error('Please fill in all fields');
      return;
    }

    if (!form.email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to send message');
        return;
      }
      toast.success('Message sent successfully! We\'ll get back to you soon.');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl text-white">
      <h1 className="text-4xl font-bold mb-6 text-primary-600">Contact Support</h1>
      <p className="text-gray-300 mb-8">
        Have a question or issue? Fill out the form below and we'll get back to you as soon as possible.
      </p>

      <div className="bg-black/20 backdrop-blur-md rounded-xl shadow-lg border border-white/10 p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Your Name
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-black/30 border border-white/20 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Your Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-black/30 border border-white/20 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Subject
            </label>
            <input
              type="text"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-black/30 border border-white/20 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Message
            </label>
            <textarea
              name="message"
              rows="6"
              value={form.message}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-black/30 border border-white/20 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 resize-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send Message'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/10">
          <p className="text-sm text-gray-400">
            You can also reach us directly at:
            <a
              href="mailto:Travelrouterng@gmail.com"
              className="text-primary-600 hover:underline ml-1 font-semibold"
            >
              Travelrouterng@gmail.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}