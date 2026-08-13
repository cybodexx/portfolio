const fs = require('fs');
let code = fs.readFileSync('src/components/OS.tsx', 'utf8');

const newImports = `import { audioEngine } from '../audio';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';`;
code = code.replace(`import { audioEngine } from '../audio';`, newImports);

const newEffect = `function Desktop() {
  useEffect(() => {
    const logVisit = async () => {
      try {
        const lastVisit = localStorage.getItem('last_visit');
        const now = Date.now();
        if (!lastVisit || now - parseInt(lastVisit) > 1000 * 60 * 60) {
          await addDoc(collection(db, 'site_visits'), { timestamp: serverTimestamp(), userAgent: navigator.userAgent });
          localStorage.setItem('last_visit', now.toString());
        }
      } catch (e) {}
    };
    logVisit();
  }, []);
`;
code = code.replace(`function Desktop() {`, newEffect);

fs.writeFileSync('src/components/OS.tsx', code);
