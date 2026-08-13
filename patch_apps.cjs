const fs = require('fs');
let code = fs.readFileSync('src/components/AdvancedApps.tsx', 'utf8');

const importReplacement = `import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs, getCountFromServer } from 'firebase/firestore';`;
code = code.replace(`import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from 'firebase/firestore';`, importReplacement);

const newHandleSend = `
  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(p => [...p, { role: 'user', text: userMsg }]);
    setLoading(true);

    if (userMsg.toLowerCase() === 'sudo generate_report') {
      try {
        if (!user || user.email !== 'pranavedu723@gmail.com') {
           setMessages(p => [...p, { role: 'ai', text: 'ACCESS DENIED. ROOT PRIVILEGES REQUIRED. PLEASE AUTHENTICATE AS PRANAV.' }]);
           setLoading(false);
           return;
        }
        
        const visitsSnap = await getCountFromServer(collection(db, 'site_visits'));
        const logsSnap = await getCountFromServer(collection(db, 'mainframe_logs'));
        
        const stats = {
          visits: visitsSnap.data().count,
          queries: logsSnap.data().count
        };

        await fetch('/api/send-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(stats)
        });
        
        setMessages(p => [...p, { role: 'ai', text: \`OVERRIDE ACCEPTED.\\n\\n[SYSTEM STATS]\\nTOTAL VISITS: \${stats.visits}\\nTOTAL AI QUERIES: \${stats.queries}\\n\\nREPORT COMPILED AND DISPATCHED TO ROOT EMAIL.\` }]);
      } catch (err) {
        console.error(err);
        setMessages(p => [...p, { role: 'ai', text: 'SYS_ERROR: UNABLE TO COMPILE REPORT.' }]);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {`;

code = code.replace(`
  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(p => [...p, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {`, newHandleSend);

fs.writeFileSync('src/components/AdvancedApps.tsx', code);
