import {ABUSIVE_TERMS,SEXUAL_TERMS,ABUSIVE_INITIALS} from './content-rules.ts';
import {POLITICAL_REVIEW_TERMS} from './political-rules.ts';
import {memberNameFragments} from './member-name-rules.ts';

const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const JONG=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const KEYS:Record<string,string>={r:'ㄱ',R:'ㄲ',s:'ㄴ',e:'ㄷ',E:'ㄸ',f:'ㄹ',a:'ㅁ',q:'ㅂ',Q:'ㅃ',t:'ㅅ',T:'ㅆ',d:'ㅇ',w:'ㅈ',W:'ㅉ',c:'ㅊ',z:'ㅋ',x:'ㅌ',v:'ㅍ',g:'ㅎ',k:'ㅏ',o:'ㅐ',i:'ㅑ',O:'ㅒ',j:'ㅓ',p:'ㅔ',u:'ㅕ',P:'ㅖ',h:'ㅗ',y:'ㅛ',n:'ㅜ',b:'ㅠ',m:'ㅡ',l:'ㅣ'};
const SPLIT:Record<string,string>={'ㄳ':'ㄱㅅ','ㄵ':'ㄴㅈ','ㄶ':'ㄴㅎ','ㄺ':'ㄹㄱ','ㄻ':'ㄹㅁ','ㄼ':'ㄹㅂ','ㄽ':'ㄹㅅ','ㄾ':'ㄹㅌ','ㄿ':'ㄹㅍ','ㅀ':'ㄹㅎ','ㅄ':'ㅂㅅ','ㅘ':'ㅗㅏ','ㅙ':'ㅗㅐ','ㅚ':'ㅗㅣ','ㅝ':'ㅜㅓ','ㅞ':'ㅜㅔ','ㅟ':'ㅜㅣ','ㅢ':'ㅡㅣ'};

function jamo(value:string,keyboard=false){
 let out='';
 for(const character of [...value].map(c=>SPLIT[c]??c).join('').normalize('NFKC')){
  const n=character.codePointAt(0)!;
  if(n>=0xac00&&n<=0xd7a3){const index=n-0xac00;out+=CHO[Math.floor(index/588)]+JUNG[Math.floor(index/28)%21]+JONG[index%28];}
  else if(n>=0x1100&&n<=0x1112)out+=CHO[n-0x1100];
  else if(n>=0x1161&&n<=0x1175)out+=JUNG[n-0x1161];
  else if(n>=0x11a8&&n<=0x11c2)out+=JONG[n-0x11a7];
  else if(/[ㄱ-ㅎㅏ-ㅣ]/u.test(character))out+=character;
  else if(keyboard)out+=KEYS[character]??KEYS[character.toLowerCase()]??'';
 }
 return [...out].map(c=>SPLIT[c]??c).join('').replace(/(.)\1{2,}/gu,'$1');
}
const profanity=ABUSIVE_TERMS.map(term=>jamo(term)).filter(Boolean);
const sexual=SEXUAL_TERMS.map(term=>jamo(term)).filter(Boolean);
const political=POLITICAL_REVIEW_TERMS.map(term=>jamo(term)).filter(Boolean);
const communitySlang=['재기하다','재기하','재기해','여시','여성시대','펨코','에펨코리아','일베','일간베스트','디시','디씨','디시인사이드','운지','우흥','예아','북딱','북따닥','이기야'].map(term=>jamo(term));
const initials=ABUSIVE_INITIALS.map(term=>jamo(term)).filter(Boolean);
const allowedInitials=new Set(['ㄱㅅ','ㄱㄱ','ㄴㄴ','ㅇㅇ','ㅇㅋ','ㅇㅈ','ㅊㅋ','ㅊㅊ','ㅈㅅ','ㄹㅇ','ㅎㅇ','ㅂㅂ','ㅂㅇ'].map(term=>jamo(term)));

export function localModeration(title:string,content:string,memberNames:string[]=[]):string[]{
 // Do not concatenate title and body: syllables across separate fields are not a word.
 const fields=[title,content].map(field=>field.normalize('NFKC').replace(/[\p{Cf}\uFE00-\uFE0F]/gu,''));
 const reasons:string[]=[];
 const normalized=fields.map(field=>field
  .replace(/시발점/gu,'출발점')
  .replace(/(?:잠)?자지(?=\s*(?:않|못|마))/gu,'쉬지')
  .replace(/보지(?=\s*(?:않|못|마))/gu,'살피지')
  .replace(/정자(?=동|역|\s*(?:에서|에)\s*(?:쉬|앉))/gu,'쉼터'));
 const versions=normalized.flatMap(field=>[jamo(field),jamo(field,true)]);
 const text=fields.join('\n');
 const names=memberNameFragments(memberNames);const koreanNames=names.filter(name=>/^[가-힣]+$/u.test(name)).map(name=>jamo(name)).filter(name=>name.length>=3);
 if(versions.some(value=>koreanNames.some(name=>value.includes(name)))||names.some(name=>/[a-z]/iu.test(name)&&fields.some(field=>field.toLowerCase().replace(/[\s\p{P}\p{Cf}\d]/gu,'').includes(name.toLowerCase()))))reasons.push('회원 이름 포함 · 운영진 확인 필요');
 if(versions.some(value=>communitySlang.some(term=>value.includes(term)))||/(?:^|[^가-힣a-z\d])(?:북|딱)(?=$|[^가-힣a-z\d])/iu.test(text))reasons.push('지정 은어·커뮤니티 관련 표현 · 운영진 확인 필요');
 const teacherTerms=['쌤','썜','선생','교사'].map(term=>jamo(term));
 if(versions.some(value=>teacherTerms.some(term=>value.includes(term))))reasons.push('교사 호칭 포함 · 운영진 확인 필요');
 // Avoid treating the everyday verb 지나치다 as the organization name 나치.
 // Keep title/body separate and retain the shared spacing/jamo/keyboard defenses.
 const politicalVersions=fields.flatMap(field=>{
  const ordinary=field.replace(/지나[치친칠침칩](?=[가-힣]|\s|[.!?]|$)/gu,'과도하');
  return [jamo(ordinary),jamo(ordinary,true)];
 });
 if(politicalVersions.some(value=>political.some(term=>value.includes(term)))||/(?:^|[^a-z])(?:trump|biden|obama|putin|hitler|mussolini|nazis?|nazism|fascis[mt]|populism|feminism|communism)(?=$|[^a-z])/iu.test(text))reasons.push('정치·이념·정치인 관련 표현 · 운영진 확인 필요');
 const rawRuns=(title+'\n'+content).normalize('NFC').match(/[ㄱ-ㅎㅏ-ㅣ\u1100-\u11ff]+/gu)??[];
 if(versions.some(value=>profanity.some(term=>value.includes(term)))||rawRuns.some(run=>initials.some(term=>jamo(run).includes(term)))||/(?:^|[^a-z])(?:f[\W\d_]*u[\W\d_]*c[\W\d_]*k(?:ing|er|you)?|s[\W\d_]*h[\W\d_]*i[\W\d_]*t|s+h?i+bal|byungsin|bitch|asshole|motherfucker|cunt|slut|whore|retard(?:ed)?|nigg(?:er|a)|faggot)(?=$|[^a-z])/iu.test(text))reasons.push('욕설·혐오 의심 표현');
 // Terms with digits are checked here: jamo() drops digits, so '19금' would become '금'.
 if(versions.some(value=>sexual.some(term=>value.includes(term)))||/(?:18|19)\s*(?:금|세\s*이상|禁|\+)/u.test(text)||/(?:^|[^a-z])(?:s[\W\d_]*e[\W\d_]*x|p[\W\d_]*o[\W\d_]*r[\W\d_]*n(?:ography)?|hentai|penis|vagina|masturbat\w*|bozi|jaji|blowjob|pussy|dick|nudes?)(?=$|[^a-z])/iu.test(text))reasons.push('성적·성 관련 민감 표현');
 if(/(?:https?\s*:|www\s*\.|(?:[a-z\d가-힣-]+\s*[.。]\s*)+[a-z]{2,63}(?:\b|\/))/iu.test(text))reasons.push('외부 사이트 링크');
 const contactTerms=['오픈채팅','오픈카톡','카톡아이디','카톡추가','갠톡','텔레그램','인스타','디엠','디스코드','디코','페메','라인아이디','연락처','전화번호','번호줘','번호교환'].map(term=>jamo(term));
 if(/01[016789][\s-]?\d{3,4}[\s-]?\d{4}/u.test(text)||versions.some(value=>contactTerms.some(term=>value.includes(term)))||/(?:^|[^a-z])(?:dm|kakao|telegram|discord|insta(?:gram)?|line\s*id)(?=$|[^a-z])|@[a-z\d._]{3,}/iu.test(text))reasons.push('연락처 등 개인정보 확인 필요');
 // Common short abbreviations and laughter/crying/emphasis are allowed.
 const runs=rawRuns;
 if(runs.some(run=>{const value=jamo(run);return value.length>=5&&!/^[ㅋㅎㄷㅠㅜ]+$/u.test(value)&&!allowedInitials.has(value)&&new Set(value).size>=3;}))reasons.push('긴 초성 표현 확인 필요');
 if(/(?:너(?:는|희)?|너네|니네|쟤|걔|이|저)\s*(?:새끼|놈|년|돼지|고아)|(?:죽어|못생겼|멍청|왕따\s*시키|쓰레기\s*(?:같|새끼)|한심)/u.test(text))reasons.push('타인 비방 의심 표현');
 return [...new Set(reasons)];
}
export function publicationStatus(ruleReasons:string[]):'PENDING'|'APPROVED'{
 return ruleReasons.length===0?'APPROVED':'PENDING';
}
