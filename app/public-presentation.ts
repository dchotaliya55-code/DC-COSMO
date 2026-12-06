import type {Entry} from './content';
export function hasPublicValue(value?:string){return !!value?.trim()&&!/^(details |current details (?:and availability )?|opening hours |hours |specifications |availability |information )?(to be confirmed|pending approval|pending verification|to be supplied)(?: by (?:the )?clinic)?[.!]?$/i.test(value.trim());}
/** Only known development copy is concealed. Stored source and safety cautions are retained. */
export function cleanPublicEntry(x:Entry):Entry{
 const generic=/^(Professional catalogue item\.|From the DC COSMO CLINIC personal-care catalogue\.)/.test(x.description);
 const description=generic?(x.kind==='products'?`Explore ${x.title} from DC COSMO CLINIC.`:`Explore ${x.title} in our professional range.`):x.description;
 const details=x.details?Object.fromEntries(Object.entries(x.details).filter(([,v])=>hasPublicValue(v))):undefined;
 const specs=x.specs?.split(/\n|\\n/).filter(line=>line.trim()&&!/to be confirmed|pending verification|concept/i.test(line)).join('\n');
 let body=x.body?.replace('This fictional journal article offers general educational information, not personal medical advice.','General educational information, not personal medical advice.');
 const institute=x.institute?{...x.institute,benefits:x.institute.benefits.filter(v=>!/Faculty information/i.test(v)).map(v=>/Certification information available/i.test(v)?'Course certification':v.replace('Equipment access described in the catalogue','Access to equipment'))}:undefined;
 return {...x,description,...(institute?{institute}:{}),...(details?{details}:{}),...(x.specs?{specs}:{}),...(body?{body}:{}),...(x.subtitle?{subtitle:x.subtitle.replace(/\s*·\s*Pricing on enquiry/i,'')}:{}),...(x.availability&&!hasPublicValue(x.availability)?{availability:undefined}:{})};
}
