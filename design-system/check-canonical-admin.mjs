import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import {existsSync} from 'node:fs';

const base=new URL(process.env.WEDDING_BASE||'https://nikitakristina.ru');
assert.ok(['https://nikitakristina.ru','https://www.nikitakristina.ru'].includes(base.origin));
const target=new URL('/admin/index.php?api=admin/design-system',base);
const browser=await puppeteer.launch({
 executablePath:['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync),
 headless:true,args:['--no-sandbox','--disable-dev-shm-usage']
});
try{
 const page=await browser.newPage(), history=[];
 const matches=u=>u.origin===base.origin&&u.pathname===target.pathname&&u.searchParams.get('api')==='admin/design-system';
 page.on('response',response=>{const u=new URL(response.url());if(matches(u))history.push(response.status());});
 // The host can issue a standard HTML meta-refresh. A fresh browser follows
 // it as an ordinary visitor. Do not interact with any authentication/CAPTCHA.
 await page.goto(target.href,{waitUntil:'domcontentloaded',timeout:25000});
 await page.waitForFunction(()=>{
  if(!document.contentType.includes('application/json'))return false;
  try{const json=JSON.parse(document.body.innerText);return json.ok===false&&json.error==='login_required'}catch{return false}
 },{timeout:25000});
 assert.ok(matches(new URL(page.url())),'Admin health probe must stay at the intended origin and endpoint');
 assert.equal(history.at(-1),401,'Unauthenticated admin session must actually return HTTP 401');
 console.log('CANONICAL_ADMIN_UNAUTHENTICATED_401_LOGIN_REQUIRED',history.join(','));
}finally{await browser.close()}
