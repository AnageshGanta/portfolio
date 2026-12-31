const site = 'https://anagesh-ganta.vercel.app';
const {deliver} = require('./_mail.js');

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
  const carrier=await deliver({
    subject:'New portfolio message',
    text:`Name: ${name}\nEmail: ${email}\n\n${message}`,
    replyTo:{name,email}
  });
  return carrier ? res.status(200).json({sent:true}) : fail(502);
};
