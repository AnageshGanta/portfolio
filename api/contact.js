const site = 'https://anagesh-ganta.vercel.app';
const destination = 'https://formsubmit.co/ajax/anagesh.ganta@gmail.com';

module.exports = async function contact(req,res) {
  res.setHeader('Cache-Control','no-store');
  const fail = code => res.status(code).json({sent:false});
  if (req.method !== 'POST') {
    res.setHeader('Allow','POST');
    return fail(405);
  }
  if (req.headers.origin !== site) return fail(403);
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return fail(415);
  const data = req.body;
  if (!data || data.website || !['name','email','message'].every(k=>typeof data[k]==='string')) return fail(400);
  const name=data.name.trim(),email=data.email.trim(),message=data.message.trim();
  if (!name || name.length>100 || /[\r\n]/.test(name) ||
      email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !message || message.length>4000) return fail(400);
  const form = new FormData();
  for (const [key,value] of Object.entries({name,email,message,_subject:'New portfolio message'})) {
    form.append(key,value);
  }
  try {
    const upstream=await fetch(destination,{
      method:'POST',body:form,redirect:'error',signal:AbortSignal.timeout(12000),
      headers:{Accept:'application/json',Origin:site,Referer:site+'/'}
    });
    if (!upstream.ok) return fail(502);
    const result=await upstream.json();
    if (result.success!==true && result.success!=='true') return fail(502);
    return res.status(200).json({sent:true});
  } catch {
    return fail(502);
  }
};
