export const onRequestGet: PagesFunction = async () => new Response(JSON.stringify({ok:true,service:'RPH Smart API',version:'1.0.0'}),{headers:{'content-type':'application/json; charset=utf-8'}});
