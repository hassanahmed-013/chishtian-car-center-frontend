import { useState, useEffect } from 'react';
import { Palette, Moon, Sun, Bell, Save, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import CollapsibleSection from '../../components/ui/CollapsibleSection';

const PREF_KEY = 'ccc_user_preferences';

const defaultPrefs = {
  darkMode: true,
  emailNotifications: true,
  orderUpdates: true,
  marketingEmails: false,
};

const PreferencesPage = ({ title = 'Preferences' }) => {
  const [prefs, setPrefs] = useState(defaultPrefs);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(PREF_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const { language, ...rest } = parsed;
        setPrefs({ ...defaultPrefs, ...rest });
        applyTheme(parsed.darkMode ?? document.documentElement.classList.contains('dark'));
      } else {
        setPrefs((p) => ({
          ...p,
          darkMode: document.documentElement.classList.contains('dark'),
        }));
      }
    } catch {
      /* ignore */
    }
  }, []);

  const applyTheme = (dark) => {
    if (dark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  };

  const updatePref = (key, value) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'darkMode') applyTheme(value);
      return next;
    });
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    setSaved(true);
    toast.success('Preferences saved');
    setTimeout(() => setSaved(false), 2500);
  };

  const Toggle = ({ checked, onChange, label, desc }) => (
    <label className="flex items-center justify-between p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]/40 hover:bg-[var(--bg-primary)]/70 cursor-pointer transition">
      <div>
        <p className="font-semibold text-[var(--text-primary)]">{label}</p>
        {desc && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{desc}</p>}
      </div>
      <div
        role="switch"
        aria-checked={checked}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onChange(!checked);
          }
        }}
        onClick={(e) => {
          e.preventDefault();
          onChange(!checked);
        }}
        className={`relative w-12 h-6 rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-gray-600'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            checked ? 'translate-x-6' : ''
          }`}
        />
      </div>
    </label>
  );

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Palette className="w-7 h-7 text-blue-500" />
          {title}
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">Appearance and notification preferences.</p>
      </div>

      <div className="space-y-4">
        <CollapsibleSection
          title="Appearance"
          subtitle="Dark or light theme for the app"
          icon={prefs.darkMode ? Moon : Sun}
          defaultOpen
        >
          <div className="space-y-3">
            <Toggle
              checked={prefs.darkMode}
              onChange={(v) => updatePref('darkMode', v)}
              label="Dark theme"
              desc={prefs.darkMode ? 'Dark mode is on' : 'Light mode is on'}
            />
            <p className="text-xs text-[var(--text-secondary)] px-1">
              Theme changes apply immediately. Click Save to remember your choice.
            </p>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="Notifications"
          subtitle="Choose what we email you about"
          icon={Bell}
          defaultOpen={false}
        >
          <div className="space-y-3">
            <Toggle
              checked={prefs.emailNotifications}
              onChange={(v) => updatePref('emailNotifications', v)}
              label="Email notifications"
              desc="Important account alerts"
            />
            <Toggle
              checked={prefs.orderUpdates}
              onChange={(v) => updatePref('orderUpdates', v)}
              label="Order updates"
              desc="Status changes on your orders"
            />
            <Toggle
              checked={prefs.marketingEmails}
              onChange={(v) => updatePref('marketingEmails', v)}
              label="Promotions & offers"
              desc="Deals from Chishtian Car Center"
            />
          </div>
        </CollapsibleSection>

        <button
          type="button"
          onClick={handleSave}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition shadow-lg shadow-blue-600/20"
        >
          {saved ? <CheckCircle className="w-5 h-5" /> : <Save className="w-5 h-5" />}
          {saved ? 'Saved' : 'Save preferences'}
        </button>
      </div>
    </div>
  );
};

export default PreferencesPage;
