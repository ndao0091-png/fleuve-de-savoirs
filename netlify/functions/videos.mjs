import { getStore } from "@netlify/blobs";
const ADMIN_EMAIL = "ndao0091@gmail.com";
const store = getStore("fleuve-videos");
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});}
async function readVideos(){return (await store.get("videos.json",{type:"json"}))||[];}
async function requireAdmin(request){
 const match=(request.headers.get("authorization")||"").match(/^Bearer\s+(.+)$/i); if(!match)return false;
 try{const origin=new URL(request.url).origin;const response=await fetch(origin+"/.netlify/identity/user",{headers:{authorization:"Bearer "+match[1]}});if(!response.ok)return false;const user=await response.json();return String(user.email||"").toLowerCase()===ADMIN_EMAIL;}catch{return false;}
}
function videoId(value){
 try{const url=new URL(String(value||"").trim());let id="";
 if(url.hostname==="youtu.be"||url.hostname.endsWith(".youtu.be"))id=url.pathname.split("/").filter(Boolean)[0]||"";
 else if(url.hostname.includes("youtube.com")){id=url.searchParams.get("v")||"";if(!id){const parts=url.pathname.split("/").filter(Boolean);const index=parts.findIndex(part=>["embed","shorts","live"].includes(part));if(index>=0)id=parts[index+1]||"";}}
 return /^[A-Za-z0-9_-]{11}$/.test(id)?id:"";}catch{return "";}
}
export default async(request)=>{
 const method=request.method.toUpperCase();
 if(method==="GET")return json((await readVideos()).filter(video=>video.published!==false));
 if(!["POST","PUT","DELETE"].includes(method))return json({error:"Méthode non autorisée."},405);
 if(!(await requireAdmin(request)))return json({error:"Accès refusé. Connecte-toi avec le compte administrateur."},401);
 let videos=await readVideos();
 if(method==="DELETE"){const id=new URL(request.url).searchParams.get("id");if(!id)return json({error:"Identifiant manquant."},400);videos=videos.filter(video=>video.id!==id);await store.setJSON("videos.json",videos);return json({success:true});}
 let body;try{body=await request.json();}catch{return json({error:"Données invalides."},400);}
 const title=String(body.title||"").trim().slice(0,140),description=String(body.description||"").trim().slice(0,800),category=String(body.category||"Documentaire").trim().slice(0,60),youtubeId=videoId(body.url);
 if(!title||!youtubeId)return json({error:"Ajoute un titre et un lien YouTube valide."},400);
 if(method==="POST"){const video={id:crypto.randomUUID(),title,description,category,youtubeId,published:true,createdAt:new Date().toISOString()};videos.unshift(video);await store.setJSON("videos.json",videos);return json(video,201);}
 const id=String(body.id||""),index=videos.findIndex(video=>video.id===id);if(index<0)return json({error:"Vidéo introuvable."},404);
 videos[index]={...videos[index],title,description,category,youtubeId};await store.setJSON("videos.json",videos);return json(videos[index]);
};