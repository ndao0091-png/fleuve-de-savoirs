import { getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";

const ADMIN_EMAIL = "ndao0091@gmail.com";
const REDIRECT_URI = "https://fleuve-de-savoirs.netlify.app/api/google-oauth/callback";
const STORE = "fleuve-google-oauth";
const json = (data, status=200) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const store = () => getStore({name:STORE, consistency:"strong"});

async function isAdmin(req) {
  const m=(req.headers.get("authorization")||"").match(/^Bearer\s+(.+)$/i);
  if(!m) return false;
  try {
    const r=await fetch(new URL(req.url).origin+"/.netlify/identity/user",{headers:{authorization:"Bearer "+m[1]}});
    if(!r.ok) return false;
    const u=await r.json();
    return String(u.email||"").toLowerCase()===ADMIN_EMAIL;
  } catch { return false; }
}

export default async req => {
  const url=new URL(req.url);
  const pathAction = url.pathname.endsWith("/start") ? "start" : url.pathname.endsWith("/status") ? "status" : url.pathname.endsWith("/callback") ? "callback" : "";
  const action=url.searchParams.get("action") || pathAction;
  const db=store();

  if(action==="start") {
    if(req.method!=="POST") return json({error:"Méthode non autorisée."},405);
    if(!(await isAdmin(req))) return json({error:"Accès administrateur requis."},401);
    const clientId=process.env.GOOGLE_CLIENT_ID;
    if(!clientId || !process.env.GOOGLE_CLIENT_SECRET) return json({error:"Les identifiants Google ne sont pas encore configurés dans Netlify."},503);
    const state=randomUUID();
    await db.setJSON("oauth-state/"+state,{createdAt:Date.now(),email:ADMIN_EMAIL});
    const params=new URLSearchParams({
      client_id:clientId,
      redirect_uri:process.env.GOOGLE_REDIRECT_URI || REDIRECT_URI,
      response_type:"code",
      scope:"https://www.googleapis.com/auth/calendar.events",
      access_type:"offline",
      prompt:"consent",
      state
    });
    return json({url:"https://accounts.google.com/o/oauth2/v2/auth?"+params.toString()});
  }

  if(action==="callback") {
    if(req.method!=="GET") return new Response("Méthode non autorisée.",{status:405});
    const code=url.searchParams.get("code");
    const state=url.searchParams.get("state");
    const error=url.searchParams.get("error");
    if(error) return Response.redirect(new URL("/admin-live.html?google=denied",url.origin),303);
    if(!code || !state) return new Response("Réponse OAuth incomplète.",{status:400});
    const stateKey="oauth-state/"+state;
    const saved=await db.get(stateKey,{type:"json"});
    if(!saved || Date.now()-saved.createdAt>10*60*1000) return new Response("État OAuth invalide ou expiré. Recommence la connexion depuis l'administration.",{status:400});
    await db.delete(stateKey);
    const clientId=process.env.GOOGLE_CLIENT_ID;
    const clientSecret=process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri=process.env.GOOGLE_REDIRECT_URI || REDIRECT_URI;
    if(!clientId || !clientSecret) return new Response("Configuration Google incomplète dans Netlify.",{status:503});
    const tokenResponse=await fetch("https://oauth2.googleapis.com/token",{
      method:"POST",
      headers:{"content-type":"application/x-www-form-urlencoded"},
      body:new URLSearchParams({code,client_id:clientId,client_secret:clientSecret,redirect_uri:redirectUri,grant_type:"authorization_code"})
    });
    const tokens=await tokenResponse.json();
    if(!tokenResponse.ok) return new Response("Google n'a pas validé l'autorisation : "+String(tokens.error_description||tokens.error||"erreur inconnue"),{status:502});
    if(tokens.refresh_token) {
      await db.setJSON("google-credentials",{refreshToken:tokens.refresh_token,connectedAt:new Date().toISOString(),email:ADMIN_EMAIL});
    } else {
      const old=await db.get("google-credentials",{type:"json"});
      if(!old?.refreshToken) return new Response("Google n'a pas fourni de jeton de renouvellement. Recommence en acceptant l'accès demandé.",{status:502});
    }
    return Response.redirect(new URL("/admin-live.html?google=connected",url.origin),303);
  }

  if(action==="status") {
    if(!(await isAdmin(req))) return json({error:"Accès administrateur requis."},401);
    const saved=await db.get("google-credentials",{type:"json"});
    return json({connected:!!saved?.refreshToken,connectedAt:saved?.connectedAt||null});
  }

  return json({error:"Action inconnue."},404);
};
