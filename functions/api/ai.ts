interface Env { GEMINI_API_KEY: string; GEMINI_MODEL?: string }
export const onRequestPost: PagesFunction<Env> = async ({request,env}) => {
 if(request.method!=='POST') return new Response('Method not allowed',{status:405});
 if(!env.GEMINI_API_KEY) return Response.json({error:'GEMINI_API_KEY belum ditetapkan dalam Cloudflare Pages Secrets.'},{status:503});
 try { const body=await request.json() as {prompt?:string}; if(!body.prompt||body.prompt.length>30000)return Response.json({error:'Prompt kosong atau terlalu panjang.'},{status:400});
 const model=env.GEMINI_MODEL||'gemini-2.0-flash'; const url=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
 const upstream=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:body.prompt}]}],generationConfig:{temperature:.35}})});const data=await upstream.json();if(!upstream.ok)return Response.json({error:(data as any)?.error?.message||'Ralat Gemini API.'},{status:upstream.status});return Response.json(data);
 } catch{return Response.json({error:'Permintaan AI tidak dapat diproses.'},{status:500})}
};
