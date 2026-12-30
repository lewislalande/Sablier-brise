// Le salon passe par le projet Supabase du Sablier Brisé. Clé publique (rôle « anon »), déjà visible dans la page du Sablier.
const local=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('relais');
export const ANNUAIRE={url:local||'https://qoyiprxdwlpucfyepuqg.supabase.co',cle:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFveWlwcnhkd2xwdWNmeWVwdXFnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI4NzUwODAsImV4cCI6MjEwODQ1MTA4MH0.eG1yoTRkXzd_NBI0FI2iEqpmEuoaas4bFtKUI5_mnTk'};
