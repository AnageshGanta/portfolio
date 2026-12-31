const {timingSafeEqual,createHash} = require('node:crypto');
const {services,sendWith} = require('./_mail.js');

const digest = text => createHash('sha256').update(text).digest();
const wait = ms => new Promise(done=>setTimeout(done,ms));

// Runs once a day from the schedule in vercel.json and sends one test through each service.
module.exports = async function dailyTest(req,res) {
  res.setHeader('Cache-Control','no-store');
  const secret=process.env.CRON_SECRET;
  if (!secret || !timingSafeEqual(digest(req.headers.authorization || ''),digest(`Bearer ${secret}`))) {
    return res.status(401).json({ok:false});
  }
  const day=new Date().toLocaleDateString('en-US',{timeZone:'America/Chicago',dateStyle:'long'});
  const results={};
  for (const service of services) {
    const mail={
      subject:`Contact form daily test: ${service.name}`,
      text:`${service.name} carried this test from your website on ${day}. You don't need to do anything.\n\nYou should get one of these a day from each email service your contact form uses. If one stops arriving, check your spam folder first.`
    };
    results[service.name]=await sendWith(service,mail);
    if (results[service.name]==='failed') {
      await wait(3000);
      results[service.name]=await sendWith(service,mail);
    }
  }
  const broken=services.filter(s=>results[s.name]==='failed');
  const working=services.filter(s=>results[s.name]==='accepted');
  if (broken.length && working.length) {
    const names=broken.map(s=>s.name).join(' and ');
    await sendWith(working[0],{
      subject:`Action needed: ${names} stopped working on your contact form`,
      text:`${names} refused two test messages from your website on ${day}. Your contact form still works, because ${working[0].name} is carrying its messages.\n\nYour website will keep testing ${names} every day and use it again once it recovers. If this alert comes back tomorrow, sign in to ${names} and check for a notice about your account or API key.`
    });
  }
  return res.status(working.length && !broken.length ? 200 : 500).json({ok:!broken.length && working.length>0,results});
};
