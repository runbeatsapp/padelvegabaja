import React from 'react';
import { useState } from 'react';
import { MatchForm } from './components/MatchForm';
import { ResultDisplay } from './components/ResultDisplay';
import type { MatchData, ResultData } from './types';
import { toGoogleDateTime, addMinutes, encodeUrlParam } from './utils/calendarHelper';

function App() {
  const [matchData, setMatchData] = useState<MatchData>({
    date: new Date().toISOString().split('T')[0],
    time: '19:00',
    duration: 90,
    location: '',
    players: 2,
    category: '',
    whatsapp: '',
    title: '🎾 Partido de Pádel 🎾',
  });
  
  const [result, setResult] = useState<ResultData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = () => {
    setError(null);
    if (!matchData.date || !matchData.time || !matchData.location) {
      setError('¡Faltan datos! Revisa la fecha, hora y lugar. 😉');
      return;
    }

    const players = Math.max(1, Math.min(4, matchData.players || 1));
    const playersNeeded = Math.max(0, 4 - players);

    const startTime = toGoogleDateTime(matchData.date, matchData.time);
    const endTime = addMinutes(startTime, matchData.duration);

    const detailsParts = [
      `👥 Somos ${players}${playersNeeded > 0 ? `, ¡faltan ${playersNeeded}!` : ''}`,
      matchData.category ? `🏷️ Categoría: ${matchData.category}` : '',
      matchData.whatsapp ? `📞 WhatsApp: ${matchData.whatsapp}` : ''
    ];
    const details = detailsParts.filter(Boolean).join('\n');

    const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE`
      + `&text=${encodeUrlParam(matchData.title || '🎾 Partido de Pádel 🎾')}`
      + `&dates=${startTime}/${endTime}`
      + `&details=${encodeUrlParam(details)}`
      + `&location=${encodeUrlParam(matchData.location)}`
      + `&ctz=${encodeUrlParam('Europe/Madrid')}`;

    const summaryParts = [
        `🎾 Partido listo\n`,
        `📅 Fecha: ${matchData.date} — ${matchData.time} (${matchData.duration} min)`,
        `📍 Lugar: ${matchData.location}`,
        `👥 Personas: ${players} ${playersNeeded > 0 ? `(faltan ${playersNeeded})` : ''}`,
        matchData.category ? `🏷️ Categoría: ${matchData.category}` : '',
        matchData.whatsapp ? `📞 WhatsApp: ${matchData.whatsapp}` : ''
    ];

    const summary = summaryParts.filter(Boolean).join('\n');
      
    setResult({ summary, url: calendarUrl });
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-4 sm:p-6 flex items-center justify-center">
      <main className="w-full max-w-2xl mx-auto">
        <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-500">
              🎾 Pádel Vega Baja
            </h1>
            <p className="text-slate-400 mt-2">Organiza tu partido y crea un evento de Calendar en segundos.</p>
        </div>
        <section className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-slate-950/50 backdrop-blur-sm">
          <MatchForm 
            matchData={matchData} 
            setMatchData={setMatchData} 
            onGenerate={handleGenerate}
            error={error}
          />
          {result && <ResultDisplay result={result} />}
        </section>
      </main>
    </div>
  );
}

export default App;