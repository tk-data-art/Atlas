"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F1]">
      <div className="max-w-[1100px] mx-auto px-6 py-8">
        <a href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#B8862D] hover:underline mb-6">
          <ArrowLeft size={14} /> Harbor
        </a>

        <div className="eyebrow">Settings · Preferences</div>
        <div className="page-title">Settings</div>
        <div className="page-sub">Manage your notification preferences and account details.</div>

        <div className="settings-card">
          <div className="settings-title">Notifications</div>
          <div className="settings-sub">Choose how Atlas reaches you when your portfolio changes.</div>

          <div className="settings-row">
            <div>
              <div className="settings-row-label">Bearing change alerts</div>
              <div className="settings-row-desc">Get notified when any holding shifts to Review or above</div>
            </div>
            <Toggle />
          </div>
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Daily morning brief</div>
              <div className="settings-row-desc">Receive a summary of your portfolio each market open</div>
            </div>
            <Toggle />
          </div>
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Evidence updates</div>
              <div className="settings-row-desc">Notify when new evidence is verified for your holdings</div>
            </div>
            <Toggle />
          </div>
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Weekly summary</div>
              <div className="settings-row-desc">Consolidated portfolio review every Friday</div>
            </div>
            <Toggle />
          </div>
        </div>

        <div className="footer mt-6">
          <span>Atlas v0.5 · Not investment advice</span>
        </div>
      </div>
    </div>
  );
}

function Toggle() {
  const [on, setOn] = useState(true);
  return (
    <div
      onClick={() => setOn(!on)}
      className={`w-[38px] h-[20px] rounded-full relative cursor-pointer transition-colors shrink-0 ${on ? "bg-[#B8862D]" : "bg-[#DDDCD4]"}`}
    >
      <div
        className="absolute top-[2px] w-[16px] h-[16px] bg-white rounded-full shadow transition-transform"
        style={{ transform: on ? "translateX(18px)" : "translateX(2px)" }}
      />
    </div>
  );
}
