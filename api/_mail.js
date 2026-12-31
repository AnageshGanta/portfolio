// Email services in the order they are tried. Keys live in the Vercel project settings.
const inbox = 'anagesh.ganta@gmail.com';

const services = [
  {
    name: 'Resend',
    key: () => process.env.RESEND_API_KEY,
    // The shared resend.dev sender only delivers to the Resend account's own address.
    request: (key,{subject,text,replyTo}) => ['https://api.resend.com/emails',{Authorization:`Bearer ${key}`},{
      from:'Portfolio website <onboarding@resend.dev>',to:[inbox],subject,text,
      ...(replyTo && {reply_to:replyTo.email})
    }]
  },
  {
    name: 'Brevo',
    key: () => process.env.BREVO_API_KEY,
    request: (key,{subject,text,replyTo}) => ['https://api.brevo.com/v3/smtp/email',{'api-key':key},{
      sender:{name:'Portfolio website',email:inbox},to:[{email:inbox}],subject,textContent:text,
      ...(replyTo && {replyTo})
    }]
  }
];

// Returns 'accepted', 'failed' or 'not set up'. Accepted means the service took the message, not that it arrived.
async function sendWith(service,mail) {
  const key=(service.key() || '').trim();
  if (!key) return 'not set up';
  const [url,headers,body]=service.request(key,mail);
  try {
    const response=await fetch(url,{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(7000),
      headers:{Accept:'application/json','Content-Type':'application/json',...headers},
      body:JSON.stringify(body)
    });
    if (response.ok) return 'accepted';
    console.error(`${service.name} refused a message: HTTP ${response.status}`);
  } catch (error) {
    console.error(`${service.name} could not be reached: ${error.name}`);
  }
  return 'failed';
}

async function deliver(mail) {
  for (const service of services) {
    if (await sendWith(service,mail)==='accepted') return service.name;
  }
  return null;
}

module.exports = {services,sendWith,deliver};
