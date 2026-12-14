const films=[
["The Odyssey",2026],
["La Bola Negra",2026],
["You Can See Everything",2026],
["Project Hail Mary",2026],
["Wild Horse Nine",2026],
["The Invite",2026],
["Artificial",2026],
["Dune: Part Three",2026],
["All of a Sudden",2026],
["Possible Love",2026],
["Club Kid",2026],
["Fjord",2026],
["The Debut",2026],
["Paper Tiger",2026],
["I Play Rocky",2026],
["Obsession",2026]
];
export default async function handler(req,res){
if(req.method!=='GET')return res.status(405).json({error:'Método no permitido'});
const key=process.env.TMDB_API_KEY,token=process.env.TMDB_READ_TOKEN;
if(!key&&!token)return res.status(503).json({error:'TMDB no configurado'});
const result=await Promise.all(films.map(async([title,year],index)=>{try{
const url=new URL('https://api.themoviedb.org/3/search/movie');url.searchParams.set('query',title);url.searchParams.set('primary_release_year',String(year));url.searchParams.set('language','en-US');url.searchParams.set('include_adult','false');if(!token)url.searchParams.set('api_key',key);
const r=await fetch(url,{headers:token?{Authorization:'Bearer '+token}:{},signal:AbortSignal.timeout(6500)});if(!r.ok)throw Error('TMDB');const data=await r.json();
const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const matches=(data.results||[]).filter(m=>(clean(m.title)===clean(title)||clean(m.original_title)===clean(title))&&Number((m.release_date||'').slice(0,4))===year);
const match=matches.length===1?matches[0]:null;
return {title,year,rank:index+1,poster:match?.poster_path?'https://image.tmdb.org/t/p/w500'+match.poster_path:null,tmdbId:match?.id||null};
}catch{return {title,year,rank:index+1,poster:null,tmdbId:null}}}));
res.setHeader('Cache-Control','s-maxage=86400, stale-while-revalidate=86400');
return res.status(200).json({updated:'2026-12-14',status:'Predicciones de la temporada, no nominaciones oficiales',films:result,sources:[{"name":"Golden Globes — Nominaciones oficiales (7 dic)","url":"https://goldenglobes.com/articles/nominations-announced-for-84th-annual-golden-globes/"},{"name":"Variety — Predicciones (10 dic)","url":"https://nz.news.yahoo.com/2027-oscars-predictions-every-category-022722233.html"},{"name":"Rotten Tomatoes — Predicciones (10 dic)","url":"https://editorial.rottentomatoes.com/article/ridiculously-early-oscar-nominations-predictions-2027/"},{"name":"AwardsWatch — Mejor película y dirección (24 nov)","url":"https://awardswatch.com/2027-oscar-predictions-best-picture-and-best-director-november/"},{"name":"Runscars — Consenso profesional (3 dic)","url":"https://runscars.app/en/temporadas/2027/mejor-pelicula?corte=periodic-oscars-2027-best-picture-nomination-2026-12-03-5fab0d2ca42c"},{"name":"Gotham — Ganadores (30 nov)","url":"https://thegotham.org/press/winners-36th-edition-of-the-gothams/"},{"name":"NYFCC — Ganadores 2026","url":"https://www.nyfcc.com/awards/"},{"name":"FYC — Resultados NBR (2 dic)","url":"https://www.fyc.com/awards"},{"name":"Academia — Calendario oficial","url":"https://www.oscars.org/es/99th-oscars-and-academy-key-dates"}]})
}