import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../hooks/useToast';
import { registrationAPI } from '../services/api';
import EventRegistrationModal from './EventRegistrationModal';
import { Calendar, Users, Award, Clock, Loader2, Plus } from 'lucide-react';

export default function ViewRegistrations() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const loadRegistrations = useCallback(async () => {
    try {
      setLoading(true);
      const response = await registrationAPI.getUserRegistrations();
      if (response.success) {
        setRegistrations(response.registrations || []);
      } else {
        throw new Error(response.message || 'Failed to fetch registrations');
      }
    } catch (e) {
      console.error(e);
      showToast(e.message || 'Failed to load registrations', 'error');
    } finally { setLoading(false); }
  }, [showToast]);

  useEffect(() => { loadRegistrations(); }, [loadRegistrations]);

  return (
    <div className={`min-h-screen pt-20 transition-colors duration-300 ${theme==='dark' ? 'bg-black' : 'bg-white'}`}>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className={`text-3xl font-bold ${theme==='dark' ? 'text-white':'text-gray-900'}`}>College Event Registrations</h1>
            <p className={theme==='dark' ? 'text-gray-300':'text-gray-600'}>View and manage all participants you have registered. Add new participants for any event.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={()=>setShowModal(true)} className="px-6 py-3 rounded-xl bg-blue-600 text-white font-medium flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30">
              <Plus className="w-5 h-5" /> Add Participant / Team
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center min-h-[40vh]">
            <div className={`rounded-3xl backdrop-blur-xl p-8 border-2 shadow-2xl ${theme==='dark' ? 'bg-white/5 border-white/20' : 'bg-white/80 border-white/40'}`}> 
              <div className="flex items-center gap-3">
                <Loader2 className={`w-8 h-8 animate-spin ${theme==='dark' ? 'text-blue-400':'text-blue-600'}`} />
                <span className={theme==='dark' ? 'text-white':'text-gray-900'}>Loading registrations...</span>
              </div>
            </div>
          </div>
        ) : registrations.length === 0 ? (
          <div className={`rounded-3xl backdrop-blur-xl p-12 border-2 shadow-2xl text-center ${theme==='dark' ? 'bg-white/5 border-white/20':'bg-white/80 border-white/40'}`}>
            <Calendar className={`w-16 h-16 mx-auto mb-4 ${theme==='dark' ? 'text-gray-400':'text-gray-500'}`} />
            <h2 className={`text-xl font-semibold mb-2 ${theme==='dark' ? 'text-white':'text-gray-900'}`}>No Registrations Yet</h2>
            <p className={theme==='dark' ? 'text-gray-400':'text-gray-500'}>Click the Add Participant button to start registering participants for events.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {registrations.map(reg => (
              <div key={reg.eventId} className={`rounded-3xl backdrop-blur-xl p-6 border-2 shadow-2xl transition-all duration-300 hover:scale-[1.02] ${theme==='dark' ? 'bg-white/5 border-white/20 hover:bg-white/10':'bg-white/80 border-white/40 hover:bg-white/90'}`}> 
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-xl backdrop-blur-sm border ${theme==='dark' ? 'bg-blue-500/20 border-blue-400/40 text-blue-300':'bg-blue-50/90 border-blue-300/50 text-blue-700'}`}>
                      {reg.eventType === 'group' ? <Users className="w-4 h-4" /> : <Award className="w-4 h-4" />}
                    </div>
                    <h3 className={`font-semibold ${theme==='dark' ? 'text-white':'text-gray-900'}`}>{reg.eventName}</h3>
                  </div>
                  <div className={`px-3 py-1 rounded-xl text-xs font-medium backdrop-blur-sm border ${theme==='dark' ? 'bg-purple-500/20 border-purple-400/40 text-purple-300':'bg-purple-50/90 border-purple-300/50 text-purple-700'}`}>{reg.clubInCharge}</div>
                </div>
                <div className={`space-y-3 text-sm ${theme==='dark' ? 'text-gray-300':'text-gray-600'}`}>
                  <div className="flex items-center gap-3"><Clock className="w-4 h-4" /><span>Applied: {new Date(reg.appliedAt).toLocaleDateString()}</span></div>
                  {reg.teamDetails && (
                    <div className={`p-3 rounded-xl backdrop-blur-sm border ${theme==='dark' ? 'bg-purple-500/10 border-purple-400/30':'bg-purple-50/80 border-purple-300/40'}`}>
                      <div className={`text-xs font-medium mb-2 ${theme==='dark' ? 'text-purple-300':'text-purple-700'}`}>Team: {reg.teamDetails.teamName}</div>
                      <div className="space-y-1 max-h-40 overflow-auto pr-2">
                        {reg.teamDetails.members.map(m => (
                          <div key={m._id} className={`p-2 rounded-lg text-xs ${theme==='dark' ? 'bg-purple-500/10 text-purple-200' : 'bg-purple-100/70 text-purple-700'}`}>{m.name} • {m.dept}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <EventRegistrationModal isOpen={showModal} onClose={()=>setShowModal(false)} onSuccess={()=>{ loadRegistrations(); }} />
    </div>
  );
}
